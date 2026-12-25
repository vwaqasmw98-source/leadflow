"use client";


import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import {
  Users,
  Plus,
  UserPlus,
  MessageSquare,
  Trophy,
  Search,
  Pencil,
  Filter,
  ArrowUpRight,
  MoreHorizontal,
  CalendarDays,
  Target,
  Clock,
  ChevronDown,
  MessageCircle,
  AlertCircle,
  Mail,
  Download,
  Check,
  Upload,
} from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

const sampleLeads: {
  id: number;
  name: string;
  email: string;
  phone: string;
  industry: string;
  country: string;
  score: number;
  status: string;
}[] = [
  // Yahan aapke sample leads ke objects honge
];

const statuses = [
  "All Leads",
  "New",
  "Contacted",
  "Interested",
  "Converted",
  "Rejected",
];

type LeadActivity = {
  id: string;
  leadId: number;
  type: "Status Changed" | "Note Updated" | "Follow-up Set";
  description: string;
  createdAt: string;
};

type CrmLead = {
  id: number;
  name: string;
  email: string;
  phone: string;
  industry: string;
  country: string;
  score: number;
  status: string;
  note?: string;
  notes?: {
    content: string;
  }[];
  followUpDate?: string | null;
  activities?: LeadActivity[];
  createdAt?: string;
  updatedAt?: string;
};

export default function CRMPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [crmLeads, setCrmLeads] = useState<CrmLead[]>([]);
  const [leadsLoaded, setLeadsLoaded] = useState(false);
  const [todayString, setTodayString] = useState("");
  const [originalLeadNote, setOriginalLeadNote] = useState("");
  const [editingActivityId, setEditingActivityId] = useState<string | null>(null);
  const [editingActivityNote, setEditingActivityNote] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [leadsPerPage, setLeadsPerPage] = useState(20);
  const [activeIndustry, setActiveIndustry] = useState("All Industries");
  const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);
  const [rowsDropdownOpen, setRowsDropdownOpen] = useState(false);
  const [activeCountry, setActiveCountry] = useState("All Countries");
const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);
const [editIndustryDropdownOpen, setEditIndustryDropdownOpen] = useState(false);
  

const formatActivityDate = (date: string) => {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};


const [newLeadForm, setNewLeadForm] = useState({
  name: "",
  email: "",
  phone: "",
  industry: "",
  country: "",
  score: 50,
  status: "New",
});

const [toast, setToast] = useState<{
  message: string;
  type: "success" | "error";
} | null>(null);

const showToast = (message: string, type: "success" | "error") => {
  setToast({ message, type });

  setTimeout(() => {
    setToast(null);
  }, 3500);
};

// Load CRM leads from Neon Database
useEffect(() => {
  const loadLeads = async () => {
    try {
      const response = await fetch("/api/crm/leads");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load leads.");
      }

      setCrmLeads(data.leads);

      setLeadActivities(
        data.leads.flatMap((lead: CrmLead) =>
          (lead.activities || []).map((activity) => ({
            ...activity,
            createdAt: new Date(activity.createdAt).toISOString(),
          }))
        )
      );

      setLeadNotes(
        Object.fromEntries(
          data.leads
            .filter(
              (lead: CrmLead) =>
                lead.notes?.[0]?.content?.trim() || lead.note?.trim()
            )
            .map((lead: CrmLead) => [
              lead.id,
              lead.notes?.[0]?.content ?? lead.note ?? "",
            ])
        )
      );


      setFollowUpDates(
        Object.fromEntries(
          data.leads
            .filter(
              (lead: CrmLead) =>
                lead.followUpDate
            )
            .map((lead: CrmLead) => [
              lead.id,
              lead.followUpDate,
            ])
        )
      );
    } catch (error) {
      console.error("Failed to load CRM leads:", error);
      showToast("Failed to load CRM leads.", "error");
    } finally {
      setLeadsLoaded(true);
    }
  };

  loadLeads();
}, []);


  const [activeStatus, setActiveStatus] = useState("All Leads");
  const [search, setSearch] = useState("");

  const [leadNotes, setLeadNotes] = useState<Record<number, string>>({});

  const [followUpDates, setFollowUpDates] = useState<
  Record<number, string>
  
>({});

// Load saved lead notes

const [displayDate, setDisplayDate] = useState("");
  
useEffect(() => {
  const today = new Date();

  const formattedDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  setTodayString(formattedDate);

  setDisplayDate(
    today.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })
  );
}, []);

const [leadActivities, setLeadActivities] = useState<LeadActivity[]>([]);





const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);
const [deleteConfirmation, setDeleteConfirmation] = useState<
  | { type: "single"; leadId: number }
  | { type: "selected" }
  | { type: "activity"; activityId: string }
  | null
>(null);
const [selectedLead, setSelectedLead] = useState<CrmLead | null>(null);

const [isEditingLead, setIsEditingLead] = useState(false);

const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);

const [openLeadStatusId, setOpenLeadStatusId] = useState<number | null>(null);

const [statusDropdownDirection, setStatusDropdownDirection] = useState<"up" | "down">("down");

const statusColors: Record<string, string> = {
  New: "bg-blue-500",
  Contacted: "bg-purple-500",
  Interested: "bg-amber-500",
  Converted: "bg-green-500",
  Rejected: "bg-red-500",
};

const [editLeadForm, setEditLeadForm] = useState({
  name: "",
  email: "",
  phone:'',
  industry: "",
  country: "",
  score: 0,
  status: "New",
});


const updateLeadStatus = async (id: number, newStatus: string) => {
  const currentLead = crmLeads.find(
    (lead) => lead.id === id
  );

  if (!currentLead || currentLead.status === newStatus) {
    return;
  }

  try {
    const response = await fetch("/api/crm/leads", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...currentLead,
        id,
        status: newStatus,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to update lead status.");
    }

    setCrmLeads((previous) =>
      previous.map((lead) =>
        lead.id === id ? data.lead : lead
      )
    );

    if (selectedLead?.id === id) {
      setSelectedLead(data.lead);
    }

    showToast("Lead status updated successfully!", "success");
  } catch (error) {
    console.error("Status update error:", error);

    showToast(
      error instanceof Error
        ? error.message
        : "Failed to update lead status.",
      "error"
    );
  }
};


const addLeadActivity = async (
  leadId: number,
  type: LeadActivity["type"],
  description: string
) => {
  try {
    const response = await fetch("/api/crm/activities", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        leadId,
        type,
        description,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to save activity.");
    }

    setLeadActivities((previous) => [
      {
        ...data.activity,
        createdAt: new Date(data.activity.createdAt).toISOString(),
      },
      ...previous,
    ]);
  } catch (error) {
    console.error("Activity save error:", error);

    showToast(
      error instanceof Error
        ? error.message
        : "Failed to save activity.",
      "error"
    );
  }
};

// Select or deselect a single lead
const toggleLeadSelection = (leadId: number) => {
  setSelectedLeadIds((previous) =>
    previous.includes(leadId)
      ? previous.filter((id) => id !== leadId)
      : [...previous, leadId]
  );
};


// Select or deselect all filtered leads
const toggleSelectAll = () => {
  const filteredIds = filteredLeads.map((lead) => lead.id);

  const allSelected =
    filteredIds.length > 0 &&
    filteredIds.every((id) => selectedLeadIds.includes(id));

  if (allSelected) {
    setSelectedLeadIds((previous) =>
      previous.filter((id) => !filteredIds.includes(id))
    );
  } else {
    setSelectedLeadIds((previous) =>
      Array.from(new Set([...previous, ...filteredIds]))
    );
  }
};

// Delete multiple selected leads
const deleteSelectedLeads = () => {
  if (selectedLeadIds.length === 0) return;

  setDeleteConfirmation({ type: "selected" });
};

const deleteLeadActivity = (activityId: string) => {
  setDeleteConfirmation({
    type: "activity",
    activityId,
  });
};


const deleteLead = (leadId: number) => {
  setDeleteConfirmation({
    type: "single",
    leadId,
  });
};


