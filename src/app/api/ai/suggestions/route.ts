
import Groq from "groq-sdk";

export async function POST(request: Request) {
  try {
    // 1. Check API key
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "Groq API key is not configured." },
        { status: 500 }
      );
    }

    // 2. Get data from frontend
    const body = await request.json();
    const { services, audience } = body;

    // 3. Validate input
    if (
      !Array.isArray(services) ||
      services.length === 0 ||
      !services.every((item) => typeof item === "string")
    ) {
      return Response.json(
        { error: "Please provide at least one valid service." },
        { status: 400 }
      );
    }

    // 4. Connect to Groq
    const groq = new Groq({ apiKey });

    // 5. Ask AI for suggestions
    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [
        {
          role: "system",
          content: `
            You are an expert B2B lead generation strategist.

            Based on the user's services and ideal customer,
            suggest relevant target industries and countries.

            Return valid JSON only, using this structure:
            {
              "industries": ["Industry 1", "Industry 2"],
              "countries": ["Country 1", "Country 2"]
            }

            Suggest 5 relevant industries and 5 countries.
            Do not include explanations.
          `,
        },
        {
          role: "user",
          content: JSON.stringify({
            services,
            audience: audience || "",
          }),
        },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    });

    // 6. Read AI response
    const content = completion.choices[0]?.message?.content;

    if (!content) {
      return Response.json(
        { error: "AI returned an empty response." },
        { status: 502 }
      );
    }

    const suggestions = JSON.parse(content);

    // 7. Return suggestions to frontend
    return Response.json({
      industries: Array.isArray(suggestions.industries)
        ? suggestions.industries.filter(
            (item: unknown) => typeof item === "string"
          )
        : [],
      countries: Array.isArray(suggestions.countries)
        ? suggestions.countries.filter(
            (item: unknown) => typeof item === "string"
          )
        : [],
    });
  } catch (error) {
    console.error("AI Suggestions Error:", error);

    return Response.json(
      { error: "Unable to generate AI suggestions. Please try again." },
      { status: 500 }
    );
  }
}
