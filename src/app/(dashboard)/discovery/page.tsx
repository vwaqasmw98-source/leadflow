
"use client";

import DiscoveryResults, {
  Lead,
} from "@/components/discovery/DiscoveryResults";
import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import DiscoveryForm, {
  DiscoveryData,
} from "@/components/discovery/DiscoveryForm";

import { Sparkles, Loader2 } from "lucide-react";



async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 3
) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);

    if (response.status !== 429) {
      return response;
    }

    const errorData = await response.json();

    // Daily token limit: do not retry
    if (errorData.retryable === false) {
      return new Response(JSON.stringify(errorData), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }

    // Maximum retries reached
    if (attempt === maxRetries) {
      return new Response(JSON.stringify(errorData), {
        status: 429,
        headers: {
          "Content-Type": "application/json",
        },
      });
    }

    const delaySeconds =
      errorData.retryAfterSeconds || 35;

    console.log(
      `Groq rate limit reached. Retrying in ${delaySeconds} seconds...`
    );

    await new Promise((resolve) =>
      setTimeout(resolve, delaySeconds * 1000)
    );
  }

  throw new Error("AI qualification retry limit exceeded.");
}


  


export default function DiscoveryPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submittedData, setSubmittedData] =
    useState<DiscoveryData | null>(null);

  
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [leads, setLeads] = useState<Lead[]>([]);

const [scanProgress, setScanProgress] = useState({
  completed: 0,
  total: 0,
});

const [progressStage, setProgressStage] = useState<
  "profile" | "discovering" | "websites" | "qualifying"
>("discovering");

async function handleSearch(data: DiscoveryData) {
  
  setLoading(true);
  setProgressStage("discovering");
  setError("");
  setSubmittedData(null);
  setLeads([]);

  setScanProgress({
    completed: 0,
    total: 0,
  });
  try {
    let businessProfile: Record<string, unknown> | null = null;
  
    // Step 1: Analyze user's own business website
    if (data.website.trim()) {
      setProgressStage("profile");
  
      const profileResponse = await fetch(
        "/api/business-profile",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            website: data.website,
          }),
        }
      );
  
      const profileResult = await profileResponse.json();
  
      if (
        !profileResponse.ok ||
        !profileResult.success ||
        !profileResult.profile
      ) {
        throw new Error(
          profileResult.error ||
          "Unable to analyze your business website."
        );
      }
  
      businessProfile = profileResult.profile;
  
      console.log("User Business Profile:", businessProfile);
    }
  
    // Step 2: Discover businesses
    setProgressStage("discovering");
  
    const response = await fetch("/api/discovery", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Discovery request failed.");
    }

    console.log("Discovery API Status:", response.status);
console.log("Discovery API Response:", result);

    const discoveredLeads = result.leads || [];


    
    // Website Technology Detection - Batch Processing
    setProgressStage("websites");
    const leadsToAnalyze = discoveredLeads.filter(
  (lead: Lead) =>
    typeof lead.website === "string" &&
    lead.website.trim() !== ""
);

setScanProgress({
  completed: 0,
  total: leadsToAnalyze.length,
});

const technologyResults = new Map<number, Partial<Lead>>();

const batchSize = 5;

for (let i = 0; i < leadsToAnalyze.length; i += batchSize) {
  const batch = leadsToAnalyze.slice(i, i + batchSize);

  await Promise.all(
    batch.map(async (lead: Lead) => {
      try {
        const analysisResponse = await fetch("/api/website-analysis", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            website: lead.website,
          }),
        });
        
  
        const analysis = await analysisResponse.json();
  
        if (!analysisResponse.ok || !analysis.success) {
          technologyResults.set(lead.id, {
            technology: "Unavailable",
            technologyConfidence: "Low",
            technologyEvidence: [
              analysis.error || "Website analysis failed.",
            ],
            websiteStatus: "unavailable",
          });
          return;
        }
  
        technologyResults.set(lead.id, {
          technology: analysis.technology,
          technologyConfidence: analysis.confidence,
          technologyEvidence: analysis.evidence,
          websiteStatus: analysis.websiteStatus,
        });
      } catch (error) {
        console.error(
          `Technology detection failed for ${lead.website}:`,
          error
        );
  
        technologyResults.set(lead.id, {
          technology: "Unavailable",
          technologyConfidence: "Low",
          technologyEvidence: ["Website analysis request failed."],
          websiteStatus: "unavailable",
        });
      }
    })
  );

  setScanProgress({
    completed: Math.min(i + batchSize, leadsToAnalyze.length),
    total: leadsToAnalyze.length,
  });

  console.log(
    `Website analysis progress: ${Math.min(
      i + batchSize,
      leadsToAnalyze.length
    )}/${leadsToAnalyze.length}`
  );
}

const analyzedLeads = discoveredLeads.map((lead: Lead) => ({
  ...lead,
  country: data.country,
  ...(technologyResults.get(lead.id) || {}),
}));

let qualifiedLeads = analyzedLeads;

