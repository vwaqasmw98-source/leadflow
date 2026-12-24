
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await getHeaders(),
    });

    if (!session) {
      return Response.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const login = process.env.DATAFORSEO_LOGIN;
    const password = process.env.DATAFORSEO_PASSWORD;

    if (!login || !password) {
      return Response.json(
        { error: "DataForSEO credentials are missing." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { keywords, country } = body;

    if (
      !Array.isArray(keywords) ||
      keywords.length === 0 ||
      keywords.length > 10 ||
      !keywords.every(
        (item: unknown) =>
          typeof item === "string" &&
          item.trim().length > 0 &&
          item.length <= 80
      )
    ) {
      return Response.json(
        { error: "Provide between 1 and 10 valid keywords." },
        { status: 400 }
      );
    }

    const allowedCountries = [
      "United States",
      "United Kingdom",
      "Canada",
      "Australia",
      "Germany",
      "Pakistan",
      "United Arab Emirates",
    ];
    
    if (
      typeof country !== "string" ||
      !allowedCountries.includes(country.trim())
    ) {
      return Response.json(
        { error: "Please select a supported country." },
        { status: 400 }
      );
    }

    const uniqueKeywords = [
      ...new Map(
        keywords.map((item: string) => [
          item.trim().toLowerCase(),
          item.trim(),
        ])
      ).values(),
    ];
    
    const credentials = Buffer.from(
      `${login}:${password}`
    ).toString("base64");

    const apiResponse = await fetch(
      "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live",
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          {
            location_name: country.trim(),
            language_code: "en",
            keywords: uniqueKeywords,
          },
        ]),
        cache: "no-store",
      }
    );

    if (!apiResponse.ok) {
        const errorDetails = await apiResponse.text();
      
        console.error(
          "DataForSEO HTTP error:",
          apiResponse.status,
          errorDetails
        );
      
        return Response.json(
          { error: "DataForSEO request failed." },
          { status: 502 }
        );
      }

    const data = await apiResponse.json();
    const task = data.tasks?.[0];

    if (
      data.status_code !== 20000 ||
      !task ||
      task.status_code !== 20000
    ) {
      console.error("DataForSEO API error:", data.status_message, task?.status_message);

      return Response.json(
        { error: task?.status_message || data.status_message || "Market research failed." },
        { status: 502 }
      );
    }

    if (!Array.isArray(task.result)) {
      console.error("Invalid DataForSEO result:", task.result);
    
      return Response.json(
        { error: "DataForSEO returned an invalid research response." },
        { status: 502 }
      );
    }
    
    const results = task.result.map((item: any) => ({
      keyword: item.keyword,
      searchVolume: item.search_volume ?? null,
      competition: item.competition ?? null,
      competitionIndex: item.competition_index ?? null,
      cpc: item.cpc ?? null,
      monthlySearches: Array.isArray(item.monthly_searches)
        ? item.monthly_searches
        : [],
    }));

    return Response.json({
      success: true,
      country,
      results,
      apiCostUsd:
  typeof task.cost === "number" && Number.isFinite(task.cost)
    ? task.cost
    : typeof data.cost === "number" && Number.isFinite(data.cost)
      ? data.cost
      : null,
    });
  } catch (error) {
    console.error("Market Research Error:", error);

    return Response.json(
      { error: "Unable to complete market research." },
      { status: 500 }
    );
  }
}
