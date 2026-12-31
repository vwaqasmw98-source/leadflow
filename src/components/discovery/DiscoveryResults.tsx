
"use client";
import { Globe, MapPin, Target, Phone, Mail, Heart } from "lucide-react";


import { useEffect, useState } from "react";

export type Lead = {
  websiteStatus?: "available" | "unavailable";
  id: number;
  name: string;
  website: string;
  phone: string;
  email: string;
  industry: string;
  location: string;
  country?: string;
  score: number;

  scoreBreakdown?: {
    serviceRelevance: number;
    customerFit: number;
    technologyFit: number;
    websiteEvidence: number;
    businessFit: number;
  };

  qualification: string;
  opportunities: string[];

  classification:
  | "Potential Customer"
  | "Competitor"
  | "Potential Partner"
  | "Unqualified"
  | "Unclassified";

  reason: string;
  technology?: string;
  technologyConfidence?: string;
  technologyEvidence?: string[];
};


export default function DiscoveryResults({
  leads,
}: {
  leads: Lead[];
}) {

  const [activeFilter, setActiveFilter] = useState("Potential Customer");
  const [sortBy, setSortBy] = useState("highest");
  const [toastMessage, setToastMessage] = useState("");
  

  useEffect(() => {
    if (!toastMessage) return;
  
    const timeout = setTimeout(() => {
      setToastMessage("");
    }, 3000);
  
    return () => clearTimeout(timeout);
  }, [toastMessage]);

  const [savedLeads, setSavedLeads] = useState<Lead[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);
  



  useEffect(() => {
    const loadSavedLeads = async () => {
      try {
        // Existing localStorage records
        const storedLeads = localStorage.getItem(
          "leadflow_saved_leads_data"
        );
  
        const oldLeads: Lead[] = storedLeads
          ? JSON.parse(storedLeads)
          : [];
  
        // Load saved leads from Neon
        const response = await fetch("/api/my-leads");
  
        if (!response.ok) {
          throw new Error("Failed to load saved leads.");
        }
  
        const data = await response.json();
        let databaseLeads: Lead[] = data.leads || [];
  
        // Migrate old localStorage records to Neon
        const getKey = (lead: Lead) => {
          const website = (lead.website || "")
            .trim()
            .toLowerCase()
            .replace(/^https?:\/\//, "")
            .replace(/^www\./, "")
            .replace(/\/+$/, "");
  
          return website ||
            `${lead.name.trim().toLowerCase()}|${lead.location.trim().toLowerCase()}`;
        };
  
        const existingKeys = new Set(
          databaseLeads.map(getKey)
        );
  
        for (const lead of oldLeads) {
          if (existingKeys.has(getKey(lead))) continue;
  
          const saveResponse = await fetch("/api/my-leads", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ lead }),
          });
  
          if (saveResponse.ok) {
            existingKeys.add(getKey(lead));
          } else if (saveResponse.status !== 409) {
            throw new Error("Failed to migrate existing saved leads.");
          }
        }
  
        // Fetch final database records
        const updatedResponse = await fetch("/api/my-leads");
  
        if (!updatedResponse.ok) {
          throw new Error("Failed to refresh saved leads.");
        }
  
        const updatedData = await updatedResponse.json();
  
        setSavedLeads(updatedData.leads || []);
  
        // Remove localStorage only after successful migration
        localStorage.removeItem("leadflow_saved_leads_data");
      } catch (error) {
        console.error("Saved leads loading error:", error);
        setToastMessage("Unable to load saved leads. Please refresh.");
      } finally {
        setSavedLoaded(true);
      }
    };
  
    loadSavedLeads();
  }, []);
  

// Generate a stable identity for each business
const getLeadKey = (lead: Lead) => {
  const website = lead.website
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");

  return website ||
    `${lead.name.trim().toLowerCase()}|${lead.location.trim().toLowerCase()}`;
};

// Check whether a business is saved
const isLeadSaved = (lead: Lead) => {
  const key = getLeadKey(lead);

  return savedLeads.some(
    (savedLead) => getLeadKey(savedLead) === key
  );
};

// Save or remove a complete lead record

const toggleSavedLead = async (lead: Lead) => {
  const key = getLeadKey(lead);
  const savedLead = savedLeads.find(
    (item) => getLeadKey(item) === key
  );

  try {
    if (savedLead) {
      const response = await fetch("/api/my-leads", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ids: [savedLead.id],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to remove lead.");
      }

      setSavedLeads((previous) =>
        previous.filter((item) => item.id !== savedLead.id)
      );

      setToastMessage("Business removed from My Leads.");
    } else {
      const response = await fetch("/api/my-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ lead }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save lead.");
      }

      setSavedLeads((previous) => [...previous, data.lead]);

      setToastMessage("Business saved to My Leads!");
    }
  } catch (error) {
    console.error("Toggle saved lead error:", error);

    setToastMessage(
      error instanceof Error ? error.message : "Something went wrong."
    );
  }
};



