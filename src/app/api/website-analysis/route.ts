
import { NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { detectWebsiteTechnology } from "@/lib/website-technology";

function isAllowedUrl(url: URL) {
  return (
    ["http:", "https:"].includes(url.protocol) &&
    !url.username &&
    !url.password &&
    !url.hostname.includes(":") &&
    !url.hostname.endsWith(".local") &&
    url.hostname !== "localhost" &&
    url.hostname.includes(".") &&
    !/^\d{1,3}(\.\d{1,3}){3}$/.test(url.hostname)
  );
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
        website.startsWith("http") ? website : `https://${website}`
      );
    } catch {
      return NextResponse.json(
        { error: "Please provide a valid website URL." },
        { status: 400 }
      );
    }

    if (!isAllowedUrl(url)) {
      return NextResponse.json(
        { error: "This website URL is not allowed." },
        { status: 400 }
      );
    }

    const originalHostname = url.hostname;
    const controller = new AbortController();

    const timeout = setTimeout(() => controller.abort(), 8000);

    let response: Response;

    try {
      for (let attempt = 0; attempt <= 3; attempt++) {
        try {
          response = await fetch(url.toString(), {
            method: "GET",
            headers: {
              "User-Agent": "LeadFlow-WebsiteAnalyzer/1.0",
              Accept: "text/html",
            },
            redirect: "manual",
            signal: controller.signal,
          });
        } catch (fetchError) {
          console.error("External Website Fetch Failed:", {
            website: url.toString(),
            error:
              fetchError instanceof Error
                ? fetchError.message
                : String(fetchError),
            cause:
              fetchError instanceof Error
                ? (fetchError as Error & { cause?: unknown }).cause
                : undefined,
          });
        
          return NextResponse.json({
            success: false,
            websiteStatus: "unavailable",
            status: "Website inaccessible",
            error: "Website could not be reached.",
          });
        }

        if ([301, 302, 303, 307, 308].includes(response.status)) {
          const location = response.headers.get("location");

          if (!location || attempt === 3) {
            return NextResponse.json({
                success: false,
                websiteStatus: "unavailable",
                status: "Redirect blocked",
                error: "Website redirected to an unapproved destination.",
              });
          }

          const nextUrl = new URL(location, url);

          if (
            !isAllowedUrl(nextUrl) ||
            nextUrl.hostname !== originalHostname ||
            (url.protocol === "https:" && nextUrl.protocol !== "https:")
          ) {
            return NextResponse.json({
              success: false,
              websiteStatus: "unavailable",
              status: "Redirect blocked",
              error: "Website redirected to an unapproved destination.",
            });
          }

          url = nextUrl;
          continue;
        }

        break;
      }
    } finally {
      clearTimeout(timeout);
    }

    if (!response!.ok) {
        return NextResponse.json({
            success: false,
            websiteStatus: "unavailable",
            status: "Website inaccessible",
            error: `Website returned status ${response!.status}.`,
          });
    }

    const contentType = response!.headers.get("content-type") || "";

    if (!contentType.includes("text/html")) {
        return NextResponse.json({
            success: false,
            websiteStatus: "unavailable",
            status: "Unsupported content",
            error: "Website did not return HTML content.",
          });
    }

    const html = await response!.text();

    const limitedHtml = html.slice(0, 500000);
    
    const headers = Object.fromEntries(
      response!.headers.entries()
    );
    
    const detection = detectWebsiteTechnology(
      limitedHtml,
      headers
    );
    

    return NextResponse.json({
        success: true,
        websiteStatus: "available",
        status: "Analyzed",
        website: url.hostname,
        technology: detection.platform,
        confidence: detection.confidence,
        evidence: detection.evidence,
      });
    } catch (error) {
      const errorDetails =
        error instanceof Error
          ? {
              name: error.name,
              message: error.message,
              stack: error.stack,
            }
          : String(error);
    
      console.error(
        "Website analysis error details:",
        errorDetails
      );
    
      return NextResponse.json(
        {
          success: false,
          status: "Analysis failed",
          error: "Unable to analyze this website.",
          ...(process.env.NODE_ENV === "development" && {
            debug:
              error instanceof Error
                ? error.message
                : String(error),
          }),
        },
        { status: 500 }
      );
    }
}
