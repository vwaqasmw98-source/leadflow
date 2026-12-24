
"use client";

import { useState } from "react";
import { Search, Sparkles, X, Plus, Globe, Loader2 } from "lucide-react";

export type DiscoveryData = {
  service: string[];
  industry: string[];
  country: string;
  audience: string;
  website: string;
  quantity: number;
};

type DiscoveryFormProps = {
  onSearch: (data: DiscoveryData) => void;
  loading?: boolean;
};

const serviceSuggestions = [
  "WordPress Development",
  "Shopify Development",
  "SEO Services",
  "Digital Marketing",
  "Video Editing",
  "Podcast Production",
  "Graphic Design",
  "AI Automation",
];

const industrySuggestions = [
  "E-commerce",
  "Real Estate",
  "Healthcare",
  "Education",
  "Technology",
  "Fashion & Apparel",
  "Restaurants",
  "Manufacturing",
];

const countries = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "United Arab Emirates",
  "Pakistan",
  "Germany",
  "France",
  "Worldwide",
];

export default function DiscoveryForm({
  onSearch,
  loading = false,
}: DiscoveryFormProps) {
  const [services, setServices] = useState<string[]>([]);
  const [industries, setIndustries] = useState<string[]>([]);
  const [serviceInput, setServiceInput] = useState("");
  const [industryInput, setIndustryInput] = useState("");
  const [country, setCountry] = useState("");
  const [audience, setAudience] = useState("");
  const [website, setWebsite] = useState("");
  const [quantity, setQuantity] = useState("20");
  const [aiSuggestions, setAiSuggestions] = useState<{
    industries: string[];
    countries: string[];
  } | null>(null);
  
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  function addItem(
    value: string,
    items: string[],
    setItems: (items: string[]) => void,
    clearInput: () => void
  ) {
    const cleanedValue = value.trim();

    if (
      cleanedValue &&
      !items.some(
        (item) => item.toLowerCase() === cleanedValue.toLowerCase()
      )
    ) {
      setItems([...items, cleanedValue]);
    }

    clearInput();
  }

  function removeItem(
    value: string,
    items: string[],
    setItems: (items: string[]) => void
  ) {
    setItems(items.filter((item) => item !== value));
  }


async function getAISuggestions() {
  if (services.length === 0) {
    setAiError("Please select at least one service first.");
    return;
  }

  setAiLoading(true);
  setAiError("");
  setAiSuggestions(null);

  try {
    const response = await fetch("/api/ai/suggestions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        services,
        audience,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to get AI suggestions.");
    }

    setAiSuggestions(data);
  } catch (error) {
    setAiError(
      error instanceof Error
        ? error.message
        : "Something went wrong."
    );
  } finally {
    setAiLoading(false);
  }
}



  function toggleItem(
    value: string,
    items: string[],
    setItems: (items: string[]) => void
  ) {
    if (items.includes(value)) {
      removeItem(value, items, setItems);
    } else {
      setItems([...items, value]);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (services.length === 0 || !country) {
      return;
    }

    onSearch({
      service: services,
      industry: industries,
      country,
      audience,
      website,
      quantity: Number(quantity),
    });
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400">
          <Sparkles size={22} />
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            Find Your Ideal Customers
          </h2>
          <p className="text-sm text-gray-400">
            Tell us about your business and target audience.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Services */}
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            What service or product do you offer?
          </label>

          <div className="flex gap-2">
            <input
              value={serviceInput}
              onChange={(event) => setServiceInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addItem(serviceInput, services, setServices, () =>
                    setServiceInput("")
                  );
                }
              }}
              placeholder="Type a service or product..."
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={() =>
                addItem(serviceInput, services, setServices, () =>
                  setServiceInput("")
                )
              }
              className="rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-500"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {services.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => removeItem(item, services, setServices)}
                className="flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-xs text-blue-300"
              >
                {item}
                <X size={13} />
              </button>
            ))}
          </div>

          <p className="mb-2 mt-4 text-xs text-gray-500">
            Suggested services
          </p>

          <div className="flex flex-wrap gap-2">
            {serviceSuggestions.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  toggleItem(item, services, setServices)
                }
                className={`rounded-lg border px-3 py-2 text-xs transition ${
                  services.includes(item)
                    ? "border-blue-500 bg-blue-500/20 text-blue-300"
                    : "border-white/10 bg-white/5 text-gray-400 hover:border-blue-500/50"
                }`}
              >
                {services.includes(item) ? "✓ " : "+ "}
                {item}
              </button>
            ))}
          </div>
        </div>

