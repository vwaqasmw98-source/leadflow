
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";



async function extractBusinessEmail(website: string): Promise<string> {
    try {
      if (!website) return "";
  
      const baseUrl = new URL(
        website.startsWith("http") ? website : `https://${website}`
      );
  
      if (
        !["http:", "https:"].includes(baseUrl.protocol) ||
        baseUrl.username ||
        baseUrl.password ||
        baseUrl.hostname === "localhost" ||
        baseUrl.hostname.endsWith(".localhost") ||
        baseUrl.hostname.endsWith(".local") ||
        /^\d{1,3}(\.\d{1,3}){3}$/.test(baseUrl.hostname)
      ) {
        return "";
      }
  
      // Maximum 4 pages per business
      const paths = [
        "/",
        "/contact",
        "/contact-us",
        "/about",
      ];
  
      const foundEmails = new Set<string>();
  
      for (const path of paths) {
        try {
          const pageUrl = new URL(path, baseUrl.origin);
  
          const response = await fetch(pageUrl.toString(), {
            signal: AbortSignal.timeout(4000),
            redirect: "manual",
            headers: {
              "User-Agent": "LeadFlowBot/1.0",
            },
          });
  
          if (!response.ok) continue;
  
          const contentType =
            response.headers.get("content-type") || "";
  
          if (!contentType.includes("text/html")) continue;
  
          const html = (await response.text()).slice(0, 500000);
  
          // Extract email addresses
          const emails = html.match(
            /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g
          );
  
          if (emails) {
            emails.forEach((email) => {
              const cleanEmail = email.toLowerCase();
  
              if (
                !cleanEmail.endsWith(".png") &&
                !cleanEmail.endsWith(".jpg") &&
                !cleanEmail.endsWith(".webp")
              ) {
                foundEmails.add(cleanEmail);
              }
            });
          }
  
          
        } catch {
          // Continue if one page is unavailable
        }
      }
  
      const blockedEmails = [
        "user@domain.com",
        "test@example.com",
        "example@example.com",
        "email@example.com",
        "your@email.com",
      ];

      const automatedEmailPattern =
  /(?:searchbot|googlebot|bingbot|crawler|spider|no[-_.]?reply|do[-_.]?not[-_.]?reply|claude[-_.]?user|anthropic|openai)/i;
      
  const websiteDomain = baseUrl.hostname
  .toLowerCase()
  .replace(/^www\./, "");

const validEmail = Array.from(foundEmails).find((email) => {
  const lowerEmail = email.toLowerCase();
  const emailDomain = lowerEmail.split("@")[1] || "";

  return (
    !blockedEmails.includes(lowerEmail) &&
    !lowerEmail.includes("example.") &&
    !lowerEmail.includes("domain.com") &&
    !lowerEmail.startsWith("test@") &&
    !lowerEmail.startsWith("user@") &&
    !automatedEmailPattern.test(lowerEmail) &&
    (
      emailDomain === websiteDomain ||
      websiteDomain.endsWith(`.${emailDomain}`)
    )
  );
});
      
      return validEmail || "";
    } catch {
      return "";
    }
  }
  
  
function normalizeBusinessWebsite(website: unknown): string {
  if (typeof website !== "string" || !website.trim()) {
    return "";
  }

  try {
    const url = new URL(
      website.startsWith("http") ? website : `https://${website}`
    );

    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.hostname === "localhost" ||
      url.hostname.endsWith(".localhost") ||
      url.hostname.endsWith(".local") ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(url.hostname)
    ) {
      return "";
    }

    const hostname = url.hostname.toLowerCase();

    // Social media URLs are not primary business websites.
    const socialDomains = [
      "facebook.com",
      "www.facebook.com",
      "instagram.com",
      "www.instagram.com",
      "linkedin.com",
      "www.linkedin.com",
      "tiktok.com",
      "www.tiktok.com",
      "youtube.com",
      "www.youtube.com",
    ];

    if (socialDomains.includes(hostname)) {
      return "";
    }

    // Remove tracking parameters.
    url.search = "";
    url.hash = "";

    // Prefer the business homepage over store-location pages.
    url.pathname = "/";

    return url.origin;
  } catch {
    return "";
  }
}

function isBusinessInSelectedCountry(
  address: unknown,
  selectedCountry: string
): boolean {
  if (typeof address !== "string" || !address.trim()) {
    return false;
  }

  const normalizedAddress = address
    .toLowerCase()
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const normalizedCountry = selectedCountry
    .toLowerCase()
    .trim();

  // United States address validation
  if (
    [
      "united states",
      "united states of america",
      "usa",
    ].includes(normalizedCountry)
  ) {
    // Explicit country name
    if (
      /\b(united states|united states of america|usa)\b/i.test(
        normalizedAddress
      )
    ) {
      return true;
    }

    // US state abbreviation followed by ZIP code
    const usStateCodes =
      "AL|AK|AZ|AR|CA|CO|CT|DE|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|DC";

    const usAddressPattern = new RegExp(
      `\\b(?:${usStateCodes})\\s+\\d{5}(?:-\\d{4})?\\b`,
      "i"
    );

    return usAddressPattern.test(normalizedAddress);
  }

  // Other countries: require the country name in the address
  return normalizedAddress.includes(normalizedCountry);
}

type DiscoveryRequest = {
  service: string[];
  industry: string[];
  country: string;
  audience: string;
  website: string;
  quantity: number;
};

