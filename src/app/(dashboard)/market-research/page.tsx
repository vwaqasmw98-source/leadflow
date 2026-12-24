
"use client";

import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { calculateKeywordScores } from "@/lib/keyword-scoring";
import {
  Search,
  TrendingUp,
  DollarSign,
  Target,
  Loader2,
  Download,
} from "lucide-react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type KeywordResult = {
  keyword: string;
  searchVolume: number | null;
  competition: string | null;
  competitionIndex: number | null;
  cpc: number | null;
  monthlySearches: {
    year: number;
    month: number;
    search_volume: number;
  }[];
};

export default function MarketResearchPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [keywords, setKeywords] = useState(
    
    "wordpress developer\nwordpress development services\nhire wordpress developer"
  );
  const [insights, setInsights] = useState("");
const [insightsLoading, setInsightsLoading] = useState(false);
const [insightsError, setInsightsError] = useState("");
  const [selectedKeyword, setSelectedKeyword] = useState("");
  const [country, setCountry] = useState("United States");
  const [results, setResults] = useState<KeywordResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiCost, setApiCost] = useState<number | null>(null);
  const [sortOrder, setSortOrder] = useState<"high" | "low">("high");

  async function handleResearch() {
    const keywordList = keywords
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    if (keywordList.length === 0) {
      setError("Please enter at least one keyword.");
      return;
    }

    if (keywordList.length > 10) {
      setError("Maximum 10 keywords are allowed.");
      return;
    }

    setLoading(true);
    setError("");
    setResults([]);
    setInsights("");
    setInsightsError("");
    setApiCost(null);

    try {
      const response = await fetch("/api/market-research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          keywords: keywordList,
          country,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Market research failed."
        );
      }

      setResults(data.results);
setSelectedKeyword(data.results[0]?.keyword || "");
      setApiCost(data.apiCostUsd);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const selectedResult = results.find(
    (item) => item.keyword === selectedKeyword
  );
  const scoredResults = calculateKeywordScores(results).sort(
    (a, b) =>
      sortOrder === "high"
        ? b.opportunityScore - a.opportunityScore
        : a.opportunityScore - b.opportunityScore
  );

  const validCpcValues = results
  .map((item) => item.cpc)
  .filter(
    (value): value is number =>
      value !== null && Number.isFinite(value)
  );

const averageCpc =
  validCpcValues.length > 0
    ? validCpcValues.reduce((sum, value) => sum + value, 0) /
      validCpcValues.length
    : null;

  const handleExportCSV = () => {
    const headers = [
      "Keyword",
      "Search Volume",
      "Google Ads Competition",
      "Competition Index",
      "CPC",
      "Demand Score",
      "Google Ads Competition Score",
      "CPC Score",
      "Opportunity Score",
      "Opportunity Level",
      "Data Completeness",
    ];

    
  
    const rows = scoredResults.map((item) => [
      item.keyword,
      item.searchVolume ?? "",
      item.competition ?? "",
      item.competitionIndex ?? "",
      item.cpc ?? "",
      item.demandScore,
      item.competitionScore,
      item.cpcScore,
      item.opportunityScore,
      item.opportunityLevel,
      item.dataCompleteness,
    ]);
  
    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");
  
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
  
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
  
    link.href = url;
    link.download = "leadflow-market-research.csv";
    link.click();
  
    URL.revokeObjectURL(url);
  };
  
  const chartData =
  
    selectedResult?.monthlySearches
      .slice()
      .reverse()
      .map((item) => ({
        month: `${item.year}-${String(item.month).padStart(2, "0")}`,
        searches: item.search_volume,
      })) || [];

      

      

      async function generateInsights() {
        if (results.length === 0) {
          setInsightsError("Please analyze keywords first.");
          return;
        }
      
        setInsightsLoading(true);
        setInsightsError("");
        setInsights("");
      
        try {
          const response = await fetch("/api/market-insights", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              country,
              results,
            }),
          });
      
          const data = await response.json();
      
          if (!response.ok) {
            throw new Error(data.error || "AI analysis failed.");
          }
      
          setInsights(data.insights);
        } catch (err) {
          setInsightsError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        } finally {
          setInsightsLoading(false);
        }
      }


  return (
    <div className="flex min-h-screen bg-[#080c16] text-white">
     <Sidebar
  isOpen={sidebarOpen}
  onClose={() => setSidebarOpen(false)}
/>

<main className="min-w-0 flex-1">
  <Header
    onMenuClick={() => setSidebarOpen(true)}
  />

        <div className="p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold">
              AI Market Research
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Discover keyword demand and market opportunities
              using real search data.
            </p>
          </div>

          <div className="max-w-3xl rounded-2xl border border-white/10 bg-[#101726] p-6">
            <h2 className="mb-5 text-lg font-semibold">
              Research Keywords
            </h2>

            <label className="mb-2 block text-sm text-gray-300">
              Keywords (one per line)
            </label>

            <textarea
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-white/10 bg-[#080c16] p-4 text-sm text-white outline-none focus:border-blue-500"
              placeholder="Enter keywords..."
            />

            <label className="mb-2 mt-5 block text-sm text-gray-300">
              Target Country
            </label>

            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#080c16] p-3 text-sm text-white outline-none focus:border-blue-500"
            >
              {[
                "United States",
                "United Kingdom",
                "Canada",
                "Australia",
                "Germany",
                "Pakistan",
                "United Arab Emirates",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            {error && (
              <p className="mt-4 text-sm text-red-400">
                {error}
              </p>
            )}

            <button
              onClick={handleResearch}
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Search size={18} />
              )}

              {loading
                ? "Researching Market..."
                : "Analyze Market"}
            </button>
          </div>

          {results.length > 0 && (
            <div className="mt-8">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">
                  Research Results
                </h2>

                <p className="text-xs text-gray-400">
                  API Cost: $
                  {apiCost?.toFixed(4) ?? "N/A"}
                </p>
              </div>

              <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
  <button
    onClick={handleExportCSV}
    className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold transition hover:bg-blue-500"
  >
    <Download size={16} />
    Export CSV
  </button>


  <label
    htmlFor="keyword-sort"
    className="text-sm text-gray-400"
  >
    Sort by:
  </label>

  <select
    id="keyword-sort"
    value={sortOrder}
    onChange={(e) =>
      setSortOrder(e.target.value as "high" | "low")
    }
    className="rounded-lg border border-white/10 bg-[#101726] px-4 py-2 text-sm text-white outline-none focus:border-blue-500"
  >
    <option value="high">Highest Score First</option>
    <option value="low">Lowest Score First</option>
  </select>
</div>


              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    label: "Total Keywords",
                    value: results.length,
                    icon: Search,
                  },
                  {
                    label: "Total Monthly Searches",
                    value: results.reduce(
                      (sum, item) =>
                        sum + (item.searchVolume || 0),
                      0
                    ).toLocaleString(),
                    icon: TrendingUp,
                  },
                  {
                    label: "Average CPC",
                    value:
                      averageCpc !== null
                        ? `$${averageCpc.toFixed(2)}`
                        : "N/A",
                    icon: DollarSign,
                  },
                ].map((card) => (
                  <div
                    key={card.label}
                    className="rounded-xl border border-white/10 bg-[#101726] p-5"
                  >
                    <card.icon
                      size={20}
                      className="mb-3 text-blue-400"
                    />
                    <p className="text-sm text-gray-400">
                      {card.label}
                    </p>
                    <p className="mt-2 text-2xl font-bold">
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#101726] p-6">
  <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div>
      <h2 className="text-lg font-semibold">
        Monthly Search Trends
      </h2>
      <p className="mt-1 text-sm text-gray-400">
        Historical search demand over the last 12 months.
      </p>
    </div>

    <select
      value={selectedKeyword}
      onChange={(e) => setSelectedKeyword(e.target.value)}
      className="rounded-lg border border-white/10 bg-[#080c16] px-4 py-2 text-sm text-white outline-none focus:border-blue-500"
    >
      {results.map((item) => (
        <option key={item.keyword} value={item.keyword}>
          {item.keyword}
        </option>
      ))}
    </select>
  </div>



  {chartData.length > 0 ? (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#263247"
          />

          <XAxis
            dataKey="month"
            stroke="#9ca3af"
            tick={{ fontSize: 12 }}
          />

          <YAxis
            stroke="#9ca3af"
            tick={{ fontSize: 12 }}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: "#101726",
              border: "1px solid #374151",
              borderRadius: "10px",
              color: "#fff",
            }}
          />

          <Line
            type="monotone"
            dataKey="searches"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  ) : (
    <p className="py-12 text-center text-sm text-gray-400">
      No monthly search history available for this keyword.
    </p>
  )}
</div>



<div className="mt-6 rounded-2xl border border-white/10 bg-[#101726] p-6">
  <h2 className="text-lg font-semibold">
    How Opportunity Score Works
  </h2>

  <p className="mt-1 text-sm text-gray-400">
    Each keyword is evaluated using three market signals.
    Scores are normalized against fixed initial benchmarks.
  </p>

  <div className="mt-5 grid gap-4 md:grid-cols-3">
    <div className="rounded-xl bg-[#080c16] p-4">
      <p className="text-sm font-semibold text-blue-400">
        Search Demand
      </p>
      <p className="mt-2 text-2xl font-bold">40 Points</p>
      <p className="mt-2 text-xs leading-5 text-gray-400">
        Based on estimated monthly search volume.
        Benchmark: 10,000 searches.
      </p>
    </div>

    <div className="rounded-xl bg-[#080c16] p-4">
      <p className="text-sm font-semibold text-purple-400">
        Google Ads Competition
      </p>
      <p className="mt-2 text-2xl font-bold">35 Points</p>
      <p className="mt-2 text-xs leading-5 text-gray-400">
        Lower advertiser competition earns a higher score.
        This is not organic SEO difficulty.
      </p>
    </div>

    <div className="rounded-xl bg-[#080c16] p-4">
      <p className="text-sm font-semibold text-green-400">
        CPC Signal
      </p>
      <p className="mt-2 text-2xl font-bold">25 Points</p>
      <p className="mt-2 text-xs leading-5 text-gray-400">
        Higher cost per click can indicate commercial
        value. Benchmark: $10 CPC.
      </p>
    </div>
  </div>

  <p className="mt-4 text-xs leading-5 text-gray-500">
    Benchmarks are initial estimates, not universal industry
    standards. Opportunity scores are indicators, not
    guarantees of traffic, customers, or profitability.
  </p>
</div>

             

<div className="mt-6 mb-6 rounded-2xl border border-blue-500/20 bg-[#101726] p-6">
  <div className="mb-4 flex items-center gap-3">
    <div className="rounded-xl bg-blue-500/10 p-3">
      <Target size={22} className="text-blue-400" />
    </div>

    <div>
      <h2 className="text-lg font-semibold">
        AI Market Insights
      </h2>
      <p className="text-sm text-gray-400">
        Get AI-powered analysis of your keyword research.
      </p>
    </div>
  </div>

  <button
    onClick={generateInsights}
    disabled={insightsLoading}
    className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold transition hover:bg-blue-500 disabled:opacity-50"
  >
    {insightsLoading ? (
      <Loader2 size={18} className="animate-spin" />
    ) : (
      <Target size={18} />
    )}

    {insightsLoading
      ? "Analyzing Market..."
      : "Generate AI Insights"}
  </button>

  {insightsError && (
    <p className="mt-4 text-sm text-red-400">
      {insightsError}
    </p>
  )}

  {insights && (
    <div className="mt-6 whitespace-pre-wrap rounded-xl border border-white/10 bg-[#080c16] p-5 text-sm leading-7 text-gray-300">
      {insights}
    </div>
  )}
</div>

                

                 
<div className="overflow-x-auto rounded-xl border border-white/10">
  <table className="w-full min-w-[1000px] table-fixed text-sm">
    <colgroup>
      <col className="w-[32%]" />
      <col className="w-[15%]" />
      <col className="w-[14%]" />
      <col className="w-[12%]" />
      <col className="w-[27%]" />
    </colgroup>

    <thead className="border-b border-white/10 bg-white/[0.02]">
      <tr>
        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
          Keyword
        </th>
        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
          Search Volume
        </th>
        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
  Google Ads Competition
</th>
        <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-400">
          CPC
        </th>
        <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">
          Opportunity Score
        </th>
      </tr>
    </thead>

    <tbody>
      {scoredResults.map((item) => (
        <tr
          key={item.keyword}
          className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.025]"
        >
          <td className="px-5 py-5 font-medium text-gray-200">
            {item.keyword}
          </td>

          <td className="px-5 py-5 text-center text-gray-300">
            {item.searchVolume?.toLocaleString() ?? "N/A"}
          </td>

          <td className="px-5 py-5 text-center">
            <span className="rounded-md bg-white/5 px-3 py-1 text-xs font-medium text-gray-300">
              {item.competition ?? "N/A"}
            </span>
          </td>

          <td className="px-5 py-5 text-center font-medium text-gray-300">
            {item.cpc !== null
              ? `$${item.cpc.toFixed(2)}`
              : "N/A"}
          </td>

      
<td className="px-5 py-5">
  <div className="flex items-center justify-between gap-3">
  <div className="flex items-center gap-2">
  <span className="font-semibold text-blue-400">
    {item.opportunityScore}/100
  </span>

  <span
  className={`text-[10px] font-medium ${
    item.dataCompleteness === 100
      ? "text-green-400"
      : item.dataCompleteness >= 65
        ? "text-yellow-400"
        : "text-red-400"
  }`}
>
  {item.dataCompleteness === 100
    ? "Complete Data"
    : item.dataCompleteness >= 65
      ? "Partial Data"
      : "Limited Data"}
  {" "}({item.dataCompleteness}%)
</span>

  <span
    className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
      item.opportunityLevel === "Excellent"
        ? "bg-green-500/10 text-green-400"
        : item.opportunityLevel === "Good"
          ? "bg-blue-500/10 text-blue-400"
          : item.opportunityLevel === "Moderate"
            ? "bg-yellow-500/10 text-yellow-400"
            : "bg-red-500/10 text-red-400"
    }`}
  >
    {item.opportunityLevel}
  </span>
</div>
    
  </div>

  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
  <div
    className={`h-full rounded-full transition-all duration-500 ${
      item.opportunityLevel === "Excellent"
        ? "bg-green-500"
        : item.opportunityLevel === "Good"
          ? "bg-blue-500"
          : item.opportunityLevel === "Moderate"
            ? "bg-yellow-500"
            : "bg-red-500"
    }`}
    style={{ width: `${item.opportunityScore}%` }}
  />
</div>

  

  <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-gray-500">
    <div>
      Demand
      <div className="mt-1 font-medium text-gray-400">
        {item.demandScore}/40
      </div>
    </div>

    <div>
  Google Ads Competition
  <div className="mt-1 font-medium text-gray-400">
    {item.competitionScore}/35
  </div>
</div>

    <div>
      CPC
      <div className="mt-1 font-medium text-gray-400">
        {item.cpcScore}/25
      </div>
    </div>
  </div>
</td>

        </tr>
      ))}
    </tbody>
  </table>
</div>

               
              

             <p className="mt-4 text-xs text-gray-500">
  Search volume represents estimated monthly searches.
  It does not guarantee actual customers or sales.
</p>
</div>
          )}
        </div>
      </main>
    </div>
  );
}