{/* Industries */}
<div>
  {/* Heading and AI button */}

  <div className="mb-2 flex items-center justify-between">
    <label className="text-sm text-gray-300">
      Target Industry
    </label>

    <button
      type="button"
      onClick={getAISuggestions}
      disabled={aiLoading || services.length === 0}
      className="flex items-center gap-2 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs font-medium text-purple-300 transition hover:bg-purple-500/20 disabled:cursor-not-allowed disabled:opacity-40"
    >
      
      <Sparkles size={15} />
      {aiLoading ? "AI is thinking..." : "Suggest with AI"}
    </button>
  </div>

  {aiError && (
  <p className="mb-3 text-xs text-red-400">
    {aiError}
  </p>
)}

       

          <div className="flex gap-2">
            <input
              value={industryInput}
              onChange={(event) => setIndustryInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addItem(industryInput, industries, setIndustries, () =>
                    setIndustryInput("")
                  );
                }
              }}
              placeholder="Type an industry..."
              className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
            />

            <button
              type="button"
              onClick={() =>
                addItem(industryInput, industries, setIndustries, () =>
                  setIndustryInput("")
                )
              }
              className="rounded-xl bg-blue-600 px-4 text-white hover:bg-blue-500"
            >
              <Plus size={20} />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {industries.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  removeItem(item, industries, setIndustries)
                }
                className="flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-300"
              >
                {item}
                <X size={13} />
              </button>
            ))}
          </div>

    
<p className="mb-2 mt-4 text-xs text-gray-500">
  Suggested industries
</p>

<div className="flex flex-wrap gap-2">
  {industrySuggestions.map((item) => (
    <button
      key={item}
      type="button"
      onClick={() => toggleItem(item, industries, setIndustries)}
      className={`rounded-lg border px-3 py-2 text-xs transition ${
        industries.includes(item)
          ? "border-purple-500 bg-purple-500/20 text-purple-300"
          : "border-white/10 bg-white/5 text-gray-400 hover:border-purple-500/50"
      }`}
    >
      {industries.includes(item) ? "✓ " : "+ "}
      {item}
    </button>
  ))}
</div>

{aiSuggestions && (
  <div className="mt-5 rounded-xl border border-purple-500/20 bg-purple-500/5 p-4">
    <div className="mb-3 flex items-center gap-2">
      <Sparkles size={16} className="text-purple-400" />
      <p className="text-sm font-medium text-purple-300">
        AI Recommended Industries
      </p>
    </div>

    <div className="flex flex-wrap gap-2">
      {aiSuggestions.industries.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => toggleItem(item, industries, setIndustries)}
          className={`rounded-lg border px-3 py-2 text-xs transition ${
            industries.includes(item)
              ? "border-purple-500 bg-purple-500/20 text-purple-300"
              : "border-purple-500/20 bg-[#090d18] text-gray-300 hover:border-purple-500"
          }`}
        >
          {industries.includes(item) ? "✓ " : "+ "}
          {item}
        </button>
      ))}
    </div>
  </div>
)}

        </div>

        {/* Country */}
        <div>
        <label className="mb-2 block text-sm text-gray-300">
  {aiSuggestions ? "AI Recommended Countries" : "Target Country"}
</label>
          <div className="relative">
            <Globe
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />

            <select
              required
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#090d18] py-3 pl-11 pr-4 text-sm text-white outline-none focus:border-blue-500"
            >
              <option value="">Select target country</option>
              {(aiSuggestions?.countries || countries).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Ideal Customer */}
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Ideal Customer Description
          </label>

          <textarea
            value={audience}
            onChange={(event) => setAudience(event.target.value)}
            placeholder="Describe the type of customers you want to find..."
            rows={3}
            className="w-full resize-none rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* Website */}
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Your Website or Product URL
            <span className="ml-2 text-xs text-gray-500">
              (Optional)
            </span>
          </label>

          <input
            type="url"
            value={website}
            onChange={(event) => setWebsite(event.target.value)}
            placeholder="https://yourwebsite.com"
            className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
          />

          <p className="mt-2 text-xs text-gray-500">
            We will use this information for future AI business analysis.
          </p>
        </div>

        {/* Quantity */}
        <div>
          <label className="mb-2 block text-sm text-gray-300">
            Number of Leads
          </label>

          <select
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="10">10 Leads</option>
            <option value="20">20 Leads</option>
            <option value="50">50 Leads</option>
            <option value="100">100 Leads</option>
          </select>
        </div>

        <button
  type="submit"
  disabled={loading || services.length === 0 || !country}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
>
  {loading ? (
    <Loader2 size={18} className="animate-spin" />
  ) : (
    <Search size={18} />
  )}

  {loading ? "Processing..." : "Discover Leads"}
</button>
      </form>
    </div>
  );
}