export async function POST(request: Request) {
  try {
    // Verify authenticated user session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const body: DiscoveryRequest = await request.json();

    const {
      service,
      industry,
      country,
      audience,
      quantity,
    } = body;

    if (!Array.isArray(service) || service.length === 0) {
      return NextResponse.json(
        { error: "Please provide at least one service." },
        { status: 400 }
      );
    }

    if (!country || typeof country !== "string") {
      return NextResponse.json(
        { error: "Please select a target country." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      return NextResponse.json(
        { error: "Quantity must be between 1 and 100." },
        { status: 400 }
      );
    }

    const apiKey = process.env.SERPAPI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "SerpApi API key is missing." },
        { status: 500 }
      );
    }
   
const selectedIndustries =
Array.isArray(industry) && industry.length > 0
  ? industry
  : ["E-commerce"];

const industryKeywords: Record<string, string> = {
"e-commerce": "online stores and e-commerce retailers",
ecommerce: "online stores and e-commerce retailers",
fashion: "independent fashion brands and clothing boutiques",
beauty: "beauty product brands and cosmetics stores",
"real estate": "real estate agencies",
health: "independent clinics and healthcare businesses",
restaurant: "independent restaurants",
furniture: "furniture retailers and furniture brands",
};

const normalizedIndustries = selectedIndustries.map(
(item: string) => {
  const normalized = item.toLowerCase();

  const matchingKey = Object.keys(industryKeywords).find(
    (key) => normalized.includes(key)
  );

  return matchingKey
    ? industryKeywords[matchingKey]
    : `${item} businesses`;
}
);

const searchTerms = [
  ...normalizedIndustries,
  country,
];

    const params = new URLSearchParams({
      engine: "google_maps",
      type: "search",
      q: searchTerms.join(" "),
      api_key: apiKey,
      hl: "en",
    });

    const apiResponse = await fetch(
      `https://serpapi.com/search.json?${params.toString()}`
    );

    const result = await apiResponse.json();

    if (!apiResponse.ok || result.error) {
      return NextResponse.json(
        { error: result.error || "SerpApi request failed." },
        { status: 502 }
      );
    }
    const localResults = Array.isArray(result.local_results)
    ? result.local_results
    : [];

    console.log(
      "SerpApi Country Verification:",
      localResults.map((business: Record<string, any>) => ({
        name: business.title,
        address: business.address,
        coordinates: business.gps_coordinates,
        website: business.website,
      }))
    );

    console.log("SerpApi Debug:", {
      status: result.search_metadata?.status,
      error: result.error,
      localResultsCount: localResults.length,
      organicResultsCount: result.organic_results?.length || 0,
      searchQuery: result.search_parameters?.q,
    });
    
const excludedBusinessTypes = [
  "shopping mall",
  "shopping center",
  "shopping centre",
  "outlet mall",
  "outlet center",
  "outlet centre",
];

const filteredResults = localResults.filter(
  (business: Record<string, unknown>) => {
    const isInSelectedCountry = isBusinessInSelectedCountry(
      business.address,
      country
    );
    const businessType =
      typeof business.type === "string"
        ? business.type.toLowerCase()
        : "";

    const businessName =
      typeof business.title === "string"
        ? business.title.toLowerCase()
        : "";

    const isExcludedType = excludedBusinessTypes.some(
      (type) => businessType.includes(type)
    );

    const isExcludedName = excludedBusinessTypes.some(
      (type) => businessName.includes(type)
    );

    return (
      !isExcludedType &&
      !isExcludedName &&
      isInSelectedCountry
    );
  }
);

console.log("Discovery Filtering:", {
  selectedCountry: country,
  originalResults: localResults.length,
  filteredResults: filteredResults.length,
  excludedCountryResults: localResults.length -
    localResults.filter((business: Record<string, unknown>) =>
      isBusinessInSelectedCountry(business.address, country)
    ).length,
});

      const leads = await Promise.all(
        filteredResults
  .slice(0, Math.min(quantity, 20))
          .map(async (business: Record<string, unknown>, index: number) => {
            const website = normalizeBusinessWebsite(business.website);
      
            const email = await extractBusinessEmail(website);
      
            return {
              id: index + 1,
              name: business.title || "Unknown business",
              website,
              phone:
                typeof business.phone === "string"
                  ? business.phone
                  : "",
              email,
              industry: business.type || "Not specified",
              location: business.address || "Not specified",
              score: 0,
qualification: "Pending",
opportunities: [],
            };
          })
      );
      const seenDomains = new Set<string>();

      const uniqueLeads = leads.filter((lead) => {
        if (!lead.website) return true;
      
        try {
          const domain = new URL(
            lead.website.startsWith("http")
              ? lead.website
              : `https://${lead.website}`
          ).hostname
            .replace(/^www\./, "")
            .toLowerCase();
      
          if (seenDomains.has(domain)) {
            return false;
          }
      
          seenDomains.add(domain);
          return true;
        } catch {
          return true;
        }
      });
      

    return NextResponse.json({
      success: true,
      total: uniqueLeads.length,
      leads: uniqueLeads,
    });
  } catch (error) {
    console.error("Discovery API error:", error);

    return NextResponse.json(
      { error: "Something went wrong while discovering leads." },
      { status: 500 }
    );
  }
}