setProgressStage("qualifying");

setScanProgress({
  completed: 0,
  total: analyzedLeads.length,
});

 {
  
  const batchSize = 4;
  const allQualifications: any[] = [];

for (let i = 0; i < analyzedLeads.length; i += batchSize) {
  const batch = analyzedLeads.slice(i, i + batchSize);

  console.log(
    `AI Qualification Batch ${Math.floor(i / batchSize) + 1}:`,
    batch.length,
    "leads"
  );

  
const aiResponse = await fetchWithRetry(
  "/api/lead-qualification",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      leads: batch,
      services: data.service,
      industries: data.industry,
      audience: data.audience,
      businessProfile,
    }),
  }
);



if (!aiResponse.ok) {
  const errorData = await aiResponse.json();

  throw new Error(
    errorData.details ||
    errorData.error ||
    `AI qualification failed for batch ${Math.floor(i / batchSize) + 1}`
  );
}


  const aiResult = await aiResponse.json();

  if (
    !Array.isArray(aiResult.leads) ||
    aiResult.leads.length !== batch.length
  ) {
    throw new Error(
      `AI returned incomplete results for batch ${Math.floor(i / batchSize) + 1}`
    );
  }

  allQualifications.push(...aiResult.leads);

  setScanProgress({
    completed: Math.min(i + batch.length, analyzedLeads.length),
    total: analyzedLeads.length,
  });
  
  console.log(
    `AI Qualification progress: ${Math.min(
      i + batch.length,
      analyzedLeads.length
    )}/${analyzedLeads.length}`
  );
}

qualifiedLeads = analyzedLeads.map((lead: Lead) => {
  const qualification = allQualifications.find(
    (item: any) => item.id === lead.id
  );

  console.log("AI Score Breakdown:", {
    name: lead.name,
    score: qualification?.score,
    scoreBreakdown: qualification?.scoreBreakdown,
    classification: qualification?.classification,
    reason: qualification?.reason,
    opportunities: qualification?.opportunities,
  });


  return qualification
    ? {
        ...lead,
        score: qualification.score,
        scoreBreakdown: qualification.scoreBreakdown,
        qualification: qualification.qualification,
        opportunities: qualification.opportunities,
        classification: qualification.classification,
        reason: qualification.reason || "",
      }
    : lead;
});
}

console.log("Discovery Debug:", {
  discoveredCount: discoveredLeads.length,
  analyzedCount: analyzedLeads.length,
  qualifiedCount: qualifiedLeads.length,
  qualifications: qualifiedLeads.map((lead: Lead) => ({
    name: lead.name,
    classification: lead.classification,
    score: lead.score,
  })),
});



    setLeads(qualifiedLeads);
    setSubmittedData(data);
    console.table(
      qualifiedLeads.map((lead: Lead) => ({
        name: lead.name,
        website: lead.website,
        technology: lead.technology || "Not scanned",
        confidence: lead.technologyConfidence || "N/A",
        evidence: lead.technologyEvidence?.join(", ") || "N/A",
      }))
    );
  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  } finally {
    setLoading(false);
  }
}


  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <section className="min-w-0 flex-1">
          <Header onMenuClick={() => setMenuOpen(true)} />

          <div className="w-full px-5 py-6 md:px-8 md:py-8">
            <div className="mb-8">
              <div className="mb-3 flex items-center gap-2 text-blue-400">
                <Sparkles size={20} />
                <span className="text-sm font-medium">
                  AI-Powered Discovery
                </span>
              </div>

              <h1 className="text-3xl font-bold">
                Find Your Ideal Customers
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                Describe your business and discover potential customers.
              </p>
            </div>

            <DiscoveryForm onSearch={handleSearch} loading={loading} />

            {loading && (
  <div className="mt-6 rounded-xl border border-white/10 bg-[#111827] p-4">
    {scanProgress.total > 0 ? (
      <>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-blue-400">
          {progressStage === "profile"
  ? "Analyzing your business website..."
  : progressStage === "discovering"
  ? "Discovering businesses..."
  : progressStage === "websites"
  ? "Analyzing discovered websites..."
  : "AI qualifying leads..."}
          </span>

          <span className="text-gray-300">
            {scanProgress.completed}/{scanProgress.total}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{
              width: `${
                (scanProgress.completed / scanProgress.total) * 100
              }%`,
            }}
          />
        </div>
      </>
    ) : (
      <div className="flex items-center justify-center gap-2 text-sm text-blue-400">
        <Loader2 size={18} className="animate-spin" />
        {progressStage === "profile"
  ? "Analyzing your business website..."
  : progressStage === "discovering"
  ? "Discovering businesses..."
  : progressStage === "websites"
  ? "Analyzing discovered websites..."
  : "AI qualifying leads..."}
      </div>
    )}
  </div>
)}

{error && (
  <div className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
    {error}
  </div>
)}

{submittedData && <DiscoveryResults leads={leads} />}
            
          </div>
        </section>
      </div>
    </main>
  );
}
