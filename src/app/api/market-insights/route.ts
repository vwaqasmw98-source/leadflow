
import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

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

    const body = await request.json();

    const { country, results } = body;

    if (!Array.isArray(results) || results.length === 0) {
      return NextResponse.json(
        { error: "Market research results are required." },
        { status: 400 }
      );
    }

    if (results.length > 10) {
      return NextResponse.json(
        { error: "Maximum 10 keyword results are allowed." },
        { status: 400 }
      );
    }

    const marketData = results.map((item) => ({
      keyword: String(item.keyword || ""),
      searchVolume: item.searchVolume ?? null,
      competition: item.competition ?? null,
      competitionIndex: item.competitionIndex ?? null,
      cpc: item.cpc ?? null,
    }));

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `You are an expert SEO and market research analyst.

Analyze only the supplied keyword data.

Rules:
- Never invent search volumes, CPC values, or competition figures.
- Clearly distinguish actual data from your interpretations.
- Explain that search volume does not guarantee customers.
- Consider search volume, competition and CPC together.
- Give practical recommendations for a business.
- If data is missing, mention it.
- Do not claim that a keyword guarantees sales or leads.

Format your response with these sections:

1. Overall Market Overview
2. Best Keyword Opportunity
3. Low Competition Opportunities
4. CPC Analysis
5. Keyword Targeting Recommendations
6. Potential Risks
7. Final Strategy

Keep the analysis clear and actionable.`,
        },
        {
          role: "user",
          content: `Analyze this real keyword research data.

Target country: ${String(country || "Not specified")}

Keyword data:
${JSON.stringify(marketData, null, 2)}`,
        },
      ],
      temperature: 0.3,
      max_completion_tokens: 1500,
    });

    const insights =
      completion.choices[0]?.message?.content;

    if (!insights) {
      throw new Error("AI returned an empty response.");
    }

    return NextResponse.json({
      success: true,
      country,
      insights,
    });
  } catch (error) {
    console.error("Market Insights Error:", error);

    return NextResponse.json(
      { error: "Unable to generate market insights." },
      { status: 500 }
    );
  }
}