const confirmDelete = async () => {
  if (!deleteConfirmation) return;

  // Delete activity
  if (deleteConfirmation.type === "activity") {
    try {
      const response = await fetch(
        `/api/crm/activities?id=${encodeURIComponent(deleteConfirmation.activityId)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete activity.");
      }

      setLeadActivities((previous) =>
        previous.filter(
          (activity) =>
            activity.id !== deleteConfirmation.activityId
        )
      );

      setDeleteConfirmation(null);
      showToast("Activity deleted successfully.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete activity.",
        "error"
      );
    }

    return;
  }

  const idsToDelete =
    deleteConfirmation.type === "single"
      ? [deleteConfirmation.leadId]
      : [...selectedLeadIds];

  if (idsToDelete.length === 0) return;

  try {
    const response = await fetch("/api/crm/leads", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ids: idsToDelete }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to delete leads.");
    }

    const idsToDeleteSet = new Set(idsToDelete);

    setCrmLeads((previous) =>
      previous.filter((lead) => !idsToDeleteSet.has(lead.id))
    );

    setFollowUpDates((previous) => {
      const updated = { ...previous };
      idsToDelete.forEach((id) => delete updated[id]);
      return updated;
    });

    setLeadNotes((previous) => {
      const updated = { ...previous };
      idsToDelete.forEach((id) => delete updated[id]);
      return updated;
    });

    setLeadActivities((previous) =>
      previous.filter(
        (activity) => !idsToDeleteSet.has(activity.leadId)
      )
    );

    setSelectedLeadIds((previous) =>
      previous.filter((id) => !idsToDeleteSet.has(id))
    );

    if (selectedLead && idsToDeleteSet.has(selectedLead.id)) {
      setSelectedLead(null);
      setIsEditingLead(false);
      setShowUnsavedWarning(false);
    }

    setDeleteConfirmation(null);

    showToast(
      `${data.deletedCount} ${
        data.deletedCount === 1 ? "lead" : "leads"
      } deleted successfully.`,
      "success"
    );
  } catch (error) {
    console.error("Failed to delete CRM leads:", error);

    showToast(
      error instanceof Error ? error.message : "Failed to delete leads.",
      "error"
    );
  }
};


const hasUnsavedChanges = () => {
  return (
    editLeadForm.name !== (selectedLead?.name || "") ||
    editLeadForm.email !== (selectedLead?.email || "") ||
    editLeadForm.phone !== (selectedLead?.phone || "") ||
    editLeadForm.industry !== (selectedLead?.industry || "") ||
    editLeadForm.country !== (selectedLead?.country || "") ||
    editLeadForm.score !== (selectedLead?.score || 0) ||
    editLeadForm.status !== (selectedLead?.status || "New")
  );
};

const requestCloseSidebar = () => {
  if (isEditingLead && hasUnsavedChanges()) {
    setShowUnsavedWarning(true);
    return;
  }

  setIsEditingLead(false);
  setShowUnsavedWarning(false);
  setSelectedLead(null);
};

const saveLeadEdit = async () => {
  if (!selectedLead) return;

  if (
    !editLeadForm.name.trim() ||
    !editLeadForm.email.trim() ||
    !editLeadForm.industry.trim() ||
    !editLeadForm.country.trim()
  ) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(editLeadForm.email.trim())) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  const emailExists = crmLeads.some(
    (lead) =>
      lead.id !== selectedLead.id &&
      lead.email.toLowerCase() ===
        editLeadForm.email.trim().toLowerCase()
  );

  if (emailExists) {
    showToast("This email is already used by another lead.", "error");
    return;
  }

  try {
    const response = await fetch("/api/crm/leads", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: selectedLead.id,
        name: editLeadForm.name.trim(),
        email: editLeadForm.email.trim(),
        phone: editLeadForm.phone.trim(),
        industry: editLeadForm.industry.trim(),
        country: editLeadForm.country.trim(),
        score: editLeadForm.score,
        status: editLeadForm.status,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to update lead.");
    }

    const updatedLead = data.lead;

    setCrmLeads((previous) =>
      previous.map((lead) =>
        lead.id === updatedLead.id ? updatedLead : lead
      )
    );

    setSelectedLead(updatedLead);
    setIsEditingLead(false);

    showToast("Lead updated successfully!", "success");
  } catch (error) {
    console.error("Failed to update CRM lead:", error);

    showToast(
      error instanceof Error
        ? error.message
        : "Failed to update lead.",
      "error"
    );
  }
};





const addNewLead = async () => {
  if (
    !newLeadForm.name.trim() ||
    !newLeadForm.email.trim() ||
    !newLeadForm.industry.trim() ||
    !newLeadForm.country.trim()
  ) {
    showToast("Please fill in all required fields.", "error");
    return;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const emailExists = crmLeads.some(
    (lead) =>
      lead.email.toLowerCase() ===
      newLeadForm.email.trim().toLowerCase()
  );

  if (emailExists) {
    showToast("A lead with this email already exists.", "error");
    return;
  }

  if (!emailPattern.test(newLeadForm.email.trim())) {
    showToast("Please enter a valid email address.", "error");
    return;
  }

  try {
    const response = await fetch("/api/crm/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: newLeadForm.name.trim(),
        email: newLeadForm.email.trim(),
        phone: newLeadForm.phone.trim(),
        industry: newLeadForm.industry.trim(),
        country: newLeadForm.country.trim(),
        score: newLeadForm.score,
        status: newLeadForm.status,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to add lead.");
    }

    setCrmLeads((previous) => [data.lead, ...previous]);

    setNewLeadForm({
      name: "",
      email: "",
      phone: "",
      industry: "",
      country: "",
      score: 50,
      status: "New",
    });

    setIsAddingLead(false);
    showToast("Lead added successfully!", "success");
  } catch (error) {
    console.error("Failed to add CRM lead:", error);
    showToast(
      error instanceof Error ? error.message : "Failed to add lead.",
      "error"
    );
  }
};


const exportLeadsToCSV = () => {
  const leadsToExport =
    selectedLeadIds.length > 0
      ? crmLeads.filter((lead) =>
          selectedLeadIds.includes(lead.id)
        )
      : crmLeads;

  if (leadsToExport.length === 0) {
    showToast("No leads available to export.", "error");
    return;
  }

  const headers = [
    "Business Name",
    "Email",
    "Phone",
    "Industry",
    "Country",
    "Lead Score",
    "Status",
  ];

  const rows = leadsToExport.map((lead) => [
    lead.name,
    lead.email,
    lead.phone || "",
    lead.industry,
    lead.country,
    lead.score,
    lead.status,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row
        .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "leadflow-crm-leads.csv";
  link.click();

  URL.revokeObjectURL(url);

  showToast("Leads exported successfully!", "success");
};



const importLeadsFromCSV = (
  event: React.ChangeEvent<HTMLInputElement>
) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.name.toLowerCase().endsWith(".csv")) {
    showToast("Please select a CSV file.", "error");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = async (e) => {
    const text = e.target?.result;

    if (typeof text !== "string") {
      showToast("Unable to read CSV file.", "error");
      return;
    }

    const lines = text.trim().split(/\r?\n/);

    if (lines.length < 2) {
      showToast("CSV file has no lead records.", "error");
      return;
    }

    const parseRow = (line: string) => {
      const values: string[] = [];
      const regex = /("([^"]|"")*"|[^,]*)(,|$)/g;
      let match;

      while ((match = regex.exec(line)) !== null) {
        let value = match[1];

        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1).replace(/""/g, '"');
        }

        values.push(value.trim());

        if (!match[3]) break;
      }

      return values;
    };

    const headers = parseRow(lines[0].replace(/^\uFEFF/, ""))
      .map((header) => header.toLowerCase());

    const requiredHeaders = [
      "business name",
      "email",
      "industry",
      "country",
      "lead score",
      "status",
    ];

    const missingHeaders = requiredHeaders.filter(
      (header) => !headers.includes(header)
    );

    if (missingHeaders.length > 0) {
      showToast(
        `Missing CSV columns: ${missingHeaders.join(", ")}`,
        "error"
      );
      return;
    }

    const importedLeads = lines.slice(1)
      .filter((line) => line.trim())
      .map((line) => {
        const values = parseRow(line);

        const getValue = (header: string) => {
          const index = headers.indexOf(header);
          return index === -1 ? "" : values[index] || "";
        };

        const score = Number(getValue("lead score"));
        const status = getValue("status");

        return {
          id: Date.now() + Math.random(),
          name: getValue("business name"),
          email: getValue("email").toLowerCase(),
          phone: getValue("phone"),
          industry: getValue("industry"),
          country: getValue("country"),
          score: Number.isFinite(score) ? Math.min(100, Math.max(0, score)) : 50,
          status: statuses.includes(status) && status !== "All Leads"
            ? status
            : "New",
        };
      });

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const existingEmails = new Set(
      crmLeads.map((lead) => lead.email.toLowerCase())
    );

    const uniqueLeads: typeof crmLeads = [];
    let skipped = 0;

    for (const lead of importedLeads) {
      if (
        !lead.name ||
        !lead.industry ||
        !lead.country ||
        !emailPattern.test(lead.email) ||
        existingEmails.has(lead.email)
      ) {
        skipped++;
        continue;
      }

      existingEmails.add(lead.email);
      uniqueLeads.push(lead);
    }

    if (uniqueLeads.length === 0) {
      showToast("No new valid leads found in CSV.", "error");
      return;
    }

    const savedLeads: CrmLead[] = [];
    let failed = 0;
    
    for (const lead of uniqueLeads) {
      try {
        const response = await fetch("/api/crm/leads", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            industry: lead.industry,
            country: lead.country,
            score: lead.score,
            status: lead.status,
          }),
        });
    
        const data = await response.json();
    
        if (!response.ok) {
          throw new Error(data.error || "Failed to import lead.");
        }
    
        savedLeads.push(data.lead);
      } catch (error) {
        console.error(`Failed to import ${lead.email}:`, error);
        failed++;
      }
    }
    
    if (savedLeads.length > 0) {
      setCrmLeads((previous) => [...savedLeads, ...previous]);
    }
    
    if (failed === 0) {
      showToast(
        `${savedLeads.length} leads imported successfully. ${skipped} rows skipped.`,
        "success"
      );
    } else {
      showToast(
        `${savedLeads.length} imported, ${failed} failed, ${skipped} rows skipped.`,
        failed === uniqueLeads.length ? "error" : "success"
      );
    }
  };

  reader.onerror = () => {
    showToast("Failed to read CSV file.", "error");
  };

  reader.readAsText(file);
  event.target.value = "";
};

const filteredLeads = useMemo(() => {
  return crmLeads.filter((lead) => {
    const matchesStatus =
      activeStatus === "All Leads" ||
      lead.status === activeStatus;

    const matchesIndustry =
      activeIndustry === "All Industries" ||
      lead.industry === activeIndustry;

    const matchesCountry =
      activeCountry === "All Countries" ||
      lead.country === activeCountry;

    const matchesSearch =
      `${lead.name} ${lead.email} ${lead.industry} ${lead.country}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return (
      matchesStatus &&
      matchesIndustry &&
      matchesCountry &&
      matchesSearch
    );
  });
}, [crmLeads, activeStatus, activeIndustry, activeCountry, search]);

