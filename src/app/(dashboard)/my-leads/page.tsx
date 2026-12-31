"use client";

import { useEffect, useRef, useState } from "react";

import {
  Bookmark,
  Users,
  Trash2,
  Download,
  Upload,
  ChevronDown,
} from "lucide-react";



import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import type { Lead } from "@/components/discovery/DiscoveryResults";

type SavedLead = Lead & {
  inCrm?: boolean;
  crmLeadId?: number | null;
  crmStatus?: string | null;
};

export default function MyLeadsPage() {
  const [menuOpen, setMenuOpen] = useState(false);


  const [savedLeads, setSavedLeads] = useState<SavedLead[]>([]);
const [leadsLoaded, setLeadsLoaded] = useState(false);
const [selectedLeadKeys, setSelectedLeadKeys] = useState<string[]>([]);

const [isAddingSelectedToCRM, setIsAddingSelectedToCRM] =
  useState(false);

const [crmTransferSummary, setCrmTransferSummary] = useState<{
  added: number;
  skipped: number;
  failed: number;
} | null>(null);
const [showPageSizeMenu, setShowPageSizeMenu] = useState(false);
const pageSizeMenuRef = useRef<HTMLDivElement>(null);

type DeleteConfirmation =
  | { type: "single"; lead: Lead }
  | { type: "selected" };

const [deleteConfirmation, setDeleteConfirmation] =
  useState<DeleteConfirmation | null>(null);
const [search, setSearch] = useState("");

const [importSummary, setImportSummary] = useState<{
  imported: number;
  duplicates: number;
  failed: number;
} | null>(null);

const [activeFilter, setActiveFilter] = useState("All");
const [currentPage, setCurrentPage] = useState(1);

const [pageSize, setPageSize] = useState(20);
// Reset pagination when search or filter changes
useEffect(() => {
  setCurrentPage(1);
}, [search, activeFilter]);


const filteredLeads = savedLeads.filter((lead) => {
  const matchesSearch =
    `${lead.name} ${lead.email} ${lead.phone} ${lead.industry}`
      .toLowerCase()
      .includes(search.toLowerCase());

  const matchesClassification =
    activeFilter === "All" ||
    lead.classification === activeFilter;

  return matchesSearch && matchesClassification;
});


const totalPages = Math.ceil(filteredLeads.length / pageSize);

const paginatedLeads = filteredLeads.slice(
  (currentPage - 1) * pageSize,
  currentPage * pageSize
);
const leadStats = {
    total: savedLeads.length,
  
    potentialCustomers: savedLeads.filter(
      (lead) => lead.classification === "Potential Customer"
    ).length,
  
    competitors: savedLeads.filter(
      (lead) => lead.classification === "Competitor"
    ).length,
  
    partners: savedLeads.filter(
      (lead) => lead.classification === "Potential Partner"
    ).length,
  };

  const getSavedLeadKey = (lead: Lead) => {
    const website = lead.website
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, "")
      .replace(/^www\./, "")
      .replace(/\/+$/, "");
  
    return website ||
      `${lead.name.trim().toLowerCase()}|${lead.location.trim().toLowerCase()}`;
  };

  // Select or deselect one lead
const toggleLeadSelection = (lead: Lead) => {
    const key = getSavedLeadKey(lead);
  
    setSelectedLeadKeys((previous) =>
      previous.includes(key)
        ? previous.filter((item) => item !== key)
        : [...previous, key]
    );
  };
  
  // Select or deselect all filtered leads
  const toggleSelectAll = () => {
    const filteredKeys = filteredLeads.map(getSavedLeadKey);
  
    const allSelected =
      filteredKeys.length > 0 &&
      filteredKeys.every((key) =>
        selectedLeadKeys.includes(key)
      );
  
    if (allSelected) {
      setSelectedLeadKeys((previous) =>
        previous.filter((key) => !filteredKeys.includes(key))
      );
    } else {
      setSelectedLeadKeys((previous) =>
        Array.from(new Set([...previous, ...filteredKeys]))
      );
    }
  };

  // Parse CSV data safely