const saveAllLeads = async () => {
  const existingKeys = new Set(
    savedLeads.map((lead) => getLeadKey(lead))
  );

  const newLeads = leads.filter(
    (lead) => !existingKeys.has(getLeadKey(lead))
  );

  if (newLeads.length === 0) {
    setToastMessage("All discovered leads are already saved.");
    return;
  }

  let savedCount = 0;
  let failedCount = 0;

  for (const lead of newLeads) {
    try {
      const response = await fetch("/api/my-leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ lead }),
      });

      const data = await response.json();

      if (response.ok) {
        setSavedLeads((previous) => [...previous, data.lead]);
        savedCount++;
      } else if (response.status === 409) {
        existingKeys.add(getLeadKey(lead));
      } else {
        failedCount++;
      }
    } catch (error) {
      console.error("Save all lead error:", error);
      failedCount++;
    }
  }

  if (failedCount === 0) {
    setToastMessage(
      `${savedCount} businesses saved to My Leads!`
    );
  } else {
    setToastMessage(
      `${savedCount} saved, ${failedCount} failed. Please try again.`
    );
  }
};


const filteredLeads = leads.filter((lead) => {
  const matchesClassification =
    activeFilter === "All" ||
    lead.classification === activeFilter;

    const matchesSaved =
    !showSavedOnly || isLeadSaved(lead);

  return matchesClassification && matchesSaved;
});

const sortedLeads = [...filteredLeads].sort((a, b) =>
  sortBy === "highest"
    ? b.score - a.score
    : a.score - b.score
);

