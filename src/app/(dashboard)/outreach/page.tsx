
"use client";

import { useEffect, useState } from "react";
import { Plus, X, Megaphone, Mail, Eye, MessageSquare } from "lucide-react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

type Campaign = {
  id: string;
  name: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  _count: {
    recipients: number;
  };
  recipients: {
    id: string;
    name: string;
    email: string;
    companyName: string | null;
    source: string;
    status: string;
    lead: {
      name: string;
      email: string;
      industry: string;
      country: string;
      status: string;
    } | null;
    savedLead: {
      data: unknown;
    } | null;
  }[];
};

  type OutreachLead = {
    id: number;
    name: string;
    email: string;
    companyName: string;
    industry: string;
    country: string;
    status: string;
    source: "My Leads" | "CRM";
  };

export default function OutreachPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCampaignDetails, setShowCampaignDetails] = useState(false);
  const [campaignName, setCampaignName] = useState("");
const [campaignSubject, setCampaignSubject] = useState("");
const [campaignMessage, setCampaignMessage] = useState("");

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [loadingCampaigns, setLoadingCampaigns] = useState(true);
  const [campaignError, setCampaignError] = useState("");
  const [savingCampaign, setSavingCampaign] = useState(false);
const [createCampaignError, setCreateCampaignError] = useState("");

  const [savedLeads, setSavedLeads] = useState<OutreachLead[]>([]);
  const [crmLeads, setCrmLeads] = useState<OutreachLead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const [selectedSavedLeadIds, setSelectedSavedLeadIds] = useState<number[]>([]);
  const [selectedCrmLeadIds, setSelectedCrmLeadIds] = useState<number[]>([]);
  const [leadSearch, setLeadSearch] = useState("");

  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
const [selectedStatuses, setSelectedStatuses] = useState<string[]>([
  "New",
  "Contacted",
  "Interested",
]);

const [selectedSources, setSelectedSources] = useState<string[]>([
  "My Leads",
  "CRM",
]);

  const [activeLeadTab, setActiveLeadTab] = useState<"My Leads" | "CRM">("My Leads");

  // Fetch Campaigns
  useEffect(() => {
    async function fetchCampaigns() {
      try {
        const response = await fetch("/api/outreach/campaigns");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load campaigns.");
        }

        setCampaigns(data.campaigns || []);
      } catch (error) {
        setCampaignError(
          error instanceof Error
            ? error.message
            : "Failed to load campaigns."
        );
      } finally {
        setLoadingCampaigns(false);
      }
    }

    fetchCampaigns();
  }, []);

  // Fetch My Leads and CRM Leads
  useEffect(() => {
    async function fetchOutreachLeads() {
      setLoadingLeads(true);

      try {
        const response = await fetch("/api/outreach/leads");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load leads.");
        }

        setSavedLeads(data.savedLeads || []);
        setCrmLeads(data.crmLeads || []);
      } catch (error) {
        console.error("Outreach leads error:", error);
      } finally {
        setLoadingLeads(false);
      }
    }

    fetchOutreachLeads();
  }, []);

const currentLeads =
  activeLeadTab === "My Leads" ? savedLeads : crmLeads;

const availableIndustries = Array.from(
  new Set(
    [...savedLeads, ...crmLeads]
      .map((lead) => lead.industry)
      .filter(Boolean)
  )
).sort();

const availableCountries = Array.from(
  new Set(
    [...savedLeads, ...crmLeads]
      .map((lead) => lead.country)
      .filter(Boolean)
  )
).sort();

const filteredLeads = currentLeads.filter((lead) => {
  const search = leadSearch.toLowerCase();

  const matchesSearch =
    lead.name.toLowerCase().includes(search) ||
    lead.email.toLowerCase().includes(search) ||
    lead.companyName.toLowerCase().includes(search);

  const matchesIndustry =
    selectedIndustries.length === 0 ||
    selectedIndustries.includes(lead.industry);

  const matchesCountry =
    selectedCountries.length === 0 ||
    selectedCountries.includes(lead.country);

  const matchesStatus =
    selectedStatuses.includes(lead.status);

  const matchesSource =
    selectedSources.includes(lead.source);

  return (
    matchesSearch &&
    matchesIndustry &&
    matchesCountry &&
    matchesStatus &&
    matchesSource
  );
});

  // Count Unique Selected Recipients
  const selectedRecipientCount = new Set(
    [
      ...savedLeads.filter((lead) =>
        selectedSavedLeadIds.includes(lead.id)
      ),
      ...crmLeads.filter((lead) =>
        selectedCrmLeadIds.includes(lead.id)
      ),
    ].map((lead) => lead.email.toLowerCase())
  ).size;

  // Create Campaign as Draft