// Search ya filter badalne par page 1 par wapas jao
useEffect(() => {
  setCurrentPage(1);
}, [activeStatus, search]);

const pageSize =
  leadsPerPage === 0 ? filteredLeads.length || 1 : leadsPerPage;

const totalPages = Math.max(
  1,
  Math.ceil(filteredLeads.length / pageSize)
);

const startIndex = (currentPage - 1) * pageSize;

const paginatedLeads = filteredLeads.slice(
  startIndex,
  startIndex + pageSize
);

const startLeadNumber =
  filteredLeads.length === 0 ? 0 : startIndex + 1;

const endLeadNumber = Math.min(
  startIndex + pageSize,
  filteredLeads.length
);

useEffect(() => {
  if (!selectedLead) return;

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      requestCloseSidebar();

    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [selectedLead, requestCloseSidebar]);


const upcomingFollowUps = useMemo(() => {
  console.log("Saved Follow-up Dates:", followUpDates);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);

  console.log(
    "Follow-up Debug:",
    JSON.stringify(
      crmLeads.map((lead) => ({
        id: lead.id,
        name: lead.name,
        status: lead.status,
        savedDate: followUpDates[lead.id],
        isExcluded:
          lead.status === "Converted" ||
          lead.status === "Rejected",
        isWithinNextWeek: followUpDates[lead.id]
          ? new Date(`${followUpDates[lead.id]}T00:00:00`) <= nextWeek
          : false,
      })),
      null,
      2
    )
  );

  
  
  

  return crmLeads
    .filter((lead) => {
      const date = followUpDates[lead.id];

      if (!date) return false;

      if (lead.status === "Converted" || lead.status === "Rejected") {
        return false;
      }

      const followUpDate = new Date(`${date}T00:00:00`);

      return (
        !isNaN(followUpDate.getTime()) &&
        followUpDate <= nextWeek
      );
    })
    .sort((a, b) => {
      const dateA = new Date(`${followUpDates[a.id]}T00:00:00`);
      const dateB = new Date(`${followUpDates[b.id]}T00:00:00`);

      return dateA.getTime() - dateB.getTime();
    });
  }, [crmLeads, followUpDates]);

  console.log(
    "Final Upcoming Leads:",
    upcomingFollowUps.map((lead) => ({
      id: lead.id,
      name: lead.name,
      status: lead.status,
      date: followUpDates[lead.id],
    }))
  );


  

  const leadCounts = useMemo(() => {
    if (!leadsLoaded) {
      return {
        total: 0,
        new: 0,
        contacted: 0,
        interested: 0,
        converted: 0,
        rejected: 0,
      };
    }
  
    return {
      total: crmLeads.length,
      new: crmLeads.filter((lead) => lead.status === "New").length,
      contacted: crmLeads.filter((lead) => lead.status === "Contacted").length,
      interested: crmLeads.filter((lead) => lead.status === "Interested").length,
      converted: crmLeads.filter((lead) => lead.status === "Converted").length,
      rejected: crmLeads.filter((lead) => lead.status === "Rejected").length,
    };
  }, [crmLeads, leadsLoaded]);
  

const conversionRate =
  leadCounts.total > 0
    ? ((leadCounts.converted / leadCounts.total) * 100).toFixed(1)
    : "0";

    const averageLeadScore =
  crmLeads.length > 0
    ? (
        crmLeads.reduce((total, lead) => total + lead.score, 0) /
        crmLeads.length
      ).toFixed(1)
    : "0";

const leadDistribution = [
  { label: "New", count: leadCounts.new, color: "bg-blue-500" },
  { label: "Contacted", count: leadCounts.contacted, color: "bg-orange-500" },
  { label: "Interested", count: leadCounts.interested, color: "bg-purple-500" },
  { label: "Converted", count: leadCounts.converted, color: "bg-green-500" },
  { label: "Rejected", count: leadCounts.rejected, color: "bg-red-500" },
];

const leadQuality = useMemo(() => {
  return {
    high: crmLeads.filter((lead) => lead.score >= 80).length,
    medium: crmLeads.filter(
      (lead) => lead.score >= 50 && lead.score < 80
    ).length,
    low: crmLeads.filter((lead) => lead.score < 50).length,
  };
}, [crmLeads]);

const priorityLeads = useMemo(() => {


  return crmLeads
    .filter(
      (lead) =>
        lead.status !== "Converted" &&
        lead.status !== "Rejected"
    )
    .map((lead) => {
      const followUpDate = followUpDates[lead.id];

      const isFollowUpDue =
        Boolean(followUpDate) && followUpDate <= todayString;

      let priority = "Low";
      let recommendation = "Nurture this lead";

      if (isFollowUpDue) {
        priority = "Urgent";
        recommendation = "Follow up with this lead";
      } else if (
        lead.status === "Interested" ||
        lead.score >= 80
      ) {
        priority = "High";
        recommendation = "Contact this lead or send a proposal";
      } else if (lead.status === "Contacted") {
        priority = "Medium";
        recommendation = "Follow up and build engagement";
      } else if (lead.status === "New") {
        priority = "Medium";
        recommendation = "Contact this new lead";
      }

      return {
        ...lead,
        priority,
        recommendation,
      };
    })
    .sort((a, b) => {
      const priorityOrder: Record<string, number> = {
        Urgent: 0,
        High: 1,
        Medium: 2,
        Low: 3,
      };

      return (
        priorityOrder[a.priority] - priorityOrder[b.priority] ||
        b.score - a.score
      );
    });
}, [crmLeads, followUpDates]);