const unsavedLeadCount = leads.filter(
  (lead) => !isLeadSaved(lead)
).length;
  return (
    <div className="mt-8">
      {/* Save Notification */}
{toastMessage && (
  <div
    role="status"
    aria-live="polite"
    className="fixed top-6 right-6 z-[100] flex items-center gap-3 rounded-xl border border-green-500/20 bg-[#111827] px-5 py-4 text-sm text-green-400 shadow-2xl"
  >
    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500/10">
      ✓
    </span>

    {toastMessage}
  </div>
)}
      <div className="mb-5">
        
        <h2 className="text-xl font-semibold text-white">
          Discovery Results
        </h2>
        <p className="mt-1 text-sm text-gray-400">
          Potential customers matching your search.
        </p>

        
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">

{/* Classification Filters - Left */}
<div className="flex flex-wrap gap-2">
  {[
    "Potential Customer",
    "Competitor",
    "Potential Partner",
    "Unqualified",
    "All",
  ].map((filter) => (
    <button
      key={filter}
      onClick={() => setActiveFilter(filter)}
      className={`rounded-lg px-4 py-2 text-xs font-medium transition ${
        activeFilter === filter
          ? "bg-blue-600 text-white"
          : "border border-white/10 bg-[#111827] text-gray-400 hover:bg-white/10"
      }`}
    >
      {filter} (
        {filter === "All"
          ? leads.length
          : leads.filter(
              (lead) => lead.classification === filter
            ).length}
      )
    </button>
  ))}
</div>

{/* Sorting and Saved Leads - Right */}
<div className="flex flex-wrap items-center gap-2 sm:ml-auto">

<button
  onClick={saveAllLeads}
  disabled={leads.length === 0 || unsavedLeadCount === 0}
  className="rounded-lg bg-green-600 px-4 py-2 text-xs font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
>
  {unsavedLeadCount === 0
    ? "All Saved"
    : `Save All (${unsavedLeadCount})`}
</button>

  <span className="text-xs text-gray-400">
    Sort by:
  </span>

  <select
    value={sortBy}
    onChange={(e) => setSortBy(e.target.value)}
    className="rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-white outline-none"
  >
    <option value="highest">Highest Score</option>
    <option value="lowest">Lowest Score</option>
  </select>

  <button
    onClick={() => setShowSavedOnly(!showSavedOnly)}
    className={`shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition ${
      showSavedOnly
        ? "bg-pink-500 text-white"
        : "border border-white/10 bg-[#111827] text-gray-400 hover:bg-white/10"
    }`}
  >
    <Heart size={14} className="mr-2 inline" />
    Saved Leads ({savedLeads.length})
  </button>

</div>

</div>

</div>

      {filteredLeads.length === 0 ? (
        <p className="rounded-xl border border-white/10 bg-[#111827] p-5 text-sm text-gray-400">
         No businesses found in this category.
Try another category or select All to view all discovered businesses.
        </p>
      ) : (
        <div className="space-y-4">
          {sortedLeads.map((lead) => (
           <div
           key={lead.id}
           className="rounded-2xl border border-white/10 bg-[#111827] p-5 md:p-6"
         >
           <div className="flex min-w-0 flex-col gap-4">
         
             {/* Lead Header */}
             <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
         
               <div className="min-w-0">
                 <h3 className="break-words font-semibold text-white">
                   {lead.name}
                 </h3>
         
                 <span
                   className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                     lead.classification === "Potential Customer"
                       ? "bg-green-500/10 text-green-400"
                       : lead.classification === "Competitor"
                       ? "bg-orange-500/10 text-orange-400"
                       : lead.classification === "Potential Partner"
                       ? "bg-blue-500/10 text-blue-400"
                       : "bg-gray-500/10 text-gray-400"
                   }`}
                 >
                   {lead.classification || "Unclassified"}
                 </span>
               </div>
         
               {/* Score and Save Button */}
               <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
         
                 <div className="flex items-center gap-2 text-sm">
                   <Target size={18} className="text-blue-400" />
                   <span className="text-gray-400">Lead Score:</span>
                   <span className="font-bold text-blue-400">
                     {lead.score}/100
                   </span>
                 </div>
         
                 <button
                   onClick={() => toggleSavedLead(lead)}
                   title={
                    isLeadSaved(lead)
                       ? "Remove from favourites"
                       : "Save to favourites"
                   }
                   className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition ${
                    isLeadSaved(lead)
                       ? "border-pink-500/30 bg-pink-500/10 text-pink-400"
                       : "border-white/10 bg-white/5 text-gray-400 hover:text-pink-400"
                   }`}
                 >
                   <Heart
                     size={18}
                     fill={
                      isLeadSaved(lead)
                         ? "currentColor"
                         : "none"
                     }
                   />
                 </button>
         
               </div>
             </div>
         
             {/* Website */}
             <p className="break-all text-sm text-blue-400">
               {lead.website || "Website not provided"}
             </p>
         
             {/* AI Reason */}
             {lead.reason && (
               <p className="break-words text-sm leading-6 text-gray-400">
                 <span className="font-medium text-white">AI Reason: </span>
                 {lead.reason}
               </p>
             )}
         
             {/* Contact Details */}
             <div className="flex flex-wrap gap-x-6 gap-y-3">
         
               {lead.phone && (
                 <p className="flex items-center gap-2 break-all text-sm text-gray-300">
                   <Phone size={14} className="shrink-0" />
                   {lead.phone}
                 </p>
               )}
         
               {lead.email && (
                 <p className="flex items-center gap-2 break-all text-sm text-gray-300">
                   <Mail size={14} className="shrink-0" />
                   {lead.email}
                 </p>
               )}
         
             </div>
         
             {/* Website Technology */}
             <div className="w-full rounded-xl border border-white/10 bg-[#030712] p-4">
         
               <div className="flex flex-wrap items-center justify-between gap-2">
                 <h4 className="text-sm font-semibold text-white">
                   Website Technology
                 </h4>
         
                 <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                   {lead.technology || "Not scanned"}
                 </span>
               </div>
         
               <div className="mt-2 text-xs text-gray-400">
                 Confidence: {lead.technologyConfidence || "N/A"}
               </div>
         
               {lead.technologyEvidence &&
                 lead.technologyEvidence.length > 0 && (
                   <ul className="mt-2 space-y-1">
                     {lead.technologyEvidence.map((item, index) => (
                       <li
                         key={index}
                         className="break-words text-xs text-gray-400"
                       >
                         • {item}
                       </li>
                     ))}
                   </ul>
                 )}
         
             </div>
         
             {/* Industry and Location */}
             <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/5 pt-3 text-xs text-gray-400">
         
               <span className="flex min-w-0 items-start gap-2 break-words">
                 <Globe size={14} className="shrink-0" />
                 {lead.industry}
               </span>
         
               <span className="flex min-w-0 items-start gap-2 break-words">
                 <MapPin size={14} className="shrink-0" />
                 {lead.location}
               </span>
         
             </div>
         
           </div>
         </div>
          ))}
        </div>
      )}
    </div>
  );
}