async function handleCreateCampaign() {
  setCreateCampaignError("");

  if (!campaignName.trim()) {
    setCreateCampaignError("Please enter a campaign name.");
    return;
  }

  if (!campaignSubject.trim()) {
    setCreateCampaignError("Please enter an email subject.");
    return;
  }

  if (!campaignMessage.trim()) {
    setCreateCampaignError("Please enter an email message.");
    return;
  }

  if (selectedRecipientCount === 0) {
    setCreateCampaignError("Please select at least one recipient.");
    return;
  }

  setSavingCampaign(true);

  try {
    const response = await fetch("/api/outreach/campaigns", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: campaignName.trim(),
        subject: campaignSubject.trim(),
        message: campaignMessage.trim(),
        savedLeadIds: selectedSavedLeadIds,
        crmLeadIds: selectedCrmLeadIds,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to save campaign.");
    }

    setCampaigns((previous) => [data.campaign, ...previous]);

    setShowCreateModal(false);
    setShowCampaignDetails(false);

    setCampaignName("");
    setCampaignSubject("");
    setCampaignMessage("");

    setSelectedSavedLeadIds([]);
    setSelectedCrmLeadIds([]);

    setLeadSearch("");

  } catch (error) {
    setCreateCampaignError(
      error instanceof Error
        ? error.message
        : "Failed to save campaign."
    );
  } finally {
    setSavingCampaign(false);
  }
}

  // Select / Deselect Individual Lead
  function toggleLeadSelection(lead: OutreachLead) {
    if (lead.source === "My Leads") {
      setSelectedSavedLeadIds((previous) =>
        previous.includes(lead.id)
          ? previous.filter((id) => id !== lead.id)
          : [...previous, lead.id]
      );
    } else {
      setSelectedCrmLeadIds((previous) =>
        previous.includes(lead.id)
          ? previous.filter((id) => id !== lead.id)
          : [...previous, lead.id]
      );
    }
  }

  // Select / Deselect All Visible Leads
  function toggleSelectAllLeads() {
    const visibleIds = filteredLeads.map((lead) => lead.id);

    if (activeLeadTab === "My Leads") {
      const allSelected = visibleIds.every((id) =>
        selectedSavedLeadIds.includes(id)
      );

      setSelectedSavedLeadIds((previous) =>
        allSelected
          ? previous.filter((id) => !visibleIds.includes(id))
          : [...new Set([...previous, ...visibleIds])]
      );
    } else {
      const allSelected = visibleIds.every((id) =>
        selectedCrmLeadIds.includes(id)
      );

      setSelectedCrmLeadIds((previous) =>
        allSelected
          ? previous.filter((id) => !visibleIds.includes(id))
          : [...new Set([...previous, ...visibleIds])]
      );
    }
  }




  const stats = [
    {
      title: "Total Campaigns",
      value: "0",
      icon: Megaphone,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "Emails Sent",
      value: "0",
      icon: Mail,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
    {
      title: "Open Rate",
      value: "0%",
      icon: Eye,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      title: "Reply Rate",
      value: "0%",
      icon: MessageSquare,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
  ];


  

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#090d18] text-white">
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <section className="min-w-0 flex-1">
          <Header onMenuClick={() => setMenuOpen(true)} />

          <div className="p-5 md:p-8">
            {/* Page Heading */}
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-white">
                  Outreach & Campaigns
                </h1>
                <p className="mt-2 text-sm text-gray-400">
                  Create campaigns and manage your email outreach.
                </p>
              </div>
          

              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <Plus size={18} />
                Create Campaign
              </button>
            </div>

            {/* Statistics */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#111827] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">
                        {stat.title}
                      </p>

                      <div className={`rounded-xl p-3 ${stat.bg}`}>
                        <Icon size={20} className={stat.color} />
                      </div>
                    </div>

                    <h2 className="mt-4 text-2xl font-bold text-white">
                      {stat.value}
                    </h2>
                  </div>
                );
              })}
            </div>

            {/* Campaign Management */}
            <div className="rounded-2xl border border-white/10 bg-[#111827]">
              <div className="border-b border-white/10 p-5">
                <h2 className="text-lg font-semibold text-white">
                  Campaign Management
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  View and manage your outreach campaigns.
                </p>
              </div>

              <div className="p-5">
  {loadingCampaigns ? (
    <div className="flex min-h-[250px] items-center justify-center">
      <p className="text-sm text-gray-400">
        Loading campaigns...
      </p>
    </div>
  ) : campaignError ? (
    <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
      <p className="text-sm text-red-400">{campaignError}</p>
      <button
        onClick={() => window.location.reload()}
        className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500"
      >
        Retry
      </button>
    </div>
  ) : campaigns.length === 0 ? (
    <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
        <Megaphone size={30} className="text-blue-400" />
      </div>

      <h3 className="text-lg font-semibold text-white">
        No Campaigns Yet
      </h3>

      <p className="mt-2 max-w-md text-sm leading-6 text-gray-400">
        You haven't created any outreach campaigns yet.
        Create your first campaign to get started.
      </p>

      <button
        onClick={() => setShowCreateModal(true)}
        className="mt-6 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
      >
        <Plus size={17} />
        Create Your First Campaign
      </button>
    </div>
  ) : (
    <div className="space-y-3">
      {campaigns.map((campaign) => (
        <div
          key={campaign.id}
          className="rounded-xl border border-white/10 bg-[#090d18] p-5"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-white">
                {campaign.name}
              </h3>

              <p className="mt-1 text-sm text-gray-400">
                {campaign.subject}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                {campaign._count.recipients} recipients
                {" · "}
                {new Date(campaign.createdAt).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center gap-3">
  <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400">
    {campaign.status}
  </span>

  <button
    type="button"
    onClick={() => setSelectedCampaign(campaign)}
    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-gray-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
  >
    <Eye size={14} />
    View
  </button>
</div>
          </div>
        </div>
      ))}
    </div>
  )}
</div>
            </div>
          </div>
        </section>
      </div>

     {/* Create Campaign Modal */} 
      {showCreateModal && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-campaign-title"
            className="w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >

{/* Modal Header */}
<div className="mb-6">
  <div className="mb-5 flex items-start justify-between">
    <div>
      <h2
        id="create-campaign-title"
        className="text-xl font-semibold text-white"
      >
        {showCampaignDetails ? "Campaign Details" : "Select Recipients"}
      </h2>

      <p className="mt-1 text-sm text-gray-400">
        {showCampaignDetails
          ? "Configure your campaign name and email content."
          : "Choose the leads you want to include in this campaign."}
      </p>
    </div>

    <button
      type="button"
      onClick={() => {
        setShowCreateModal(false);
        setShowCampaignDetails(false);
      }}
      className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
      aria-label="Close modal"
    >
      <X size={20} />
    </button>
  </div>

  {/* Progress Indicator */}
  <div className="flex items-center gap-3">
    <div className="flex-1">
      <div className={`h-1.5 rounded-full ${
        !showCampaignDetails ? "bg-blue-600" : "bg-white/10"
      }`} />
      <p className="mt-2 text-xs text-gray-400">
        Step 1 · Recipients
      </p>
    </div>

    <div className="flex-1">
      <div className={`h-1.5 rounded-full ${
        showCampaignDetails ? "bg-blue-600" : "bg-white/10"
      }`} />
      <p className="mt-2 text-xs text-gray-400">
        Step 2 · Details
      </p>
    </div>
  </div>
</div>

{/* Campaign Form UI */}
<form onSubmit={(event) => event.preventDefault()}>

              <div className="space-y-5">
              {!showCampaignDetails && (
  <>
    {/* Lead Selection */}
    <div>
  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
    <div>
      <h3 className="text-sm font-semibold text-white">
        Select Campaign Recipients
      </h3>
      <p className="mt-1 text-xs text-gray-400">
        Choose leads from My Leads or CRM.
      </p>
    </div>

    <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-semibold text-blue-400">
      {selectedRecipientCount} Selected
    </span>
  </div>

  {/* Lead Tabs */}
  <div className="mb-4 flex gap-2">
    <button
      type="button"
      onClick={() => setActiveLeadTab("My Leads")}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
        activeLeadTab === "My Leads"
          ? "bg-blue-600 text-white"
          : "border border-white/10 bg-[#090d18] text-gray-400 hover:text-white"
      }`}
    >
      My Leads ({savedLeads.length})
    </button>

    <button
      type="button"
      onClick={() => setActiveLeadTab("CRM")}
      className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
        activeLeadTab === "CRM"
          ? "bg-blue-600 text-white"
          : "border border-white/10 bg-[#090d18] text-gray-400 hover:text-white"
      }`}
    >
      CRM ({crmLeads.length})
    </button>
  </div>

  {/* Search */}
  <input
    type="text"
    value={leadSearch}
    onChange={(event) => setLeadSearch(event.target.value)}
    placeholder="Search by name, email or company..."
    className="mb-3 w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-600 focus:border-blue-500"
  />


{/* Audience Filters */}
<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

{/* Industry Filter */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-3">
  <p className="mb-2 text-sm font-medium text-gray-300">
    Industry
  </p>

  <div className="max-h-32 space-y-2 overflow-y-auto">
    {availableIndustries.length === 0 ? (
      <p className="text-xs text-gray-500">
        No industries available
      </p>
    ) : (
      availableIndustries.map((industry) => (
        <label
          key={industry}
          className="flex cursor-pointer items-center gap-2 text-xs text-gray-400"
        >
          <input
            type="checkbox"
            checked={selectedIndustries.includes(industry)}
            onChange={(event) =>
              setSelectedIndustries((previous) =>
                event.target.checked
                  ? [...previous, industry]
                  : previous.filter((item) => item !== industry)
              )
            }
            className="accent-blue-600"
          />
          {industry}
        </label>
      ))
    )}
  </div>
</div>

{/* Country Filter */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-3">
  <p className="mb-2 text-sm font-medium text-gray-300">
    Country
  </p>

  <div className="max-h-32 space-y-2 overflow-y-auto">
    {availableCountries.length === 0 ? (
      <p className="text-xs text-gray-500">
        No countries available
      </p>
    ) : (
      availableCountries.map((country) => (
        <label
          key={country}
          className="flex cursor-pointer items-center gap-2 text-xs text-gray-400"
        >
          <input
            type="checkbox"
            checked={selectedCountries.includes(country)}
            onChange={(event) =>
              setSelectedCountries((previous) =>
                event.target.checked
                  ? [...previous, country]
                  : previous.filter((item) => item !== country)
              )
            }
            className="accent-blue-600"
          />
          {country}
        </label>
      ))
    )}
  </div>
</div>

{/* Lead Status Filter */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-3">
  <p className="mb-2 text-sm font-medium text-gray-300">
    Lead Status
  </p>

  <div className="space-y-2">
    {["New", "Contacted", "Interested", "Converted", "Rejected"].map(
      (status) => (
        <label
          key={status}
          className="flex cursor-pointer items-center gap-2 text-xs text-gray-400"
        >
          <input
            type="checkbox"
            checked={selectedStatuses.includes(status)}
            onChange={(event) =>
              setSelectedStatuses((previous) =>
                event.target.checked
                  ? [...previous, status]
                  : previous.filter((item) => item !== status)
              )
            }
            className="accent-blue-600"
          />
          {status}
        </label>
      )
    )}
  </div>
</div>

{/* Lead Source Filter */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-3">
  <p className="mb-2 text-sm font-medium text-gray-300">
    Lead Source
  </p>

  <div className="space-y-2">
    {["My Leads", "CRM"].map((source) => (
      <label
        key={source}
        className="flex cursor-pointer items-center gap-2 text-xs text-gray-400"
      >
        <input
          type="checkbox"
          checked={selectedSources.includes(source)}
          onChange={(event) =>
            setSelectedSources((previous) =>
              event.target.checked
                ? [...previous, source]
                : previous.filter((item) => item !== source)
            )
          }
          className="accent-blue-600"
        />
        {source}
      </label>
   ))}
  </div>
</div>
</div>

{/* Clear Filters */}
<button
type="button"
onClick={() => {
  setSelectedIndustries([]);
  setSelectedCountries([]);
  setSelectedStatuses([
    "New",
    "Contacted",
    "Interested",
  ]);
  setSelectedSources(["My Leads", "CRM"]);
  setLeadSearch("");
}}
className="text-xs font-medium text-blue-400 transition hover:text-blue-300"
>
Reset All Filters
</button>


  

  {/* Select All */}
  <div className="mb-3 flex items-center justify-between rounded-lg bg-[#090d18] px-3 py-2">
    <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-300">
      <input
        type="checkbox"
        checked={
          filteredLeads.length > 0 &&
          filteredLeads.every((lead) =>
            activeLeadTab === "My Leads"
              ? selectedSavedLeadIds.includes(lead.id)
              : selectedCrmLeadIds.includes(lead.id)
          )
        }
        onChange={toggleSelectAllLeads}
        className="h-4 w-4 accent-blue-600"
      />
      Select All
    </label>

    <span className="text-xs text-gray-500">
      {filteredLeads.length} leads
    </span>
  </div>

  {/* Leads List */}
  <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
    {loadingLeads ? (
      <div className="py-8 text-center text-sm text-gray-400">
        Loading leads...
      </div>
    ) : filteredLeads.length === 0 ? (
      <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
        <p className="text-sm text-gray-400">
          No leads found.
        </p>
      </div>
    ) : (
      filteredLeads.map((lead) => {
        const selected =
          activeLeadTab === "My Leads"
            ? selectedSavedLeadIds.includes(lead.id)
            : selectedCrmLeadIds.includes(lead.id);

        return (
          <label
            key={`${lead.source}-${lead.id}`}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
              selected
                ? "border-blue-500/40 bg-blue-500/5"
                : "border-white/10 bg-[#090d18] hover:border-white/20"
            }`}
          >
            <input
              type="checkbox"
              checked={selected}
              onChange={() => toggleLeadSelection(lead)}
              className="h-4 w-4 shrink-0 accent-blue-600"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {lead.name}
              </p>

              <p className="truncate text-xs text-gray-400">
                {lead.email}
              </p>

              {lead.companyName && (
                <p className="mt-1 truncate text-xs text-gray-500">
                  {lead.companyName}
                </p>
              )}
            </div>

            <span className="shrink-0 rounded-md bg-white/5 px-2 py-1 text-[10px] text-gray-400">
              {lead.source}
            </span>
          </label>
        );
      })
    )}
  </div>
</div>
  </>
)}

{showCampaignDetails && (
  <>
                <div>
                  <label
                    htmlFor="campaign-name"
                    className="mb-2 block text-sm font-medium text-gray-300"
                  >
                    Campaign Name
                  </label>
                  <input
  id="campaign-name"
  type="text"
  value={campaignName}
  onChange={(event) => setCampaignName(event.target.value)}
  placeholder="e.g. WordPress Agency Outreach"
  className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500"
/>
                </div>

                <div>
                  <label
                    htmlFor="campaign-subject"
                    className="mb-2 block text-sm font-medium text-gray-300"
                  >
                    Email Subject
                  </label>

                  <input
  id="campaign-subject"
  type="text"
  value={campaignSubject}
  onChange={(event) => setCampaignSubject(event.target.value)}
  placeholder="Enter your email subject"
  className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500"
/>
                </div>

                <div>
                  <label
                    htmlFor="campaign-message"
                    className="mb-2 block text-sm font-medium text-gray-300"
                  >
                    Email Message
                  </label>

                  <textarea
  id="campaign-message"
  rows={7}
  value={campaignMessage}
  onChange={(event) => setCampaignMessage(event.target.value)}
  placeholder="Write your outreach email here..."
  className="w-full resize-y rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500"
/>
                </div>
                </>
)}
              </div>

              {createCampaignError && (
  <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
    <p className="text-sm text-red-400">
      {createCampaignError}
    </p>
  </div>
)}

             {/* Modal Actions */}
<div className="mt-7 flex flex-col-reverse justify-end gap-3 sm:flex-row">
  {!showCampaignDetails ? (
    <>
      <button
        type="button"
        onClick={() => {
          setShowCreateModal(false);
          setShowCampaignDetails(false);
        }}
        className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/10"
      >
        Cancel
      </button>

      <button
        type="button"
        disabled={selectedRecipientCount === 0}
        onClick={() => setShowCampaignDetails(true)}
        className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue to Campaign Details
      </button>
    </>
  ) : (
    <>
      <button
        type="button"
        onClick={() => setShowCampaignDetails(false)}
        className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/10"
      >
        Back to Recipients
      </button>

      <button
  type="button"
  onClick={handleCreateCampaign}
  disabled={savingCampaign}
  className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
>
  {savingCampaign ? "Saving Campaign..." : "Save as Draft"}
</button>
    </>
  )}
</div>
            </form>
          </div>
        </div>
      )}


      {/* Campaign Details Modal */}
{selectedCampaign && (
  <div
    className="fixed inset-0 z-[130] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    onClick={() => setSelectedCampaign(null)}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-details-title"
      className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
      onClick={(event) => event.stopPropagation()}
    >
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2
            id="campaign-details-title"
            className="text-xl font-semibold text-white"
          >
            Campaign Details
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            View your campaign information and email content.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCampaign(null)}
          className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      {/* Campaign Information */}
      <div className="space-y-5">

        <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs text-gray-500">
                Campaign Name
              </p>
              <h3 className="mt-1 text-lg font-semibold text-white">
                {selectedCampaign.name}
              </h3>
            </div>

            <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400">
              {selectedCampaign.status}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500">
                Total Recipients
              </p>
              <p className="mt-1 text-lg font-semibold text-white">
                {selectedCampaign._count.recipients}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Created Date
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {new Date(
                  selectedCampaign.createdAt
                ).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Email Subject */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Email Subject
          </label>

          <div className="rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white">
            {selectedCampaign.subject}
          </div>
        </div>

        {/* Email Message */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">
            Email Message
          </label>

          <div className="min-h-[180px] whitespace-pre-wrap rounded-xl border border-white/10 bg-[#090d18] p-4 text-sm leading-7 text-gray-300">
            {selectedCampaign.message}
          </div>
        </div>

      

{/* Recipients List */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
  <div className="mb-4 flex items-center justify-between">
    <div>
      <h3 className="text-sm font-semibold text-white">
        Recipients
      </h3>
      <p className="mt-1 text-xs text-gray-500">
        Campaign audience
      </p>
    </div>

    <span className="rounded-lg bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400">
      {selectedCampaign.recipients.length} Total
    </span>
  </div>

  <div className="max-h-[280px] overflow-y-auto pr-3">
    {selectedCampaign.recipients.length === 0 ? (
      <p className="py-6 text-center text-sm text-gray-500">
        No recipients found.
      </p>
    ) : (
      <div className="divide-y divide-white/5">
        {selectedCampaign.recipients.map((recipient) => {
          const savedLeadData =
            recipient.savedLead?.data &&
            typeof recipient.savedLead.data === "object"
              ? recipient.savedLead.data as Record<string, unknown>
              : null;

          const industry =
            recipient.lead?.industry ||
            (typeof savedLeadData?.industry === "string"
              ? savedLeadData.industry
              : "");

          return (
            <div
              key={recipient.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-gray-200">
                  {recipient.name || "Unknown"}
                </p>

                <p className="mt-1 truncate text-xs text-gray-500">
                  {recipient.email}
                </p>

                {recipient.companyName && (
                  <p className="mt-1 truncate text-xs text-gray-500">
                    {recipient.companyName}
                    {industry ? ` · ${industry}` : ""}
                  </p>
                )}
              </div>

              <div className="flex shrink-0 flex-col items-end gap-2">
                <span className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-1 text-[10px] font-medium text-blue-400">
                  {recipient.status}
                </span>

                <span className="text-[10px] text-gray-500">
                  {recipient.source}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
</div>


      </div>

      {/* Footer */}
      <div className="mt-7 flex justify-end">
        <button
          type="button"
          onClick={() => setSelectedCampaign(null)}
          className="rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-gray-300 transition hover:bg-white/10"
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
    </main>
  );
}