const stats = [
  {
    title: "Total Leads",
    value: leadCounts.total,
    icon: Users,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "New Leads",
    value: leadCounts.new,
    icon: UserPlus,
    color: "text-purple-400",
    bg: "bg-purple-500/10",
  },
  {
    title: "Contacted",
    value: leadCounts.contacted,
    icon: MessageSquare,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    title: "Converted",
    value: leadCounts.converted,
    icon: Trophy,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    title: "Conversion Rate",
    value: `${conversionRate}%`,
    icon: Target,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
];


  const statusStyle: Record<string, string> = {
    New: "bg-blue-500/10 text-blue-400",
    Contacted: "bg-orange-500/10 text-orange-400",
    Interested: "bg-purple-500/10 text-purple-400",
    Converted: "bg-green-500/10 text-green-400",
    Rejected: "bg-red-500/10 text-red-400",
  };


  return (
    <>
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[9999] flex items-center gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl animate-in slide-in-from-right-5 duration-300 ${
            toast.type === "success"
              ? "border-green-500/20 bg-[#111827] text-green-400"
              : "border-red-500/20 bg-[#111827] text-red-400"
          }`}
        >
          <AlertCircle size={20} />
  
          <div>
            <p className="text-sm font-semibold">
              {toast.type === "success" ? "Success" : "Something went wrong"}
            </p>
  
            <p className="mt-0.5 text-xs text-gray-400">
              {toast.message}
            </p>
          </div>
        </div>
      )}
  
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
      {/* Delete Icon */}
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
    ? `Are you sure you want to delete "${
        crmLeads.find(
          (lead) => lead.id === deleteConfirmation.leadId
        )?.name || "this lead"
      }" from CRM?`
    : deleteConfirmation.type === "activity"
    ? "Are you sure you want to delete this activity from the timeline?"
    : `Are you sure you want to delete ${selectedLeadIds.length} selected leads from CRM?`}
</p>

      <p className="mt-2 text-xs text-red-400">
        This action cannot be undone.
      </p>

      {/* Buttons */}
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
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-blue-400">
                  <Target size={18} />
                  <span className="text-sm font-medium">
                    Customer Relationship Management
                  </span>
                </div>

                <h1 className="text-3xl font-bold">
                  Lead Management
                </h1>

                <p className="mt-2 text-sm text-gray-400">
                  Manage your prospects and track your sales pipeline.
                </p>
              </div>

             

              <div className="flex flex-wrap items-center gap-3">



{/* Add Lead Button */}
<button
  onClick={() => setIsAddingLead(true)}
  className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
>
  <Plus size={18} />
  Add Lead
</button>

{/* Current Date */}
<div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-4 py-2.5 text-sm text-gray-300">
  <CalendarDays size={16} />
  {displayDate || "Loading..."}
</div>