const parseCSV = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  const csv = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];

    if (inQuotes) {
      if (char === '"') {
        if (csv[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
    } else {
      if (char === '"' && field.length === 0) {
        inQuotes = true;
      } else if (char === ",") {
        row.push(field);
        field = "";
      } else if (char === "\n") {
        row.push(field);

        if (row.some((value) => value.trim() !== "")) {
          rows.push(row);
        }

        row = [];
        field = "";
      } else if (char === "\r") {
        if (csv[i + 1] !== "\n") {
          row.push(field);

          if (row.some((value) => value.trim() !== "")) {
            rows.push(row);
          }

          row = [];
          field = "";
        }
      } else {
        field += char;
      }
    }
  }

  row.push(field);

  if (row.some((value) => value.trim() !== "")) {
    rows.push(row);
  }

  return rows;
};
const importCSVFile = async (file: File) => {
  try {
    const text = await file.text();
    const rows = parseCSV(text);

    if (rows.length < 2) {
      setImportSummary({
        imported: 0,
        duplicates: 0,
        failed: 1,
      });
      return;
    }

    const normalizeHeader = (value: string) =>
      value.toLowerCase().replace(/[^a-z0-9]/g, "");

    const headers = rows[0].map(normalizeHeader);

    const getValue = (
      row: string[],
      ...names: string[]
    ) => {
      const index = names
        .map(normalizeHeader)
        .map((name) => headers.indexOf(name))
        .find((index) => index !== -1);

      return index === undefined
        ? ""
        : (row[index] || "").trim();
    };

    const existingKeys = new Set(
      savedLeads.map(getSavedLeadKey)
    );

    let nextId = Math.max(
      Date.now(),
      ...savedLeads.map((lead) => lead.id + 1)
    );

    const importedLeads: SavedLead[] = [];
let duplicates = 0;
let failed = 0;

    for (const row of rows.slice(1)) {
      const name = getValue(
        row,
        "Business Name",
        "Name",
        "Company"
      );

      if (!name) {
        failed++;
        continue;
      }

      const scoreValue = getValue(
        row,
        "Lead Score",
        "Score"
      );

      const parsedScore = Number(scoreValue);

      const rawClassification = getValue(
        row,
        "Classification"
      );

      const validClassifications = [
        "Potential Customer",
        "Competitor",
        "Potential Partner",
        "Unqualified",
        "Unclassified",
      ];

      const classification: Lead["classification"] =
        validClassifications.includes(rawClassification)
          ? (rawClassification as Lead["classification"])
          : "Unclassified";

      const lead: Lead = {
        id: nextId++,
        name,
        website: getValue(row, "Website", "Website URL"),
        email: getValue(row, "Email"),
        phone: getValue(row, "Phone", "Telephone"),
        industry: getValue(row, "Industry"),
        location: getValue(row, "Location", "Address"),
        score:
          scoreValue && Number.isFinite(parsedScore)
            ? Math.min(100, Math.max(0, parsedScore))
            : 0,
        classification,
        qualification: getValue(row, "Qualification"),
        technology: getValue(row, "Technology"),
        reason: getValue(row, "AI Reason", "Reason"),
        opportunities: getValue(
          row,
          "Opportunities"
        )
          .split(";")
          .map((item) => item.trim())
          .filter(Boolean),
      };

      const key = getSavedLeadKey(lead);
      if (existingKeys.has(key)) {
        duplicates++;
        continue;
      }
      
      try {
        const response = await fetch("/api/my-leads", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ lead }),
        });
      
        if (response.status === 409) {
          duplicates++;
          existingKeys.add(key);
          continue;
        }
      
        if (!response.ok) {
          failed++;
          continue;
        }
      
        const data = await response.json();
      
        if (!data.lead) {
          failed++;
          continue;
        }
      
        importedLeads.push(data.lead);
        existingKeys.add(key);
      
      } catch (error) {
        console.error("Lead import error:", error);
        failed++;
      }
    }

    if (importedLeads.length > 0) {
      setSavedLeads((previous) => [
        ...previous,
        ...importedLeads,
      ]);
    }
    
    setSelectedLeadKeys([]);
    
    setImportSummary({
      imported: importedLeads.length,
      duplicates,
      failed,
    });

  } catch (error) {
    console.error("CSV import failed:", error);

    setImportSummary({
      imported: 0,
      duplicates: 0,
      failed: 1,
    });
  }
};

  const exportLeadsToCSV = () => {
    const leadsToExport =
      selectedLeadKeys.length > 0
        ? savedLeads.filter((lead) =>
            selectedLeadKeys.includes(getSavedLeadKey(lead))
          )
        : savedLeads;
  
    if (leadsToExport.length === 0) {
      return;
    }
  
    const headers = [
      "Business Name",
      "Website",
      "Email",
      "Phone",
      "Industry",
      "Location",
      "Lead Score",
      "Classification",
      "Qualification",
      "Technology",
      "AI Reason",
      "Opportunities",
    ];
  
    const rows = leadsToExport.map((lead) => [
      lead.name,
      lead.website,
      lead.email,
      lead.phone,
      lead.industry,
      lead.location,
      lead.score,
      lead.classification,
      lead.qualification,
      lead.technology || "",
      lead.reason,
      (lead.opportunities || []).join("; "),
    ]);
  
    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");
  
    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
  
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
  
    link.href = url;
    link.download = "leadflow-my-leads.csv";
    link.click();
  
    URL.revokeObjectURL(url);
  
    setSelectedLeadKeys([]);
  };
  

  const deleteSelectedLeads = () => {
    if (selectedLeadKeys.length === 0) return;
  
    setDeleteConfirmation({ type: "selected" });
  };


  const allFilteredSelected =
    filteredLeads.length > 0 &&
    filteredLeads.every((lead) =>
      selectedLeadKeys.includes(getSavedLeadKey(lead))
    );




