import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

function isPrivateAddress(address: string): boolean {
  const version = isIP(address);

  if (version === 4) {
    const parts = address.split(".").map(Number);
    const [a, b] = parts;

    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127) ||
      a >= 224
    );
  }

  if (version === 6) {
    const normalized = address.toLowerCase();

    if (normalized.startsWith("::ffff:")) {
      const mappedAddress = normalized.slice(7);

      if (isIP(mappedAddress) === 4) {
        return isPrivateAddress(mappedAddress);
      }
    }

    const firstGroup = Number.parseInt(
      normalized.split(":")[0] || "0",
      16
    );

    return (
      normalized === "::" ||
      normalized === "::1" ||
      (firstGroup & 0xfe00) === 0xfc00 ||
      (firstGroup & 0xffc0) === 0xfe80 ||
      (firstGroup & 0xff00) === 0xff00
    );
  }

  return true;
}

async function validatePublicUrl(url: URL): Promise<boolean> {
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.hostname === "localhost" ||
    url.hostname.endsWith(".localhost") ||
    url.hostname.endsWith(".local") ||
    url.hostname.endsWith(".internal") ||
    url.hostname.endsWith(".test") ||
    isIP(url.hostname) !== 0
  ) {
    return false;
  }

  try {
    const addresses = await lookup(url.hostname, {
      all: true,
      verbatim: true,
    });

    return (
      addresses.length > 0 &&
      addresses.every(
        (entry) => !isPrivateAddress(entry.address)
      )
    );
  } catch {
    return false;
  }
}

async function readLimitedHtml(
  response: Response,
  maxBytes = 1_000_000
): Promise<string> {
  const reader = response.body?.getReader();

  if (!reader) return "";

  const decoder = new TextDecoder();
  let html = "";
  let totalBytes = 0;

  try {
    while (totalBytes < maxBytes) {
      const { done, value } = await reader.read();

      if (done) break;

      const remaining = maxBytes - totalBytes;
      const chunk = value.slice(0, remaining);

      html += decoder.decode(chunk, { stream: true });
      totalBytes += chunk.byteLength;

      if (chunk.byteLength < value.byteLength) {
        await reader.cancel();
        break;
      }
    }

    html += decoder.decode();

    return html;
  } finally {
    reader.releaseLock();
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&nbsp;/gi, " ")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function getMetaContent(
  html: string,
  key: string,
  attribute: "name" | "property"
): string {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];

  for (const tag of tags) {
    const keyPattern = new RegExp(
      `${attribute}=["']${key}["']`,
      "i"
    );

    if (keyPattern.test(tag)) {
      const match = tag.match(
        /content=["']([^"']*)["']/i
      );

      return match ? decodeHtml(match[1]) : "";
    }
  }

  return "";
}

function extractWebsiteContent(html: string) {
  const title =
    decodeHtml(
      html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""
    ).trim();

  const description =
    getMetaContent(html, "description", "name") ||
    getMetaContent(html, "og:description", "property");

  const headings = (
    html.match(/<h[1-3]\b[^>]*>[\s\S]*?<\/h[1-3]>/gi) || []
  )
    .map((heading) =>
      heading.replace(/<[^>]*>/g, " ").trim()
    )
    .map(decodeHtml)
    .filter(Boolean)
    .slice(0, 25);

  const bodyText = decodeHtml(
    html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );

  return {
    title,
    description,
    headings,
    bodyText: bodyText.slice(0, 14000),
  };
}

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await getHeaders(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in first." },
        { status: 401 }
      );
    }

    const { website } = await request.json();

    if (!website || typeof website !== "string") {
      return NextResponse.json(
        { error: "Website URL is required." },
        { status: 400 }
      );
    }

    let url: URL;

    try {
      url = new URL(
        website.startsWith("http")
          ? website
          : `https://${website}`
      );
    } catch {
      return NextResponse.json(
        { error: "Please provide a valid website URL." },
        { status: 400 }
      );
    }

    const originalHostname = url.hostname;

    let response: Response | undefined;

    for (let attempt = 0; attempt <= 3; attempt++) {
      if (!(await validatePublicUrl(url))) {
        return NextResponse.json(
          { error: "This website URL is not allowed." },
          { status: 400 }
        );
      }

      response = await fetch(url.toString(), {
        method: "GET",
        headers: {
          "User-Agent": "LeadFlow-BusinessAnalyzer/1.0",
          Accept: "text/html",
        },
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      });

      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");

        if (!location || attempt === 3) {
          throw new Error("Website redirect could not be followed.");
        }

        const nextUrl = new URL(location, url);

        if (
          nextUrl.hostname !== originalHostname ||
          (url.protocol === "https:" && nextUrl.protocol !== "https:")
        ) {
          throw new Error("Website redirected to another domain.");
        }

        url = nextUrl;
        continue;
      }

      break;
    }

    if (!response || !response.ok) {
      throw new Error(
        `Website returned status ${response?.status || "unknown"}.`
      );
    }

    const contentType =
      response.headers.get("content-type") || "";

    if (!contentType.includes("text/html")) {
      throw new Error("Website did not return HTML content.");
    }

    const html = await readLimitedHtml(response);
    const websiteContent = extractWebsiteContent(html);

    if (
      !websiteContent.title &&
      !websiteContent.description &&
      !websiteContent.bodyText
    ) {
      throw new Error("No readable website content was found.");
    }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `
You are an expert business intelligence analyst.

Analyze the supplied website content and create a factual business profile.

Extract:
1. Business name.
2. Main business description.
3. Products and services.
4. Target customers.
5. Business model.
6. Relevant industries.
7. Service-related keywords.
8. Supporting website evidence.

Rules:
- Use only the supplied website content.
- Never invent business information.
- Do not assume revenue, employees, budget or company size.
- Do not assume purchasing intent.
- Do not treat missing information as evidence.
- Distinguish actual products and services from third-party references.
- If information is unclear, return an empty array or explain the limitation.
- Return valid JSON only.

Use this structure:

{
  "businessName": "",
  "businessDescription": "",
  "productsAndServices": [],
  "targetCustomers": [],
  "businessModel": "",
  "industries": [],
  "serviceKeywords": [],
  "evidence": [],
  "confidence": "Low"
}

Confidence must be High, Medium or Low.
          `,
        },
        {
          role: "user",
          content: JSON.stringify({
            website: url.origin,
            title: websiteContent.title,
            description: websiteContent.description,
            headings: websiteContent.headings,
            websiteText: websiteContent.bodyText,
          }),
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    const content =
      completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("AI returned an empty business profile.");
    }

    const profile = JSON.parse(content);

    if (
      typeof profile.businessDescription !== "string" ||
      !Array.isArray(profile.productsAndServices) ||
      !Array.isArray(profile.targetCustomers) ||
      !Array.isArray(profile.industries) ||
      !Array.isArray(profile.serviceKeywords)
    ) {
      throw new Error("AI returned an invalid business profile.");
    }

    return NextResponse.json({
      success: true,
      website: url.origin,
      profile,
    });
  } catch (error) {
    console.error("Business Profile Analysis Error:", error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to analyze business website.",
      },
      { status: 500 }
    );
  }
}