</div>


            </div>





            {isAddingLead && (
  <div className="rounded-2xl border border-white/10 bg-[#111827] p-6">

    {/* Header */}
    <div className="mb-6 flex items-center justify-between">
      <h2 className="text-xl font-semibold">Add New Lead</h2>

      <button
        type="button"
        onClick={() => {
          setIsAddingLead(false);
          setStatusDropdownOpen(false);
        }}
        className="text-gray-400 hover:text-white"
      >
        ✕
      </button>
    </div>

    {/* Lead Information */}
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

      <input
        type="text"
        placeholder="Business Name"
        value={newLeadForm.name}
        onChange={(e) =>
          setNewLeadForm({ ...newLeadForm, name: e.target.value })
        }
        className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      />

      <input
        type="email"
        placeholder="Email Address"
        value={newLeadForm.email}
        onChange={(e) =>
          setNewLeadForm({ ...newLeadForm, email: e.target.value })
        }
        className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      />

      <input
        type="tel"
        placeholder="Phone Number (Optional)"
        value={newLeadForm.phone}
        onChange={(e) =>
          setNewLeadForm({ ...newLeadForm, phone: e.target.value })
        }
        className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      />

      {/* Custom Lead Status Dropdown */}
      <div className="relative">
        <button
          type="button"
          onClick={() =>
            setStatusDropdownOpen((previous) => !previous)
          }
          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none transition hover:border-blue-500/50 focus:border-blue-500"
        >
          <span className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                statusColors[newLeadForm.status]
              }`}
            />
            {newLeadForm.status}
          </span>

          <svg
            className={`h-4 w-4 text-gray-400 transition-transform ${
              statusDropdownOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m6 9 6 6 6-6"
            />
          </svg>
        </button>

        {statusDropdownOpen && (
          <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1 shadow-2xl">
            {statuses
              .filter((status) => status !== "All Leads")
              .map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setNewLeadForm({
                      ...newLeadForm,
                      status,
                    });
                    setStatusDropdownOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition hover:bg-white/5 ${
                    newLeadForm.status === status
                      ? "bg-blue-500/10 text-white"
                      : "text-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        statusColors[status]
                      }`}
                    />
                    {status}
                  </span>

                  {newLeadForm.status === status && (
                    <span className="text-blue-400">✓</span>
                  )}
                </button>
              ))}
          </div>
        )}
      </div>

      <input
        type="text"
        placeholder="Industry"
        value={newLeadForm.industry}
        onChange={(e) =>
          setNewLeadForm({ ...newLeadForm, industry: e.target.value })
        }
        className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      />

      <input
        type="text"
        placeholder="Country"
        value={newLeadForm.country}
        onChange={(e) =>
          setNewLeadForm({ ...newLeadForm, country: e.target.value })
        }
        className="w-full rounded-lg border border-white/10 bg-[#090d18] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
      />

    </div>

    {/* Lead Score */}
    <div className="mt-6">
      <label className="mb-3 block text-sm text-gray-400">
        Lead Score: {newLeadForm.score}
      </label>

      <input
        type="range"
        min="0"
        max="100"
        value={newLeadForm.score}
        onChange={(e) =>
          setNewLeadForm({
            ...newLeadForm,
            score: Number(e.target.value),
          })
        }
        className="w-full accent-blue-600"
      />
    </div>

    {/* Form Actions */}
    <div className="mt-7 flex gap-3">
      <button
        type="button"
        onClick={addNewLead}
        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        Save Lead
      </button>

      <button
        type="button"
        onClick={() => {
          setIsAddingLead(false);
          setStatusDropdownOpen(false);
        }}
        className="rounded-lg border border-white/10 px-5 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
      >
        Cancel
      </button>
    </div>

  </div>
)}



            {/* Statistics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {stats.map((stat) => {
                const Icon = stat.icon;

                return (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-white/10 bg-[#111827] p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">
                        {stat.title}
                      </span>

                      <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                        <Icon size={20} className={stat.color} />
                      </div>
                    </div>

                    <div className="mt-4 flex items-end justify-between">
                      <h2 className="text-3xl font-bold">
                        {stat.value}
                      </h2>

                      <span className="text-xs text-gray-500">
  Current total
</span>
                    </div>

                    <p className="mt-2 text-xs text-gray-500">
                      Compared to last month
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Pipeline */}
            <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
              <div className="mb-6">
                <h2 className="text-lg font-semibold">
                  Sales Pipeline
                </h2>
                <p className="mt-1 text-sm text-gray-400">
                  Track leads through your sales journey.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
                {[
                   { label: "New", count: leadCounts.new, color: "bg-blue-500" },
                   { label: "Contacted", count: leadCounts.contacted, color: "bg-orange-500" },
                   { label: "Interested", count: leadCounts.interested, color: "bg-purple-500" },
                   { label: "Converted", count: leadCounts.converted, color: "bg-green-500" },
                   { label: "Rejected", count: leadCounts.rejected, color: "bg-red-500" },
                   
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-white/5 bg-[#090d18] p-4"
                  >
                    <div className={`mb-3 h-1 w-8 rounded-full ${item.color}`} />
                    <p className="text-sm text-gray-400">
                      {item.label}
                    </p>
                    <h3 className="mt-2 text-2xl font-bold">
                      {item.count}
                    </h3>
                  </div>
                ))}
              </div>
            </div>

            {/* Lead Details Panel */}
            {selectedLead && (
  <>
  <div
  className="fixed inset-0 z-50 flex justify-end bg-black/60"
  onClick={requestCloseSidebar}
>
    

    <div
    className="h-full w-full max-w-lg space-y-5 overflow-y-auto border-l border-white/10 bg-[#111827] p-6 shadow-2xl"
    onClick={(e) => e.stopPropagation()}
  >

    <div className="mb-8 flex items-center justify-between">
      

<div className="space-y-5">
  <p className="text-sm text-blue-400">Lead Details</p>

  <h2 className="mt-1 text-2xl font-bold">
    {selectedLead.name}
  </h2>
</div>

<div className="flex items-center gap-2">

  {/* Edit Lead */}
  <button
    onClick={() => {
      setEditLeadForm({
        name: selectedLead.name,
        email: selectedLead.email,
        phone: selectedLead.phone || "",
        industry: selectedLead.industry,
        country: selectedLead.country,
        score: selectedLead.score,
        status: selectedLead.status,
      });

      setIsEditingLead(true);
      setEditIndustryDropdownOpen(false);
    }}
    className="flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-2 text-xs text-blue-400 hover:bg-blue-500/20"
  >
    <Pencil size={14} />
    Edit
  </button>

  {/* Delete Lead */}
  <button
    onClick={() => deleteLead(selectedLead.id)}
    className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-2 text-xs text-red-400 hover:bg-red-500/20"
  >
    <Trash2 size={14} />
    Delete
  </button>

  {/* Close */}
  <button
    onClick={requestCloseSidebar}
    className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
  >
    ✕
  </button>



</div>
</div>


{isEditingLead && (
  <div className="rounded-xl border border-white/10 bg-[#090d18] p-5">
    <h3 className="mb-4 text-lg font-semibold">
      Edit Lead
    </h3>

    <div className="space-y-4">

{/* Edit Lead Industry */}
<div className="relative">
  <label className="mb-2 block text-sm text-gray-400">
    Industry
  </label>

  <button
    type="button"
    onClick={() =>
      setEditIndustryDropdownOpen((previous) => !previous)
    }
    className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white hover:border-blue-500/50"
  >
    <span>{editLeadForm.industry || "Select Industry"}</span>

    <ChevronDown
      size={16}
      className={`text-gray-400 transition-transform ${
        editIndustryDropdownOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {editIndustryDropdownOpen && (
    <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-xl">
      {[...new Set(
        crmLeads.map((lead) => lead.industry).filter(Boolean)
      )].sort().map((industry) => (
        <button
          key={industry}
          type="button"
          onClick={() => {
            setEditLeadForm((previous) => ({
              ...previous,
              industry,
            }));
            setEditIndustryDropdownOpen(false);
          }}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition ${
            editLeadForm.industry === industry
              ? "bg-blue-600/15 text-blue-400"
              : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {industry}

          {editLeadForm.industry === industry && (
            <Check size={14} className="text-blue-400" />
          )}
        </button>
      ))}
    </div>
  )}
</div>

      {/* Country */}
      <div>
        <label className="mb-2 block text-sm text-gray-400">
          Country
        </label>
        <input
          type="text"
          value={editLeadForm.country}
          onChange={(e) =>
            setEditLeadForm((previous) => ({
              ...previous,
              country: e.target.value,
            }))
          }
          className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Lead Score */}
      <div>
        <label className="mb-2 block text-sm text-gray-400">
          Lead Score (0–100)
        </label>
        <input
          type="number"
          min="0"
          max="100"
          value={editLeadForm.score}
          onChange={(e) =>
            setEditLeadForm((previous) => ({
              ...previous,
              score: Math.min(100, Math.max(0, Number(e.target.value))),
            }))
          }
          className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Custom Lead Status Dropdown */}
      <div className="relative">
        <label className="mb-2 block text-sm text-gray-400">
          Lead Status
        </label>

        <button
          type="button"
          onClick={() =>
            setStatusDropdownOpen((previous) => !previous)
          }
          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none transition hover:border-blue-500/50 focus:border-blue-500"
        >
          <span className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                statusColors[editLeadForm.status] || "bg-gray-500"
              }`}
            />
            {editLeadForm.status}
          </span>

          <svg
            className={`h-4 w-4 text-gray-400 transition-transform ${
              statusDropdownOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m6 9 6 6 6-6"
            />
          </svg>
        </button>

        {statusDropdownOpen && (
          <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1 shadow-2xl">
            {statuses
              .filter((status) => status !== "All Leads")
              .map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    setEditLeadForm((previous) => ({
                      ...previous,
                      status,
                    }));
                    setStatusDropdownOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition hover:bg-white/5 ${
                    editLeadForm.status === status
                      ? "bg-blue-500/10 text-white"
                      : "text-gray-300"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        statusColors[status]
                      }`}
                    />
                    {status}
                  </span>

                  {editLeadForm.status === status && (
                    <span className="text-blue-400">✓</span>
                  )}
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Business Name */}
      <div>
        <label className="mb-2 block text-sm text-gray-400">
          Business Name
        </label>
        <input
          type="text"
          value={editLeadForm.name}
          onChange={(e) =>
            setEditLeadForm((previous) => ({
              ...previous,
              name: e.target.value,
            }))
          }
          className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Email */}
      <div>
        <label className="mb-2 block text-sm text-gray-400">
          Email Address
        </label>
        <input
          type="email"
          value={editLeadForm.email}
          onChange={(e) =>
            setEditLeadForm((previous) => ({
              ...previous,
              email: e.target.value,
            }))
          }
          className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

      {/* Phone Number */}
      <div>
        <label className="mb-2 block text-sm text-gray-400">
          Phone Number (Optional)
        </label>
        <input
          type="tel"
          value={editLeadForm.phone}
          onChange={(e) =>
            setEditLeadForm((previous) => ({
              ...previous,
              phone: e.target.value,
            }))
          }
          className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
        />
      </div>

    </div>

    {/* Edit Form Actions */}
    <div className="mt-5 flex items-center gap-3">
      <button
        type="button"
        onClick={saveLeadEdit}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
      >
        Save Changes
      </button>

      <button
        type="button"
        onClick={() => {
          if (hasUnsavedChanges()) {
            setShowUnsavedWarning(true);
            return;
          }
        
          setIsEditingLead(false);
          setStatusDropdownOpen(false);
        }}
        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
      >
        Cancel
      </button>
    </div>
  </div>
)}


      {/* Lead Notes */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
  <p className="mb-3 text-sm text-gray-400">
    Lead Notes
  </p>

  <textarea

onFocus={() =>
  setOriginalLeadNote(leadNotes[selectedLead.id] || "")
}

    value={leadNotes[selectedLead.id] || ""}
    onChange={(e) =>
      setLeadNotes((previous) => ({
        ...previous,
        [selectedLead.id]: e.target.value,
      }))
      
    }

    onBlur={async () => {
      const currentNote = leadNotes[selectedLead.id] || "";
    
      if (currentNote === originalLeadNote) return;
    
      try {
        const response = await fetch("/api/crm/notes", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            leadId: selectedLead.id,
            content: currentNote.trim(),
          }),
        });
    
        const data = await response.json();
    
        if (!response.ok) {
          throw new Error(data.error || "Failed to save note.");
        }
    
        setOriginalLeadNote(currentNote);
    
        showToast("Note saved successfully!", "success");
    
        if (currentNote.trim()) {
          addLeadActivity(
            selectedLead.id,
            "Note Updated",
            `Saved note: ${currentNote.trim()}`
          );
        } else {
          addLeadActivity(
            selectedLead.id,
            "Note Updated",
            "Lead note cleared"
          );
        }
      } catch (error) {
        console.error("Note save error:", error);
    
        showToast(
          error instanceof Error ? error.message : "Failed to save note.",
          "error"
        );
      }
    }}
    placeholder="Write notes, follow-ups or important details..."
    rows={5}
    className="w-full resize-none rounded-lg border border-white/10 bg-[#111827] p-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-blue-500"
  />

  <p className="mt-2 text-xs text-gray-500">
    Notes are saved automatically.
  </p>
</div>


{/* Lead Activity Timeline */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-4">

  <div className="mb-5">
    <h3 className="font-semibold text-white">
      Activity Timeline
    </h3>
    <p className="mt-1 text-xs text-gray-400">
      Track all updates and interactions with this lead.
    </p>
  </div>

  {leadActivities.filter(
    (activity) => activity.leadId === selectedLead.id
  ).length === 0 ? (
    <p className="py-6 text-center text-sm text-gray-500">
      No activities recorded yet.
    </p>
  ) : (
    <div className="space-y-5">
      {leadActivities
        .filter(
          (activity) => activity.leadId === selectedLead.id
        )
        .map((activity) => (
          <div key={activity.id} className="flex gap-3">

<div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
  {activity.type === "Status Changed" ? (
    "↻"
  ) : activity.type === "Note Updated" ? (
    <button
      type="button"
      title="Edit saved note"
      onClick={() => {
        setEditingActivityId(activity.id);
        setEditingActivityNote(
          activity.description.replace("Saved note: ", "")
        );
      }}
      className="cursor-pointer transition hover:text-white"
    >
      ✎
    </button>
  ) : (
    "◷"
  )}
</div>

            <div className="min-w-0 flex-1">

  <div className="flex items-start justify-between gap-3">

    <div className="min-w-0 flex-1">
      <p className="text-sm font-medium text-white">
        {activity.type}
      </p>
      {activity.type === "Note Updated" ? (
  editingActivityId === activity.id ? (
    <div className="mt-2 space-y-3">
      <textarea
        value={editingActivityNote}
        onChange={(e) =>
          setEditingActivityNote(e.target.value)
        }
        rows={4}
        className="w-full resize-none rounded-lg border border-blue-500/40 bg-[#111827] p-3 text-sm text-white outline-none focus:border-blue-500"
      />

      <div className="flex gap-2">
        <button
          onClick={() => {
            const updatedNote = editingActivityNote.trim();
          
            if (!updatedNote) {
              showToast("Note cannot be empty.", "error");
              return;
            }
          
            setLeadActivities((previous) =>
              previous.map((item) =>
                item.id === activity.id
                  ? {
                      ...item,
                      description: `Saved note: ${updatedNote}`,
                    }
                  : item
              )
            );
          
            setLeadNotes((previous) => ({
              ...previous,
              [activity.leadId]: updatedNote,
            }));
          
            setEditingActivityId(null);
            setEditingActivityNote("");
          
            showToast("Note updated successfully!", "success");
          }}
          className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
        >
          Save
        </button>

        <button
          onClick={() => {
            setEditingActivityId(null);
            setEditingActivityNote("");
          }}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 hover:bg-white/5"
        >
          Cancel
        </button>
      </div>
    </div>
  ) : (
    <div className="mt-2 rounded-lg border border-white/10 bg-[#111827] p-3">
      <p className="mb-1 text-xs font-medium text-blue-400">
        SAVED NOTE
      </p>
      <p className="whitespace-pre-wrap break-words text-sm text-gray-300">
        {activity.description.replace("Saved note: ", "")}
      </p>
    </div>
  )
) : (
  <p className="mt-1 text-sm text-gray-400">
    {activity.description}
  </p>
)}

      <p className="mt-2 text-xs text-gray-500">
        {new Date(activity.createdAt).toLocaleString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </p>
    </div>

    <button
      onClick={() => deleteLeadActivity(activity.id)}
      className="shrink-0 rounded-lg p-2 text-gray-500 hover:bg-red-500/10 hover:text-red-400"
      title="Delete Activity"
    >
      <Trash2 size={16} />
    </button>

  </div>

</div>

          </div>
        ))}
    </div>
  )}
</div>


{/* Follow-up Date */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
  <p className="mb-3 text-sm text-gray-400">
    Follow-up Date
  </p>

  <input
    type="date"
    value={followUpDates[selectedLead.id] || ""}
    onChange={async (e) => {
      const newDate = e.target.value;
      const previousDate = followUpDates[selectedLead.id] || "";
    
      if (newDate === previousDate) return;
    
      try {
        const response = await fetch("/api/crm/follow-ups", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            leadId: selectedLead.id,
            date: newDate,
          }),
        });
    
        const data = await response.json();
    
        if (!response.ok) {
          throw new Error(data.error || "Failed to save follow-up date.");
        }
    
        setFollowUpDates((previous) => ({
          ...previous,
          [selectedLead.id]: newDate,
        }));
    
        if (!previousDate && newDate) {
          addLeadActivity(
            selectedLead.id,
            "Follow-up Set",
            `Follow-up date set to ${formatActivityDate(newDate)}`
          );
        } else if (previousDate && newDate) {
          addLeadActivity(
            selectedLead.id,
            "Follow-up Set",
            `Follow-up date changed from ${formatActivityDate(previousDate)} to ${formatActivityDate(newDate)}`
          );
        } else if (previousDate && !newDate) {
          addLeadActivity(
            selectedLead.id,
            "Follow-up Set",
            `Follow-up date removed. Previous date was ${formatActivityDate(previousDate)}`
          );
        }
    
        showToast("Follow-up date saved successfully!", "success");
      } catch (error) {
        console.error("Follow-up save error:", error);
    
        showToast(
          error instanceof Error
            ? error.message
            : "Failed to save follow-up date.",
          "error"
        );
      }
    }}
    className="w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
  />

  <p className="mt-2 text-xs text-gray-500">
    Follow-up date is saved automatically.
  </p>
</div>

      <div className="space-y-5">

        <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
          <p className="mb-3 text-sm text-gray-400">Contact Information</p>

          <p className="text-sm text-white">
  {selectedLead.email}
</p>

{selectedLead.phone && (
  <p className="mt-2 text-sm text-white">
    {selectedLead.phone}
  </p>
)}

          <p className="mt-2 text-sm text-gray-400">
            {selectedLead.country}
          </p>

          

        </div>

        <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
          <p className="text-sm text-gray-400">Industry</p>
          <p className="mt-2 font-medium">
            {selectedLead.industry}
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
          <p className="text-sm text-gray-400">Lead Score</p>
          <p className="mt-2 text-3xl font-bold text-blue-400">
            {selectedLead.score}/100
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
          <p className="mb-3 text-sm text-gray-400">Lead Status</p>

          <select
            value={selectedLead.status}
            onChange={(e) => {
              updateLeadStatus(selectedLead.id, e.target.value);
              setSelectedLead({
                ...selectedLead,
                status: e.target.value,
              });
            }}
            className={`w-full rounded-lg border border-white/10 px-3 py-3 text-sm outline-none ${
              statusStyle[selectedLead.status]
            }`}
          >
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Interested">Interested</option>
            <option value="Converted">Converted</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
        </div>
    </div>
  </div>

{showUnsavedWarning && (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
    <div className="w-full max-w-md rounded-xl border border-white/10 bg-[#111827] p-6 shadow-2xl">

      <h3 className="text-lg font-semibold text-white">
        Unsaved Changes
      </h3>

      <p className="mt-2 text-sm text-gray-400">
        You have unsaved changes. Are you sure you want to discard them?
      </p>

      <div className="mt-6 flex justify-end gap-3">

        <button
          onClick={() => setShowUnsavedWarning(false)}
          className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 hover:bg-white/5"
        >
          Keep Editing
        </button>

        <button
          onClick={() => {
            setShowUnsavedWarning(false);
            setIsEditingLead(false);
            setSelectedLead(null);
          }}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
        >
          Discard Changes
        </button>

     
        </div>
        </div>
      </div>
       )}
       </>
     )}



         

{/* Upcoming Follow-ups */}
<div className="rounded-2xl border border-white/10 bg-[#111827] p-6">

  {/* Section Header */}
  <div className="mb-5 flex items-center justify-between">
    <div>
      <h2 className="text-lg font-semibold text-white">
        Upcoming Follow-ups
      </h2>
      <p className="mt-1 text-sm text-gray-400">
        Leads that need your attention
      </p>
    </div>

    <span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-400">
      {upcomingFollowUps.length} Leads
    </span>
  </div>

  {/* Follow-up List */}
  {upcomingFollowUps.length === 0 ? (
    <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
      <p className="text-sm text-gray-400">
        No upcoming follow-ups.
      </p>
      <p className="mt-1 text-xs text-gray-500">
        Set a follow-up date from any lead's details panel.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {upcomingFollowUps.map((lead) => {
        const followUpDate = followUpDates[lead.id];

      
        const date = new Date(`${followUpDate}T00:00:00`);

        const isOverdue = followUpDate < todayString;
        const isToday = followUpDate === todayString;

        return (
          <div
            key={lead.id}
            className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#090d18] p-4"
          >
            
            {/* Lead Name + Email */}
            <div>
              <p className="font-medium text-white">
                {lead.name}
              </p>
              <p className="mt-1 text-xs text-gray-400">
                {lead.email}
              </p>
            </div>

            {/* Date + Badge */}
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-gray-300">
                {date.toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  isOverdue
                    ? "bg-red-500/10 text-red-400"
                    : isToday
                    ? "bg-yellow-500/10 text-yellow-400"
                    : "bg-blue-500/10 text-blue-400"
                }`}
              >
                {isOverdue
                  ? "Overdue"
                  : isToday
                  ? "Today"
                  : "Upcoming"}
              </span>
            </div>

            {/* Status + View */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-gray-300">
                {lead.status}
              </span>

              <button
                onClick={() => setSelectedLead(lead)}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-300 transition hover:bg-white/10 hover:text-white"
              >
                View
              </button>
            </div>
          </div>
        );
      })}
    </div>
  )}
</div>


{/* Lead Performance Analytics */}
<div className="rounded-2xl border border-white/10 bg-[#111827] p-6">

  <div className="mb-6">
    <h2 className="text-lg font-semibold text-white">
      Lead Performance Analytics
    </h2>
    <p className="mt-1 text-sm text-gray-400">
      Overview of your lead performance and conversion progress.
    </p>
  </div>

  <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

    {/* Lead Status Distribution */}
    <div className="rounded-xl border border-white/10 bg-[#090d18] p-5">
      <h3 className="mb-5 font-semibold text-white">
        Lead Status Distribution
      </h3>

      <div className="space-y-5">
        {leadDistribution.map((item) => {
          const percentage =
            leadCounts.total > 0
              ? (item.count / leadCounts.total) * 100
              : 0;

              

          return (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  {item.label}
                </span>
                <span className="text-sm font-medium text-white">
                  {item.count}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>

    {/* Conversion Performance */}
    <div className="rounded-xl border border-white/10 bg-[#090d18] p-5">
      <h3 className="mb-5 font-semibold text-white">
        Conversion Performance
      </h3>

      <div className="flex flex-col items-center justify-center py-5">
        <div className="text-5xl font-bold text-green-400">
          {conversionRate}%
        </div>

        <p className="mt-2 text-sm text-gray-400">
          Overall Conversion Rate
        </p>

        <div className="mt-6 grid w-full grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/5 p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {leadCounts.converted}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Converted
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {leadCounts.total}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Total Leads
            </p>
          </div>
        </div>
      </div>
    </div>

    {/* Average Lead Score */}
    <div className="rounded-xl border border-white/10 bg-[#090d18] p-5 lg:col-span-2">
      <h3 className="font-semibold text-white">
        Average Lead Score
      </h3>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-3xl font-bold text-blue-400">
          {averageLeadScore}/100
        </span>

        <span className="text-sm text-gray-400">
          Across all leads
        </span>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-blue-500"
          style={{ width: `${averageLeadScore}%` }}
        />
      </div>
    </div>

  </div>
</div>

{/* Lead Quality Insights */}
<div className="rounded-xl border border-white/10 bg-[#090d18] p-5 lg:col-span-2">
  <h3 className="font-semibold text-white">
    Lead Quality Insights
  </h3>

  <p className="mt-1 text-sm text-gray-400">
    Lead quality based on individual lead scores.
  </p>

  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">

    <div className="rounded-xl bg-green-500/10 p-4">
      <p className="text-sm text-green-400">High Quality</p>
      <h3 className="mt-2 text-3xl font-bold text-white">
        {leadQuality.high}
      </h3>
      <p className="mt-1 text-xs text-gray-400">
        Score: 80–100
      </p>
    </div>

    <div className="rounded-xl bg-yellow-500/10 p-4">
      <p className="text-sm text-yellow-400">Medium Quality</p>
      <h3 className="mt-2 text-3xl font-bold text-white">
        {leadQuality.medium}
      </h3>
      <p className="mt-1 text-xs text-gray-400">
        Score: 50–79
      </p>
    </div>

    <div className="rounded-xl bg-red-500/10 p-4">
      <p className="text-sm text-red-400">Low Quality</p>
      <h3 className="mt-2 text-3xl font-bold text-white">
        {leadQuality.low}
      </h3>
      <p className="mt-1 text-xs text-gray-400">
        Score: 0–49
      </p>
    </div>

  </div>
</div>



{/* Lead Priority & Smart Recommendations */}
<div className="rounded-2xl border border-white/10 bg-[#111827] p-6">

  <div className="mb-6">
    <h2 className="text-lg font-semibold text-white">
      Lead Priority & Smart Recommendations
    </h2>
    <p className="mt-1 text-sm text-gray-400">
      Focus on the leads that need your attention first.
    </p>
  </div>

  {priorityLeads.length === 0 ? (
    <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
      <p className="text-sm text-gray-400">
        No active leads available for recommendations.
      </p>
    </div>
  ) : (
    <div className="space-y-3">
      {priorityLeads.map((lead) => (
        <div
          key={lead.id}
          className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#090d18] p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-medium text-white">
                {lead.name}
              </h3>

              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  lead.priority === "Urgent"
                    ? "bg-red-500/10 text-red-400"
                    : lead.priority === "High"
                    ? "bg-orange-500/10 text-orange-400"
                    : lead.priority === "Medium"
                    ? "bg-yellow-500/10 text-yellow-400"
                    : "bg-blue-500/10 text-blue-400"
                }`}
              >
                {lead.priority} Priority
              </span>
            </div>

            <p className="mt-1 text-xs text-gray-400">
              {lead.email}
            </p>

            <p className="mt-3 text-sm text-gray-300">
              <span className="text-gray-500">
                Recommendation:
              </span>{" "}
              {lead.recommendation}
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-sm font-semibold text-blue-400">
              {lead.score}/100
            </span>

            <button
              onClick={() => setSelectedLead(lead)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              View Lead
            </button>
          </div>
        </div>
      ))}
    </div>
  )}
</div>



            {/* Leads Table */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
                <div>
                  <h2 className="text-lg font-semibold">
                    Recent Leads
                  </h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Review and manage your prospects.
                  </p>
                </div>
        

                <div className="flex flex-wrap gap-2">
                                      {/* Export CSV Button */}
<button
  onClick={exportLeadsToCSV}
  className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-green-500/40 hover:bg-green-500/10 hover:text-green-400"
>
  <Download size={16} />
  Export CSV
</button>

{/* Import CSV Button */}
<label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400">
  <Upload size={16} />
  Import CSV

  <input
    type="file"
    accept=".csv,text/csv"
    onChange={importLeadsFromCSV}
    className="hidden"
  />
</label>
                  <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#090d18] px-3">

                    <Search size={16} className="text-gray-500" />
                    <input
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setSelectedLeadIds([]);
                      }}
                      placeholder="Search leads..."
                      className="w-36 bg-transparent py-2.5 text-sm outline-none placeholder:text-gray-500 sm:w-48"
                    />
                  </div>

                  <button
                    onClick={() => {
                      setActiveStatus("All Leads");
                      setActiveIndustry("All Industries");
setActiveCountry("All Countries");
                      setSearch("");
                      setSelectedLeadIds([]);
                    }}
                    className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-300 hover:bg-white/5"
                  >
                    <Filter size={16} />
                    Reset
                  </button>
                </div>
              </div>

              {/* Status Filters */}
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-5 py-3">
              {statuses.map((status) => (
  <button
    key={status}
    onClick={() => {
      
      setActiveStatus(status);
      setSelectedLeadIds([]);
    }}
    className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
      activeStatus === status
        ? "bg-blue-600 text-white"
        : "bg-white/5 text-gray-400 hover:bg-white/10"
    }`}
  >
    {status}
  </button>
))}

<div className="ml-auto flex flex-wrap items-center gap-3">
{/* Industry Filter */}
<div className="relative shrink-0">
  <button
    type="button"
    onClick={() =>
      setIndustryDropdownOpen((previous) => !previous)
    }
    className="flex min-w-[170px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090d18] px-3 py-2.5 text-xs text-gray-300 transition hover:border-blue-500/40 hover:bg-white/5"
  >
    <span className="truncate">{activeIndustry}</span>

    <ChevronDown
      size={14}
      className={`shrink-0 text-gray-400 transition-transform ${
        industryDropdownOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {industryDropdownOpen && (
    <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-full min-w-[190px] overflow-y-auto rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-xl shadow-black/30">
      {[
        "All Industries",
        ...new Set(
          crmLeads.map((lead) => lead.industry).filter(Boolean).sort()
        ),
      ].map((industry) => (
        <button
          key={industry}
          type="button"
          onClick={() => {
            setActiveIndustry(industry);
            setIndustryDropdownOpen(false);
            setCurrentPage(1);
            setSelectedLeadIds([]);
          }}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition ${
            activeIndustry === industry
              ? "bg-blue-600/15 text-blue-400"
              : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {industry}

          {activeIndustry === industry && (
            <Check size={14} className="text-blue-400" />
          )}
        </button>
      ))}
    </div>
  )}
</div>

{/* Country Filter */}
<div className="relative shrink-0">
  <button
    type="button"
    onClick={() =>
      setCountryDropdownOpen((previous) => !previous)
    }
    className="flex min-w-[170px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090d18] px-3 py-2.5 text-xs text-gray-300 transition hover:border-blue-500/40 hover:bg-white/5"
  >
    <span className="truncate">{activeCountry}</span>

    <ChevronDown
      size={14}
      className={`shrink-0 text-gray-400 transition-transform ${
        countryDropdownOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {countryDropdownOpen && (
    <div className="absolute left-0 top-full z-50 mt-2 max-h-64 w-full min-w-[190px] overflow-y-auto rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-xl shadow-black/30">
      {[
        "All Countries",
        ...new Set(
          crmLeads.map((lead) => lead.country).filter(Boolean).sort()
        ),
      ].map((country) => (
        <button
          key={country}
          type="button"
          onClick={() => {
            setActiveCountry(country);
            setCountryDropdownOpen(false);
            setCurrentPage(1);
            setSelectedLeadIds([]);
          }}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition ${
            activeCountry === country
              ? "bg-blue-600/15 text-blue-400"
              : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {country}

          {activeCountry === country && (
            <Check size={14} className="text-blue-400" />
          )}
        </button>
      ))}
    </div>
  )}
</div>

  <div className="relative flex items-center gap-2">
  <span className="text-xs text-gray-400">
    Rows per page:
  </span>

  <div className="relative">
  <button
    type="button"
    onClick={() =>
      setRowsDropdownOpen((previous) => !previous)
    }
    className="flex min-w-[85px] items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090d18] px-3 py-2 text-xs text-gray-300 transition hover:border-blue-500/40 hover:bg-white/5"
  >
    <span>{leadsPerPage === 0 ? "All" : leadsPerPage}</span>

    <ChevronDown
      size={14}
      className={`shrink-0 text-gray-400 transition-transform ${
        rowsDropdownOpen ? "rotate-180" : ""
      }`}
    />
  </button>

  {rowsDropdownOpen && (
    <div className="absolute right-0 top-full z-50 mt-2 w-full min-w-[100px] rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-xl shadow-black/30">
      {[
        { label: "20", value: 20 },
        { label: "50", value: 50 },
        { label: "100", value: 100 },
        { label: "All", value: 0 },
      ].map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => {
            setLeadsPerPage(option.value);
            setCurrentPage(1);
            setRowsDropdownOpen(false);
          }}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-xs transition ${
            leadsPerPage === option.value
              ? "bg-blue-600/15 text-blue-400"
              : "text-gray-300 hover:bg-white/5 hover:text-white"
          }`}
        >
          {option.label}

          {leadsPerPage === option.value && (
            <Check size={14} className="text-blue-400" />
          )}
        </button>
      ))}
    </div>
  )}
</div>

   
  
</div>
</div>

              </div>

              {selectedLeadIds.length > 0 && (
  <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
    <p className="text-sm font-medium text-blue-300">
      {selectedLeadIds.length} leads selected
    </p>

    <div className="flex items-center gap-3">
      <button
        onClick={() => setSelectedLeadIds([])}
        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
      >
        Clear Selection
      </button>

      <button
        onClick={deleteSelectedLeads}
        className="flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-600"
      >
        <Trash2 size={16} />
        Delete Selected
      </button>
    </div>
  </div>
)}

<div className="overflow-visible">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-[#090d18] text-xs text-gray-500">
                    <tr>
                    <th className="px-5 py-4">
  <input
    type="checkbox"
    checked={
      filteredLeads.length > 0 &&
      filteredLeads.every((lead) =>
        selectedLeadIds.includes(lead.id)
      )
    }
    onChange={toggleSelectAll}
    className="h-4 w-4 cursor-pointer accent-blue-500"
    title="Select all filtered leads"
  />
</th>
                      <th className="px-5 py-4 font-medium">Business</th>
                      <th className="px-5 py-4 font-medium">Phone</th>
                      <th className="px-5 py-4 font-medium">Industry</th>
                      <th className="px-5 py-4 font-medium">Country</th>
                      <th className="px-5 py-4 font-medium">Lead Score</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/5">
                  {paginatedLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-white/[0.02]">
                        <td className="px-5 py-4">
  <input
    type="checkbox"
    checked={selectedLeadIds.includes(lead.id)}
    onChange={() => toggleLeadSelection(lead.id)}
    className="h-4 w-4 cursor-pointer accent-blue-500"
    onClick={(e) => e.stopPropagation()}
  />
</td>
                        <td className="px-5 py-4">
                          <p className="font-medium">{lead.name}</p>
                          
<a
  href={`mailto:${lead.email}`}
  title={`Send email to ${lead.email}`}
  className="mt-1 inline-flex items-center gap-1.5 text-xs text-gray-400 transition hover:text-blue-400"
>
  <Mail size={13} />
  {lead.email}
</a>

                        </td>
    
<td className="px-5 py-4 text-sm">
  {lead.phone ? (
    <a
      href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`}
      target="_blank"
      rel="noopener noreferrer"
      title="Chat on WhatsApp"
      className="inline-flex items-center gap-2 text-green-400 transition hover:text-green-300"
    >
      <MessageCircle size={16} />
      {lead.phone}
    </a>
  ) : (
    <span className="text-gray-500">—</span>
  )}
</td>


                        <td className="px-5 py-4 text-sm text-gray-400">
                          {lead.industry}
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-400">
                          {lead.country}
                        </td>

                        <td className="px-5 py-4">
                          <span className="font-semibold text-blue-400">
                            {lead.score}/100
                          </span>
                        </td>

                        
<td className="px-5 py-4">
  <div className="relative">
    <button
      type="button"
      onClick={(e) => {
        if (openLeadStatusId === lead.id) {
          setOpenLeadStatusId(null);
          return;
        }
      
        const rect = e.currentTarget.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
      
        setStatusDropdownDirection(
          spaceBelow < 190 && spaceAbove > spaceBelow
            ? "up"
            : "down"
        );
      
        setOpenLeadStatusId(lead.id);
      }}
      className={`flex min-w-[130px] items-center justify-between gap-3 rounded-full border border-white/10 px-3 py-2 text-xs font-medium transition hover:border-blue-500/50 ${
        statusStyle[lead.status]
      }`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`h-2 w-2 rounded-full ${statusColors[lead.status]}`}
        />
        {lead.status}
      </span>

      <svg
        className={`h-3 w-3 transition-transform ${
          openLeadStatusId === lead.id ? "rotate-180" : ""
        }`}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m6 9 6 6 6-6"
        />
      </svg>
    </button>

    {openLeadStatusId === lead.id && (
      <div
      className={`absolute left-0 z-[100] w-40 overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1 shadow-2xl ${
        statusDropdownDirection === "up"
          ? "bottom-full mb-2"
          : "top-full mt-2"
      }`}
    >
        {statuses
          .filter((status) => status !== "All Leads")
          .map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => {
                updateLeadStatus(lead.id, status);
                setOpenLeadStatusId(null);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-xs transition hover:bg-white/5 ${
                lead.status === status
                  ? "bg-blue-500/10 text-white"
                  : "text-gray-300"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${statusColors[status]}`}
                />
                {status}
              </span>

              {lead.status === status && (
                <span className="text-blue-400">✓</span>
              )}
            </button>
          ))}
      </div>
    )}
  </div>
</td>


                        <td className="px-5 py-4">
                        <button
  title="View lead details"
  onClick={() => setSelectedLead(lead)}
  className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
>
  <MoreHorizontal size={18} />
</button>
                        </td>
                      </tr>
                    ))}

                    {filteredLeads.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-5 py-12 text-center text-sm text-gray-500"
                        >
                          No matching leads found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-4">
  <p className="text-xs text-gray-500">
    Showing {startLeadNumber}–{endLeadNumber} of {filteredLeads.length} leads
  </p>

  <div className="flex flex-wrap items-center gap-3">
 

    <button
      onClick={() =>
        setCurrentPage((prev) => Math.max(prev - 1, 1))
      }
      disabled={currentPage === 1}
      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Previous
    </button>

    <span className="text-xs text-gray-400">
      Page {currentPage} of {totalPages}
    </span>

    <button
      onClick={() =>
        setCurrentPage((prev) => Math.min(prev + 1, totalPages))
      }
      disabled={currentPage >= totalPages}
      className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
    >
      Next
    </button>
  </div>
</div>
            </div>

          </div>
        </section>
      </div>
      </main>
  </>
  
);
    
}