// Save updated leads to localStorage

useEffect(() => {
  const loadSavedLeads = async () => {
    try {
      const response = await fetch("/api/my-leads");

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to load saved leads.");
      }

      const data = await response.json();

      setSavedLeads(data.leads || []);
    } catch (error) {
      console.error("My Leads loading error:", error);
    } finally {
      setLeadsLoaded(true);
    }
  };

  loadSavedLeads();
}, []);

  const removeSavedLead = (lead: Lead) => {
    setDeleteConfirmation({
      type: "single",
      lead,
    });
  };

  const handleAddToCRM = async (lead: SavedLead) => {
    try {
      const response = await fetch("/api/crm/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          savedLeadId: lead.id,
        }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || "Failed to add lead to CRM.");
      }
  
      setSavedLeads((previous) =>
        previous.map((item) =>
          item.id === lead.id
            ? {
                ...item,
                inCrm: true,
                crmLeadId: data.lead.id,
                crmStatus: data.lead.status,
              }
            : item
        )
      );
    } catch (error) {
      console.error("Add to CRM error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Failed to add lead to CRM."
      );
    }
  };

  const handleBulkAddToCRM = async () => {
    const selectedLeads = savedLeads.filter((lead) =>
      selectedLeadKeys.includes(getSavedLeadKey(lead))
    );
  
    if (selectedLeads.length === 0) return;
  
    setIsAddingSelectedToCRM(true);
    setCrmTransferSummary(null);
  
    let added = 0;
    let skipped = 0;
    let failed = 0;
  
    try {
      for (const lead of selectedLeads) {
        if (lead.inCrm) {
          skipped++;
          continue;
        }
  
        try {
          const response = await fetch("/api/crm/leads", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              savedLeadId: lead.id,
            }),
          });
  
          const data = await response.json();
  
          if (response.status === 409) {
            skipped++;
            continue;
          }
  
          if (!response.ok || !data.lead) {
            failed++;
            continue;
          }
  
          added++;
  
          setSavedLeads((previous) =>
            previous.map((item) =>
              item.id === lead.id
                ? {
                    ...item,
                    inCrm: true,
                    crmLeadId: data.lead.id,
                    crmStatus: data.lead.status,
                  }
                : item
            )
          );
        } catch (error) {
          console.error("Bulk CRM transfer error:", error);
          failed++;
        }
      }
  
      setCrmTransferSummary({
        added,
        skipped,
        failed,
      });
  
      setSelectedLeadKeys([]);
    } finally {
      setIsAddingSelectedToCRM(false);
    }
  };
  

  const confirmDelete = async () => {
    if (!deleteConfirmation) return;
  
    try {
      let leadsToDelete: Lead[] = [];
  
      if (deleteConfirmation.type === "single") {
        leadsToDelete = [deleteConfirmation.lead];
      } else {
        leadsToDelete = savedLeads.filter((lead) =>
          selectedLeadKeys.includes(getSavedLeadKey(lead))
        );
      }
  
      const ids = leadsToDelete.map((lead) => lead.id);
  
      if (ids.length === 0) {
        setDeleteConfirmation(null);
        return;
      }
  
      const response = await fetch("/api/my-leads", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids }),
      });
  
      const data = await response.json();
  
      if (!response.ok) {
        throw new Error(data.error || "Failed to delete saved leads.");
      }
  
      const deletedIds = new Set(ids);
  
      setSavedLeads((previous) =>
        previous.filter((lead) => !deletedIds.has(lead.id))
      );
  
      setSelectedLeadKeys([]);
      setDeleteConfirmation(null);
  
    } catch (error) {
      console.error("My Leads deletion error:", error);
    }
  };
  
  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      {/* Delete Confirmation Modal */}
{deleteConfirmation && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">

    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
    >
      {/* Modal Icon */}
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
        <Trash2 size={24} className="text-red-400" />
      </div>

      {/* Heading */}
      <h2
        id="delete-modal-title"
        className="text-xl font-semibold text-white"
      >
        Confirm Deletion
      </h2>

      {/* Description */}
      <p className="mt-3 text-sm leading-6 text-gray-400">
        {deleteConfirmation.type === "single"
          ? `Are you sure you want to remove "${deleteConfirmation.lead.name}" from My Leads?`
          : `Are you sure you want to delete ${selectedLeadKeys.length} selected leads from My Leads?`}
      </p>

      <p className="mt-2 text-xs text-red-400">
        This action cannot be undone.
      </p>

      {/* Actions */}
      <div className="mt-7 flex justify-end gap-3">

        <button
          onClick={() => setDeleteConfirmation(null)}
          className="rounded-lg border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/10"
        >
          Cancel
        </button>

        <button
          onClick={confirmDelete}
          className="flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
        >
          <Trash2 size={15} />
          Delete
        </button>

      </div>
    </div>
  </div>
)}
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <section className="min-w-0 flex-1">
          <Header onMenuClick={() => setMenuOpen(true)} />

          <div className="w-full space-y-8 p-5 md:p-8 xl:px-10">

            {/* Page Heading */}
            <div>
              <div className="mb-2 flex items-center gap-2 text-blue-400">
                <Bookmark size={18} />
                <span className="text-sm font-medium">
                  Lead Management
                </span>
              </div>

              <h1 className="text-3xl font-bold">
                My Leads
              </h1>

              <p className="mt-2 text-sm text-gray-400">
                View, organize and manage your saved business leads.
              </p>
            </div>
            

            {/* Lead Statistics */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

{[
  {
    title: "Total Saved Leads",
    value: leadStats.total,
    color: "text-blue-400",
  },
  {
    title: "Potential Customers",
    value: leadStats.potentialCustomers,
    color: "text-green-400",
  },
  {
    title: "Competitors",
    value: leadStats.competitors,
    color: "text-orange-400",
  },
  {
    title: "Potential Partners",
    value: leadStats.partners,
    color: "text-purple-400",
  },
].map((stat) => (
  <div
    key={stat.title}
    className="rounded-xl border border-white/10 bg-[#111827] p-5"
  >
    <p className="text-sm text-gray-400">
      {stat.title}
    </p>

    <h3 className={`mt-3 text-3xl font-bold ${stat.color}`}>
      {stat.value}
    </h3>
  </div>
))}

</div>

           {/* Saved Leads Content */}
{!leadsLoaded ? (
  <div className="py-16 text-center text-sm text-gray-400">
    Loading saved leads...
  </div>
) : savedLeads.length === 0 ? (
  
<div className="flex flex-col items-center justify-center py-16 text-center">

<div className="mb-4 rounded-2xl bg-blue-500/10 p-4">
  <Users size={32} className="text-blue-400" />
</div>

<h2 className="text-lg font-semibold">
  No Saved Leads Yet
</h2>

<p className="mt-2 max-w-md text-sm text-gray-400">
  Your saved leads will appear here.
  Visit Discovery and save businesses you want to work with,
  or import your existing leads using a CSV file.
</p>

{/* CSV Import */}
<input
  id="my-leads-csv-import"
  type="file"
  accept=".csv,text/csv"
  className="hidden"
  onChange={(e) => {
    const file = e.target.files?.[0];

    if (file) {
      void importCSVFile(file);
    }

    e.currentTarget.value = "";
  }}
/>

<label
  htmlFor="my-leads-csv-import"
  className="mt-5 flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
>
  <Upload size={16} />
  Import CSV
</label>

</div>

) : (
  <div>
    <div className="mb-5 flex items-center justify-between">
      <h2 className="text-lg font-semibold">
        Saved Businesses
      </h2>

      <div className="flex flex-wrap items-center gap-2">

  <span className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-400">
    {savedLeads.length} Leads
  </span>

  {/* CSV Import */}
<input
  id="my-leads-csv-import"
  type="file"
  accept=".csv,text/csv"
  className="hidden"
  onChange={(e) => {
    const file = e.target.files?.[0];

    if (file) {
      void importCSVFile(file);
    }

    e.currentTarget.value = "";
  }}
/>

      </div>
    </div>

<div className="mb-5 flex flex-wrap items-center justify-between gap-3">

  {/* Rows Per Page + Import + Export */}
  <div className="flex flex-wrap items-center gap-3">

    {/* Premium Rows Per Page Dropdown */}
    <div className="flex items-center gap-3">
      <span className="whitespace-nowrap text-sm text-gray-400">
        Show:
      </span>

      <div ref={pageSizeMenuRef} className="relative">
        <button
          type="button"
          onClick={() => setShowPageSizeMenu((prev) => !prev)}
          aria-expanded={showPageSizeMenu}
          className={`flex min-w-[100px] items-center justify-between gap-4 rounded-xl border bg-[#111827] px-4 py-2.5 text-sm font-medium text-white transition-all ${
            showPageSizeMenu
              ? "border-blue-500 shadow-lg shadow-blue-500/10"
              : "border-white/10 hover:border-white/20"
          }`}
        >
          <span>{pageSize} Leads</span>

          <ChevronDown
            size={16}
            className={`text-gray-400 transition-transform ${
              showPageSizeMenu ? "rotate-180" : ""
            }`}
          />
        </button>

        {showPageSizeMenu && (
          <div className="absolute right-0 top-full z-50 mt-2 w-36 overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-2xl shadow-black/40">
            {[10, 20, 50, 100].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  setPageSize(size);
                  setCurrentPage(1);
                  setShowPageSizeMenu(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition ${
                  pageSize === size
                    ? "bg-blue-600/15 text-blue-400"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span>{size} Leads</span>
                {pageSize === size && (
                  <span className="text-blue-400">✓</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>

    {/* CSV Import */}
    <label
      htmlFor="my-leads-csv-import"
      className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#111827] px-4 py-2 text-sm font-medium text-gray-300 transition hover:bg-white/10"
    >
      <Upload size={16} />
      Import CSV
    </label>

    {/* CSV Export */}
    <button
      onClick={exportLeadsToCSV}
      disabled={savedLeads.length === 0}
      className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
    >
      <Download size={16} />
      {selectedLeadKeys.length > 0
        ? `Export Selected (${selectedLeadKeys.length})`
        : "Export CSV"}
    </button>

  </div>
</div>

  

    {/* CSV Import Summary */}
{importSummary && (
  <div className="mb-5 rounded-xl border border-white/10 bg-[#111827] p-5">

    <div className="mb-4 flex items-center justify-between">
      <h3 className="font-semibold text-white">
        CSV Import Summary
      </h3>

      <button
        onClick={() => setImportSummary(null)}
        className="text-xs text-gray-400 transition hover:text-white"
      >
        Dismiss
      </button>
    </div>

    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

      <div className="rounded-lg bg-green-500/10 p-3">
        <p className="text-xs text-gray-400">Imported</p>
        <p className="mt-1 text-2xl font-bold text-green-400">
          {importSummary.imported}
        </p>
      </div>

      <div className="rounded-lg bg-yellow-500/10 p-3">
        <p className="text-xs text-gray-400">Duplicates</p>
        <p className="mt-1 text-2xl font-bold text-yellow-400">
          {importSummary.duplicates}
        </p>
      </div>

      <div className="rounded-lg bg-red-500/10 p-3">
        <p className="text-xs text-gray-400">Failed</p>
        <p className="mt-1 text-2xl font-bold text-red-400">
          {importSummary.failed}
        </p>
      </div>

    </div>
  </div>
)}

    {/* Search and Classification Filter */}
<div className="mb-5 flex flex-col gap-3 sm:flex-row">

<input
  type="text"
  placeholder="Search by business name, email, phone..."
  value={search}
  onChange={(e) => setSearch(e.target.value)}
  className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
/>

<select
  value={activeFilter}
  onChange={(e) => setActiveFilter(e.target.value)}
  className="rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
>
  <option value="All">All Classifications</option>
  <option value="Potential Customer">Potential Customer</option>
  <option value="Competitor">Competitor</option>
  <option value="Potential Partner">Potential Partner</option>
  <option value="Unqualified">Unqualified</option>
</select>

</div>
{/* Bulk Selection Toolbar */}
<div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#090d18] px-4 py-3">

  <label className="flex items-center gap-3 text-sm text-gray-300">
    <input
      type="checkbox"
      checked={allFilteredSelected}
      onChange={toggleSelectAll}
      className="h-4 w-4 cursor-pointer accent-blue-500"
    />

    Select All
  </label>

  <div className="flex flex-wrap items-center gap-2">
  <span>{selectedLeadKeys.length} selected</span>

  <button
    onClick={handleBulkAddToCRM}
    disabled={
      selectedLeadKeys.length === 0 || isAddingSelectedToCRM
    }
    className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
  >
    {isAddingSelectedToCRM ? "Adding to CRM..." : "Add Selected to CRM"}
  </button>

  <button
  onClick={deleteSelectedLeads}
  disabled={selectedLeadKeys.length === 0 || isAddingSelectedToCRM}
  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
    selectedLeadKeys.length > 0 && !isAddingSelectedToCRM
      ? "bg-red-600 text-white hover:bg-red-500"
      : "cursor-not-allowed bg-white/5 text-gray-500"
  }`}
>
  Delete Selected
</button>
</div>

</div>


{crmTransferSummary && (
  <div className="mb-4 rounded-xl border border-white/10 bg-[#111827] px-4 py-3">
    <p className="text-sm font-medium text-white">
      CRM Transfer Complete
    </p>

    <div className="mt-2 flex flex-wrap gap-4 text-sm">
      <span className="text-green-400">
        Added: {crmTransferSummary.added}
      </span>

      <span className="text-yellow-400">
        Skipped: {crmTransferSummary.skipped}
      </span>

      <span className="text-red-400">
        Failed: {crmTransferSummary.failed}
      </span>
    </div>
  </div>
)}
{filteredLeads.length === 0 ? (
  <div className="rounded-xl border border-white/10 bg-[#090d18] p-8 text-center">
    <h3 className="font-semibold text-white">
      No Matching Leads Found
    </h3>

    <p className="mt-2 text-sm text-gray-400">
      Try another search term or classification filter.
    </p>
  </div>
) : (
  <div className="space-y-4">
   {paginatedLeads.map((lead) => (
        <div
          key={`${lead.website}-${lead.name}`}
          className="rounded-xl border border-white/10 bg-[#090d18] p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
  <input
    type="checkbox"
    checked={selectedLeadKeys.includes(getSavedLeadKey(lead))}
    onChange={() => toggleLeadSelection(lead)}
    className="h-4 w-4 cursor-pointer accent-blue-500"
  />

  <h3 className="font-semibold text-white">
    {lead.name}
  </h3>

              <span className="mt-2 inline-flex rounded-full bg-green-500/10 px-3 py-1 text-xs text-green-400">
                {lead.classification}
              </span>
            </div>

            <div className="flex items-center gap-3">
  <div className="text-sm font-semibold text-blue-400">
    Score: {lead.score}/100
  </div>

  {lead.inCrm ? (
  <span className="rounded-lg border border-green-500/20 bg-green-500/10 px-3 py-2 text-xs font-medium text-green-400">
    Already in CRM
  </span>
) : (
  <button
    onClick={() => handleAddToCRM(lead)}
    className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700"
  >
    Add to CRM
  </button>
)}

  <button
    onClick={() => removeSavedLead(lead)}
    title="Remove from My Leads"
    className="rounded-lg border border-red-500/20 bg-red-500/10 p-2 text-red-400 transition hover:bg-red-500/20"
  >
    <Trash2 size={16} />
  </button>
</div>
          </div>

          <p className="mt-3 break-all text-sm text-blue-400">
            {lead.website || "Website not provided"}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 text-sm text-gray-400">
            {lead.email && <span>{lead.email}</span>}
            {lead.phone && <span>{lead.phone}</span>}
            <span>{lead.industry}</span>
          </div>

          <p className="mt-3 text-xs text-gray-500">
            {lead.location}
          </p>

          {lead.technology && (
            <div className="mt-4 border-t border-white/5 pt-3 text-xs text-gray-400">
              Website Technology: {lead.technology}
            </div>
          )}
        </div>
      ))}
    </div>
  
   
)}

{/* Pagination Controls */}
{totalPages > 1 && (
  <div className="mt-6 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#111827] p-4 sm:flex-row sm:items-center sm:justify-between">

    <p className="text-sm text-gray-400">
      Showing {(currentPage - 1) * pageSize + 1}–
      {Math.min(currentPage * pageSize, filteredLeads.length)}
      {" "}of {filteredLeads.length} leads
    </p>

    <div className="flex flex-wrap items-center gap-2">

      <button
        onClick={() => setCurrentPage((page) => page - 1)}
        disabled={currentPage === 1}
        className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Previous
      </button>

      {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
        <button
          key={page}
          onClick={() => setCurrentPage(page)}
          className={`h-9 min-w-9 rounded-lg px-3 text-sm transition ${
            currentPage === page
              ? "bg-blue-600 text-white"
              : "border border-white/10 text-gray-400 hover:bg-white/10"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => setCurrentPage((page) => page + 1)}
        disabled={currentPage === totalPages}
        className="rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Next
      </button>

    </div>
  </div>
)}
              </div>
            )}  {/* leadsLoaded ternary band */}

          </div> {/* w-full space-y-8 wrapper band */}
        </section>
      </div>
    </main>
  );
}