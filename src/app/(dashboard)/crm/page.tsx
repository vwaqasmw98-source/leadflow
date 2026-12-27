"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  Plus,
  UserPlus,
  MessageSquare,
  Trophy,
  Search,
  Pencil,
  Filter,
  MoreHorizontal,
  CalendarDays,
  Target,
  ChevronDown,
  MessageCircle,
  AlertCircle,
  CheckCircle2,
  Mail,
  Download,
  Check,
  Upload,
  Trash2,
  X,
  Inbox,
  BellRing,
  RotateCcw,
  Building2,
  Globe,
} from "lucide-react";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";

/* ------------------------------------------------------------------ */
/* Constants & types                                                   */
/* ------------------------------------------------------------------ */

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

const statusColors: Record<string, string> = {
  New: "bg-blue-500",
  Contacted: "bg-orange-500",
  Interested: "bg-purple-500",
  Converted: "bg-green-500",
  Rejected: "bg-red-500",
};

const statusStyle: Record<string, string> = {
  New: "bg-blue-500/10 text-blue-400",
  Contacted: "bg-orange-500/10 text-orange-400",
  Interested: "bg-purple-500/10 text-purple-400",
  Converted: "bg-green-500/10 text-green-400",
  Rejected: "bg-red-500/10 text-red-400",
};

const inputClass =
  "w-full rounded-lg border border-white/10 bg-[#090d18] px-3.5 py-2.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30";

/* ------------------------------------------------------------------ */
/* Small presentational helpers (defined OUTSIDE the page component)   */
/* ------------------------------------------------------------------ */

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

const scoreBar = (score: number) =>
  score >= 80 ? "bg-green-500" : score >= 50 ? "bg-yellow-500" : "bg-red-500";

function Avatar({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 font-semibold text-blue-300 ${
        size === "lg" ? "h-12 w-12 text-base" : "h-9 w-9 text-xs"
      }`}
    >
      {getInitials(name)}
    </div>
  );
}

function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-[#111827] p-5 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-gray-400">{subtitle}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

function DrawerSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#090d18] p-4">
      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-gray-500">
        {title}
      </p>
      {children}
    </div>
  );
}

function FilterDropdown({
  value,
  options,
  open,
  setOpen,
  onSelect,
  direction = "down",
  align = "left",
  minWidth = "min-w-[160px]",
}: {
  value: string;
  options: { label: string; value: string }[];
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelect: (value: string) => void;
  direction?: "up" | "down";
  align?: "left" | "right";
  minWidth?: string;
}) {
  const currentLabel =
    options.find((option) => option.value === value)?.label ?? value;

  return (
    <div className="relative shrink-0" data-dropdown>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`flex ${minWidth} items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#090d18] px-3 py-2 text-xs text-gray-300 transition hover:border-blue-500/40 hover:bg-white/5`}
      >
        <span className="truncate">{currentLabel}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute z-50 max-h-64 w-full min-w-[170px] overflow-y-auto rounded-xl border border-white/10 bg-[#111827] p-1.5 shadow-xl shadow-black/40 ${
            align === "right" ? "right-0" : "left-0"
          } ${direction === "up" ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => {
                onSelect(option.value);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition ${
                value === option.value
                  ? "bg-blue-600/15 text-blue-400"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {option.label}
              {value === option.value && (
                <Check size={14} className="text-blue-400" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusDropdown({
  value,
  open,
  setOpen,
  onSelect,
}: {
  value: string;
  open: boolean;
  setOpen: (open: boolean) => void;
  onSelect: (status: string) => void;
}) {
  return (
    <div className="relative" data-dropdown>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-[#090d18] px-3.5 py-2.5 text-sm text-white transition hover:border-blue-500/50"
      >
        <span className="flex items-center gap-2">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              statusColors[value] || "bg-gray-500"
            }`}
          />
          {value}
        </span>
        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1 shadow-2xl">
          {statuses
            .filter((status) => status !== "All Leads")
            .map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  onSelect(status);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm transition hover:bg-white/5 ${
                  value === status
                    ? "bg-blue-500/10 text-white"
                    : "text-gray-300"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${statusColors[status]}`}
                  />
                  {status}
                </span>
                {value === status && <Check size={14} className="text-blue-400" />}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function CRMPage() {
  /* ---------- UI state ---------- */
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAddingLead, setIsAddingLead] = useState(false);
  const [selectedLead, setSelectedLead] = useState<CrmLead | null>(null);
  const [isEditingLead, setIsEditingLead] = useState(false);
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);
  const [unsavedAction, setUnsavedAction] = useState<"close" | "cancel-edit">(
    "close"
  );
  const [deleteConfirmation, setDeleteConfirmation] = useState<
    | { type: "single"; leadId: number }
    | { type: "selected" }
    | { type: "activity"; activityId: string }
    | null
  >(null);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  /* ---------- dropdown state ---------- */
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false); // add form
  const [editStatusDropdownOpen, setEditStatusDropdownOpen] = useState(false);
  const [editIndustryDropdownOpen, setEditIndustryDropdownOpen] =
    useState(false);
  const [industryDropdownOpen, setIndustryDropdownOpen] = useState(false);
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [rowsDropdownOpen, setRowsDropdownOpen] = useState(false);
  const [openLeadStatusId, setOpenLeadStatusId] = useState<number | null>(null);
  const [statusMenuPos, setStatusMenuPos] = useState({ top: 0, left: 0 });

  /* ---------- data state ---------- */
  const [crmLeads, setCrmLeads] = useState<CrmLead[]>([]);
  const [leadsLoaded, setLeadsLoaded] = useState(false);
  const [leadNotes, setLeadNotes] = useState<Record<number, string>>({});
  const [followUpDates, setFollowUpDates] = useState<Record<number, string>>(
    {}
  );
  const [leadActivities, setLeadActivities] = useState<LeadActivity[]>([]);
  const [selectedLeadIds, setSelectedLeadIds] = useState<number[]>([]);

  const [originalLeadNote, setOriginalLeadNote] = useState("");
  const [editingActivityId, setEditingActivityId] = useState<string | null>(
    null
  );
  const [editingActivityNote, setEditingActivityNote] = useState("");

  /* ---------- filters / pagination ---------- */
  const [activeStatus, setActiveStatus] = useState("All Leads");
  const [activeIndustry, setActiveIndustry] = useState("All Industries");
  const [activeCountry, setActiveCountry] = useState("All Countries");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [leadsPerPage, setLeadsPerPage] = useState(10);

  /* ---------- dates ---------- */
  const [todayString, setTodayString] = useState("");
  const [displayDate, setDisplayDate] = useState("");

  /* ---------- forms ---------- */
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    industry: "",
    country: "",
    score: 50,
    status: "New",
  });

  const [editLeadForm, setEditLeadForm] = useState({
    name: "",
    email: "",
    phone: "",
    industry: "",
    country: "",
    score: 0,
    status: "New",
  });

  /* ---------- helpers ---------- */
  const formatActivityDate = (date: string) => {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });

    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  /* ---------- today's date ---------- */
  useEffect(() => {
    const today = new Date();

    setTodayString(
      [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-")
    );

    setDisplayDate(
      today.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  /* ---------- close dropdowns when clicking outside ---------- */
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;

      if (target?.closest("[data-dropdown]")) return;

      setStatusDropdownOpen(false);
      setEditStatusDropdownOpen(false);
      setEditIndustryDropdownOpen(false);
      setIndustryDropdownOpen(false);
      setCountryDropdownOpen(false);
      setRowsDropdownOpen(false);
      setOpenLeadStatusId(null);
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  /* ---------- close status menu on scroll / resize ---------- */
  useEffect(() => {
    if (openLeadStatusId === null) return;
    const close = () => setOpenLeadStatusId(null);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [openLeadStatusId]);

  /* ---------- load leads from Neon database ---------- */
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
              .filter((lead: CrmLead) => lead.followUpDate)
              .map((lead: CrmLead) => [lead.id, lead.followUpDate])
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

  /* ------------------------------------------------------------------ */
  /* Actions                                                             */
  /* ------------------------------------------------------------------ */

  const updateLeadStatus = async (id: number, newStatus: string) => {
    const currentLead = crmLeads.find((lead) => lead.id === id);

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
        previous.map((lead) => (lead.id === id ? data.lead : lead))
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
        error instanceof Error ? error.message : "Failed to save activity.",
        "error"
      );
    }
  };

  const toggleLeadSelection = (leadId: number) => {
    setSelectedLeadIds((previous) =>
      previous.includes(leadId)
        ? previous.filter((id) => id !== leadId)
        : [...previous, leadId]
    );
  };

  const deleteLead = (leadId: number) => {
    setDeleteConfirmation({ type: "single", leadId });
  };

  const deleteSelectedLeads = () => {
    if (selectedLeadIds.length === 0) return;
    setDeleteConfirmation({ type: "selected" });
  };

  const deleteLeadActivity = (activityId: string) => {
    setDeleteConfirmation({ type: "activity", activityId });
  };

  const confirmDelete = async () => {
    if (!deleteConfirmation) return;

    if (deleteConfirmation.type === "activity") {
      try {
        const response = await fetch(
          `/api/crm/activities?id=${encodeURIComponent(
            deleteConfirmation.activityId
          )}`,
          { method: "DELETE" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to delete activity.");
        }

        setLeadActivities((previous) =>
          previous.filter(
            (activity) => activity.id !== deleteConfirmation.activityId
          )
        );

        setDeleteConfirmation(null);
        showToast("Activity deleted successfully.", "success");
      } catch (error) {
        showToast(
          error instanceof Error
            ? error.message
            : "Failed to delete activity.",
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
        previous.filter((activity) => !idsToDeleteSet.has(activity.leadId))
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
      setUnsavedAction("close");
      setShowUnsavedWarning(true);
      return;
    }

    setIsEditingLead(false);
    setShowUnsavedWarning(false);
    setSelectedLead(null);
  };

  const requestCancelEdit = () => {
    if (hasUnsavedChanges()) {
      setUnsavedAction("cancel-edit");
      setShowUnsavedWarning(true);
      return;
    }

    setIsEditingLead(false);
    setEditStatusDropdownOpen(false);
    setEditIndustryDropdownOpen(false);
  };

  const discardChanges = () => {
    setShowUnsavedWarning(false);
    setIsEditingLead(false);
    setEditStatusDropdownOpen(false);
    setEditIndustryDropdownOpen(false);

    if (unsavedAction === "close") {
      setSelectedLead(null);
    }
  };

  const startEditingLead = () => {
    if (!selectedLead) return;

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
    setEditStatusDropdownOpen(false);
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
        lead.email.toLowerCase() === editLeadForm.email.trim().toLowerCase()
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
        previous.map((lead) => (lead.id === updatedLead.id ? updatedLead : lead))
      );

      setSelectedLead(updatedLead);
      setIsEditingLead(false);

      showToast("Lead updated successfully!", "success");
    } catch (error) {
      console.error("Failed to update CRM lead:", error);

      showToast(
        error instanceof Error ? error.message : "Failed to update lead.",
        "error"
      );
    }
  };

  const closeAddLead = () => {
    setIsAddingLead(false);
    setStatusDropdownOpen(false);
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

    if (!emailPattern.test(newLeadForm.email.trim())) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    const emailExists = crmLeads.some(
      (lead) =>
        lead.email.toLowerCase() === newLeadForm.email.trim().toLowerCase()
    );

    if (emailExists) {
      showToast("A lead with this email already exists.", "error");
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

      closeAddLead();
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
        ? crmLeads.filter((lead) => selectedLeadIds.includes(lead.id))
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

  const importLeadsFromCSV = (event: React.ChangeEvent<HTMLInputElement>) => {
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

      const headers = parseRow(lines[0].replace(/^\uFEFF/, "")).map((header) =>
        header.toLowerCase()
      );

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
        showToast(`Missing CSV columns: ${missingHeaders.join(", ")}`, "error");
        return;
      }

      const importedLeads = lines
        .slice(1)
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
            name: getValue("business name"),
            email: getValue("email").toLowerCase(),
            phone: getValue("phone"),
            industry: getValue("industry"),
            country: getValue("country"),
            score: Number.isFinite(score)
              ? Math.min(100, Math.max(0, score))
              : 50,
            status:
              statuses.includes(status) && status !== "All Leads"
                ? status
                : "New",
          };
        });

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const existingEmails = new Set(
        crmLeads.map((lead) => lead.email.toLowerCase())
      );

      const uniqueLeads: typeof importedLeads = [];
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
            body: JSON.stringify(lead),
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

  /* ------------------------------------------------------------------ */
  /* Derived data                                                        */
  /* ------------------------------------------------------------------ */

  const filteredLeads = useMemo(() => {
    return crmLeads.filter((lead) => {
      const matchesStatus =
        activeStatus === "All Leads" || lead.status === activeStatus;

      const matchesIndustry =
        activeIndustry === "All Industries" || lead.industry === activeIndustry;

      const matchesCountry =
        activeCountry === "All Countries" || lead.country === activeCountry;

      const matchesSearch = `${lead.name} ${lead.email} ${lead.industry} ${lead.country}`
        .toLowerCase()
        .includes(search.toLowerCase());

      return matchesStatus && matchesIndustry && matchesCountry && matchesSearch;
    });
  }, [crmLeads, activeStatus, activeIndustry, activeCountry, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeStatus, activeIndustry, activeCountry, search, leadsPerPage]);

  const pageSize =
    leadsPerPage === 0 ? filteredLeads.length || 1 : leadsPerPage;

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const startIndex = (currentPage - 1) * pageSize;

  const paginatedLeads = filteredLeads.slice(
    startIndex,
    startIndex + pageSize
  );

  const startLeadNumber = filteredLeads.length === 0 ? 0 : startIndex + 1;
  const endLeadNumber = Math.min(startIndex + pageSize, filteredLeads.length);

  const allFilteredSelected =
    filteredLeads.length > 0 &&
    filteredLeads.every((lead) => selectedLeadIds.includes(lead.id));

  const toggleSelectAll = () => {
    const filteredIds = filteredLeads.map((lead) => lead.id);

    if (allFilteredSelected) {
      setSelectedLeadIds((previous) =>
        previous.filter((id) => !filteredIds.includes(id))
      );
    } else {
      setSelectedLeadIds((previous) =>
        Array.from(new Set([...previous, ...filteredIds]))
      );
    }
  };

  const industryOptions = useMemo(
    () => [
      { label: "All Industries", value: "All Industries" },
      ...Array.from(
        new Set(crmLeads.map((lead) => lead.industry).filter(Boolean))
      )
        .sort()
        .map((industry) => ({ label: industry, value: industry })),
    ],
    [crmLeads]
  );

  const countryOptions = useMemo(
    () => [
      { label: "All Countries", value: "All Countries" },
      ...Array.from(
        new Set(crmLeads.map((lead) => lead.country).filter(Boolean))
      )
        .sort()
        .map((country) => ({ label: country, value: country })),
    ],
    [crmLeads]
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
      interested: crmLeads.filter((lead) => lead.status === "Interested")
        .length,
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

  const percentOfTotal = (count: number) =>
    leadCounts.total > 0
      ? `${((count / leadCounts.total) * 100).toFixed(0)}% of all leads`
      : "No leads yet";

  const leadDistribution = [
    { label: "New", count: leadCounts.new, color: "bg-blue-500" },
    { label: "Contacted", count: leadCounts.contacted, color: "bg-orange-500" },
    {
      label: "Interested",
      count: leadCounts.interested,
      color: "bg-purple-500",
    },
    { label: "Converted", count: leadCounts.converted, color: "bg-green-500" },
    { label: "Rejected", count: leadCounts.rejected, color: "bg-red-500" },
  ];

  const statusTabCount = (status: string) =>
    status === "All Leads"
      ? leadCounts.total
      : leadDistribution.find((item) => item.label === status)?.count ?? 0;

  const leadQuality = useMemo(
    () => ({
      high: crmLeads.filter((lead) => lead.score >= 80).length,
      medium: crmLeads.filter((lead) => lead.score >= 50 && lead.score < 80)
        .length,
      low: crmLeads.filter((lead) => lead.score < 50).length,
    }),
    [crmLeads]
  );

  const upcomingFollowUps = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    return crmLeads
      .filter((lead) => {
        const date = followUpDates[lead.id];

        if (!date) return false;

        if (lead.status === "Converted" || lead.status === "Rejected") {
          return false;
        }

        const followUpDate = new Date(`${date}T00:00:00`);

        return !isNaN(followUpDate.getTime()) && followUpDate <= nextWeek;
      })
      .sort((a, b) => {
        const dateA = new Date(`${followUpDates[a.id]}T00:00:00`);
        const dateB = new Date(`${followUpDates[b.id]}T00:00:00`);

        return dateA.getTime() - dateB.getTime();
      });
  }, [crmLeads, followUpDates]);

  const priorityLeads = useMemo(() => {
    return crmLeads
      .filter(
        (lead) => lead.status !== "Converted" && lead.status !== "Rejected"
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
        } else if (lead.status === "Interested" || lead.score >= 80) {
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
  }, [crmLeads, followUpDates, todayString]);

  const stats = [
    {
      title: "Total Leads",
      value: leadCounts.total,
      sub: "All leads in your CRM",
      icon: Users,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
    {
      title: "New Leads",
      value: leadCounts.new,
      sub: percentOfTotal(leadCounts.new),
      icon: UserPlus,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
    },
    {
      title: "Contacted",
      value: leadCounts.contacted,
      sub: percentOfTotal(leadCounts.contacted),
      icon: MessageSquare,
      color: "text-orange-400",
      bg: "bg-orange-500/10",
    },
    {
      title: "Converted",
      value: leadCounts.converted,
      sub: percentOfTotal(leadCounts.converted),
      icon: Trophy,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      title: "Conversion Rate",
      value: `${conversionRate}%`,
      sub: "Converted / total leads",
      icon: Target,
      color: "text-cyan-400",
      bg: "bg-cyan-500/10",
    },
  ];

  const selectedLeadActivities = selectedLead
    ? leadActivities.filter((activity) => activity.leadId === selectedLead.id)
    : [];

  /* ---------- Escape key closes the drawer ---------- */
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLead, isEditingLead, editLeadForm]);

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  return (
    <>
      {/* ============================ Toast ============================ */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-[9999] flex items-center gap-3 rounded-xl border bg-[#111827] px-4 py-3 shadow-2xl ${
            toast.type === "success"
              ? "border-green-500/20 text-green-400"
              : "border-red-500/20 text-red-400"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          <div>
            <p className="text-sm font-semibold">
              {toast.type === "success" ? "Success" : "Something went wrong"}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">{toast.message}</p>
          </div>
        </div>
      )}

      <main className="min-h-screen w-full overflow-x-clip bg-[#090d18] text-white">
        {/* ====================== Delete confirmation ====================== */}
        {deleteConfirmation && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-modal-title"
              className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10">
                <Trash2 size={24} className="text-red-400" />
              </div>

              <h2
                id="delete-modal-title"
                className="text-xl font-semibold text-white"
              >
                Confirm Deletion
              </h2>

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

        {/* ======================= Unsaved changes ======================= */}
        {showUnsavedWarning && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl">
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
                  onClick={discardChanges}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500"
                >
                  Discard Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================= Add Lead modal ========================= */}
        {isAddingLead && (
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={closeAddLead}
          >
            <div
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <h2 className="text-xl font-semibold">Add New Lead</h2>
                  <p className="mt-1 text-sm text-gray-400">
                    Enter the business details to add it to your pipeline.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeAddLead}
                  className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Business Name *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Acme Corp"
                    value={newLeadForm.name}
                    onChange={(e) =>
                      setNewLeadForm({ ...newLeadForm, name: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    placeholder="name@company.com"
                    value={newLeadForm.email}
                    onChange={(e) =>
                      setNewLeadForm({ ...newLeadForm, email: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    placeholder="+1 555 000 0000"
                    value={newLeadForm.phone}
                    onChange={(e) =>
                      setNewLeadForm({ ...newLeadForm, phone: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Lead Status
                  </label>
                  <StatusDropdown
                    value={newLeadForm.status}
                    open={statusDropdownOpen}
                    setOpen={setStatusDropdownOpen}
                    onSelect={(status) =>
                      setNewLeadForm({ ...newLeadForm, status })
                    }
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Industry *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Software"
                    value={newLeadForm.industry}
                    onChange={(e) =>
                      setNewLeadForm({
                        ...newLeadForm,
                        industry: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-gray-400">
                    Country *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. United States"
                    value={newLeadForm.country}
                    onChange={(e) =>
                      setNewLeadForm({
                        ...newLeadForm,
                        country: e.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="mt-6 rounded-xl border border-white/10 bg-[#090d18] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-xs text-gray-400">Lead Score</label>
                  <span className="text-sm font-semibold text-blue-400">
                    {newLeadForm.score}/100
                  </span>
                </div>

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

              <div className="mt-7 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeAddLead}
                  className="rounded-lg border border-white/10 px-5 py-2.5 text-sm text-gray-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={addNewLead}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                >
                  Save Lead
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ======================== Lead details drawer ======================== */}
        {selectedLead && (
          <div
            className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
            onClick={requestCloseSidebar}
          >
            <div
              className="flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-white/10 bg-[#111827] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer header */}
              <div className="border-b border-white/10 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={selectedLead.name} size="lg" />

                    <div className="min-w-0">
                      <p className="text-xs text-blue-400">Lead Details</p>
                      <h2 className="truncate text-xl font-bold">
                        {selectedLead.name}
                      </h2>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      onClick={startEditingLead}
                      className="flex items-center gap-1.5 rounded-lg border border-blue-500/20 bg-blue-500/10 px-2.5 py-2 text-xs text-blue-400 hover:bg-blue-500/20"
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      onClick={() => deleteLead(selectedLead.id)}
                      className="flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-2 text-xs text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 size={14} />
                      Delete
                    </button>

                    <button
                      onClick={requestCloseSidebar}
                      className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
                      aria-label="Close"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Drawer body */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {/* Edit form */}
                {isEditingLead && (
                  <div className="rounded-xl border border-blue-500/30 bg-[#090d18] p-4">
                    <h3 className="mb-4 text-base font-semibold">Edit Lead</h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs text-gray-400">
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
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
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
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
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
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
                          Industry
                        </label>
                        <FilterDropdown
                          value={editLeadForm.industry}
                          options={industryOptions
                            .filter((o) => o.value !== "All Industries")
                            .concat(
                              industryOptions.some(
                                (o) => o.value === editLeadForm.industry
                              ) || !editLeadForm.industry
                                ? []
                                : [
                                    {
                                      label: editLeadForm.industry,
                                      value: editLeadForm.industry,
                                    },
                                  ]
                            )}
                          open={editIndustryDropdownOpen}
                          setOpen={setEditIndustryDropdownOpen}
                          onSelect={(industry) =>
                            setEditLeadForm((previous) => ({
                              ...previous,
                              industry,
                            }))
                          }
                          minWidth="w-full"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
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
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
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
                              score: Math.min(
                                100,
                                Math.max(0, Number(e.target.value))
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-gray-400">
                          Lead Status
                        </label>
                        <StatusDropdown
                          value={editLeadForm.status}
                          open={editStatusDropdownOpen}
                          setOpen={setEditStatusDropdownOpen}
                          onSelect={(status) =>
                            setEditLeadForm((previous) => ({
                              ...previous,
                              status,
                            }))
                          }
                        />
                      </div>
                    </div>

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
                        onClick={requestCancelEdit}
                        className="rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Status + score */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DrawerSection title="Lead Score">
                    <p className="text-3xl font-bold text-blue-400">
                      {selectedLead.score}
                      <span className="text-base font-medium text-gray-500">
                        /100
                      </span>
                    </p>

                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className={`h-full rounded-full ${scoreBar(
                          selectedLead.score
                        )}`}
                        style={{ width: `${selectedLead.score}%` }}
                      />
                    </div>
                  </DrawerSection>

                  <DrawerSection title="Follow-up Date">
                    <input
                      type="date"
                      value={followUpDates[selectedLead.id] || ""}
                      onChange={async (e) => {
                        const newDate = e.target.value;
                        const previousDate =
                          followUpDates[selectedLead.id] || "";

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
                            throw new Error(
                              data.error || "Failed to save follow-up date."
                            );
                          }

                          setFollowUpDates((previous) => ({
                            ...previous,
                            [selectedLead.id]: newDate,
                          }));

                          if (!previousDate && newDate) {
                            addLeadActivity(
                              selectedLead.id,
                              "Follow-up Set",
                              `Follow-up date set to ${formatActivityDate(
                                newDate
                              )}`
                            );
                          } else if (previousDate && newDate) {
                            addLeadActivity(
                              selectedLead.id,
                              "Follow-up Set",
                              `Follow-up date changed from ${formatActivityDate(
                                previousDate
                              )} to ${formatActivityDate(newDate)}`
                            );
                          } else if (previousDate && !newDate) {
                            addLeadActivity(
                              selectedLead.id,
                              "Follow-up Set",
                              `Follow-up date removed. Previous date was ${formatActivityDate(
                                previousDate
                              )}`
                            );
                          }

                          showToast(
                            "Follow-up date saved successfully!",
                            "success"
                          );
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
                      className={inputClass}
                    />

                    <p className="mt-2 text-xs text-gray-500">
                      Saved automatically.
                    </p>
                  </DrawerSection>
                </div>

                <DrawerSection title="Lead Status">
                  <div className="flex flex-wrap gap-2">
                    {statuses
                      .filter((status) => status !== "All Leads")
                      .map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() =>
                            updateLeadStatus(selectedLead.id, status)
                          }
                          className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            selectedLead.status === status
                              ? `${statusStyle[status]} border-current`
                              : "border-white/10 text-gray-400 hover:bg-white/5 hover:text-white"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${statusColors[status]}`}
                          />
                          {status}
                        </button>
                      ))}
                  </div>
                </DrawerSection>

                {/* Contact */}
                <DrawerSection title="Contact Information">
                  <div className="space-y-3 text-sm">
                    <a
                      href={`mailto:${selectedLead.email}`}
                      className="flex items-center gap-3 text-gray-200 transition hover:text-blue-400"
                    >
                      <Mail size={16} className="text-gray-500" />
                      {selectedLead.email}
                    </a>

                    {selectedLead.phone && (
                      <a
                        href={`https://wa.me/${selectedLead.phone.replace(
                          /\D/g,
                          ""
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 text-green-400 transition hover:text-green-300"
                      >
                        <MessageCircle size={16} />
                        {selectedLead.phone}
                      </a>
                    )}

                    <p className="flex items-center gap-3 text-gray-300">
                      <Building2 size={16} className="text-gray-500" />
                      {selectedLead.industry}
                    </p>

                    <p className="flex items-center gap-3 text-gray-300">
                      <Globe size={16} className="text-gray-500" />
                      {selectedLead.country}
                    </p>
                  </div>
                </DrawerSection>

                {/* Notes */}
                <DrawerSection title="Lead Notes">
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
                          error instanceof Error
                            ? error.message
                            : "Failed to save note.",
                          "error"
                        );
                      }
                    }}
                    placeholder="Write notes, follow-ups or important details..."
                    rows={5}
                    className={`${inputClass} resize-none`}
                  />

                  <p className="mt-2 text-xs text-gray-500">
                    Notes are saved automatically when you click outside.
                  </p>
                </DrawerSection>

                {/* Timeline */}
                <DrawerSection title="Activity Timeline">
                  {selectedLeadActivities.length === 0 ? (
                    <p className="py-6 text-center text-sm text-gray-500">
                      No activities recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-5">
                      {selectedLeadActivities.map((activity) => (
                        <div key={activity.id} className="flex gap-3">
                          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-400">
                            {activity.type === "Status Changed" ? (
                              "↻"
                            ) : activity.type === "Note Updated" ? (
                              <button
                                type="button"
                                title="Edit saved note"
                                onClick={() => {
                                  setEditingActivityId(activity.id);
                                  setEditingActivityNote(
                                    activity.description.replace(
                                      "Saved note: ",
                                      ""
                                    )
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
                                        className={`${inputClass} resize-none`}
                                      />

                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => {
                                            const updatedNote =
                                              editingActivityNote.trim();

                                            if (!updatedNote) {
                                              showToast(
                                                "Note cannot be empty.",
                                                "error"
                                              );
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

                                            showToast(
                                              "Note updated successfully!",
                                              "success"
                                            );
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
                                      <p className="mb-1 text-[10px] font-medium tracking-wider text-blue-400">
                                        SAVED NOTE
                                      </p>
                                      <p className="whitespace-pre-wrap break-words text-sm text-gray-300">
                                        {activity.description.replace(
                                          "Saved note: ",
                                          ""
                                        )}
                                      </p>
                                    </div>
                                  )
                                ) : (
                                  <p className="mt-1 text-sm text-gray-400">
                                    {activity.description}
                                  </p>
                                )}

                                <p className="mt-2 text-xs text-gray-500">
                                  {new Date(activity.createdAt).toLocaleString(
                                    "en-GB",
                                    {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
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
                </DrawerSection>
              </div>
            </div>
          </div>
        )}

        {/* ============================ Page layout ============================ */}
        <div className="flex min-h-screen">
          <Sidebar isOpen={menuOpen} onClose={() => setMenuOpen(false)} />

          <section className="min-w-0 flex-1 overflow-x-clip">
            <Header onMenuClick={() => setMenuOpen(true)} />

            <div className="mx-auto w-full  space-y-6 p-5 md:p-8 xl:px-10">
              {/* ---------- Page heading ---------- */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 text-blue-400">
                    <Target size={16} />
                    <span className="text-xs font-medium uppercase tracking-wider">
                      Customer Relationship Management
                    </span>
                  </div>

                  <h1 className="text-2xl font-bold md:text-3xl">
                    Lead Management
                  </h1>

                  <p className="mt-1 text-sm text-gray-400">
                    Manage your prospects and track your sales pipeline.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2.5 text-sm text-gray-300 sm:flex">
                    <CalendarDays size={16} className="text-gray-500" />
                    {displayDate || "Loading..."}
                  </div>

                  <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2.5 text-sm text-gray-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400">
                    <Upload size={16} />
                    Import
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      onChange={importLeadsFromCSV}
                      className="hidden"
                    />
                  </label>

                  <button
                    onClick={exportLeadsToCSV}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#111827] px-3.5 py-2.5 text-sm text-gray-300 transition hover:border-green-500/40 hover:bg-green-500/10 hover:text-green-400"
                  >
                    <Download size={16} />
                    Export
                  </button>

                  <button
                    onClick={() => setIsAddingLead(true)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
                  >
                    <Plus size={18} />
                    Add Lead
                  </button>
                </div>
              </div>

              {/* ---------- KPI cards ---------- */}
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.title}
                      className={`rounded-2xl border border-white/10 bg-[#111827] p-4 ${
                        index === 0 ? "col-span-2 lg:col-span-1" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-400">
                          {stat.title}
                        </span>

                        <div className={`rounded-lg p-2 ${stat.bg}`}>
                          <Icon size={16} className={stat.color} />
                        </div>
                      </div>

                      <h2 className="mt-3 text-2xl font-bold md:text-3xl">
                        {stat.value}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">{stat.sub}</p>
                    </div>
                  );
                })}
              </div>

              {/* ---------- Pipeline bar ---------- */}
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold">Sales Pipeline</h2>
                    <p className="mt-0.5 text-xs text-gray-400">
                      Track leads through your sales journey.
                    </p>
                  </div>

                  <span className="text-xs text-gray-500">
                    {leadCounts.total} total leads
                  </span>
                </div>

                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/5">
                  {leadCounts.total > 0 &&
                    leadDistribution.map((item) => (
                      <div
                        key={item.label}
                        className={`${item.color} transition-all`}
                        style={{
                          width: `${(item.count / leadCounts.total) * 100}%`,
                        }}
                        title={`${item.label}: ${item.count}`}
                      />
                    ))}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {leadDistribution.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setActiveStatus(item.label);
                        setSelectedLeadIds([]);
                      }}
                      className="flex items-center gap-3 rounded-xl border border-white/5 bg-[#090d18] px-3 py-2.5 text-left transition hover:border-white/20"
                    >
                      <span
                        className={`h-8 w-1 shrink-0 rounded-full ${item.color}`}
                      />
                      <span>
                        <span className="block text-xs text-gray-400">
                          {item.label}
                        </span>
                        <span className="block text-lg font-bold leading-tight">
                          {item.count}
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* ---------- Analytics ---------- */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <SectionCard
                  title="Lead Status Distribution"
                  subtitle="Share of leads in each stage"
                >
                  <div className="space-y-4">
                    {leadDistribution.map((item) => {
                      const percentage =
                        leadCounts.total > 0
                          ? (item.count / leadCounts.total) * 100
                          : 0;

                      return (
                        <div key={item.label}>
                          <div className="mb-1.5 flex items-center justify-between">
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
                </SectionCard>

                <SectionCard
                  title="Conversion Performance"
                  subtitle="Overall conversion across all leads"
                >
                  <div className="flex flex-col items-center py-2">
                    <div
                      className="flex h-36 w-36 items-center justify-center rounded-full"
                      style={{
                        background: `conic-gradient(#22c55e ${conversionRate}%, rgba(255,255,255,0.06) 0)`,
                      }}
                    >
                      <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#111827]">
                        <span className="text-3xl font-bold text-green-400">
                          {conversionRate}%
                        </span>
                        <span className="text-[10px] uppercase tracking-wider text-gray-500">
                          Converted
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 grid w-full grid-cols-2 gap-3">
                      <div className="rounded-xl bg-white/5 p-3 text-center">
                        <p className="text-xl font-bold">
                          {leadCounts.converted}
                        </p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          Converted
                        </p>
                      </div>

                      <div className="rounded-xl bg-white/5 p-3 text-center">
                        <p className="text-xl font-bold">{leadCounts.total}</p>
                        <p className="mt-0.5 text-xs text-gray-400">
                          Total Leads
                        </p>
                      </div>
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  title="Lead Quality"
                  subtitle="Based on individual lead scores"
                >
                  <div className="mb-5 rounded-xl border border-white/10 bg-[#090d18] p-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-gray-400">
                          Average Lead Score
                        </p>
                        <p className="mt-1 text-2xl font-bold text-blue-400">
                          {averageLeadScore}
                          <span className="text-sm font-medium text-gray-500">
                            /100
                          </span>
                        </p>
                      </div>
                      <span className="text-xs text-gray-500">
                        Across all leads
                      </span>
                    </div>

                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{ width: `${averageLeadScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      {
                        label: "High Quality",
                        range: "80–100",
                        value: leadQuality.high,
                        style: "bg-green-500/10 text-green-400",
                      },
                      {
                        label: "Medium Quality",
                        range: "50–79",
                        value: leadQuality.medium,
                        style: "bg-yellow-500/10 text-yellow-400",
                      },
                      {
                        label: "Low Quality",
                        range: "0–49",
                        value: leadQuality.low,
                        style: "bg-red-500/10 text-red-400",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 ${item.style}`}
                      >
                        <div>
                          <p className="text-sm font-medium">{item.label}</p>
                          <p className="text-xs opacity-70">
                            Score: {item.range}
                          </p>
                        </div>
                        <span className="text-2xl font-bold text-white">
                          {item.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>

              {/* ---------- Main grid: table + side rail ---------- */}
              <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_370px]">
                {/* ============ Leads table ============ */}
                <div className="min-w-0 rounded-2xl border border-white/10 bg-[#111827]">
                  {/* Table header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 p-5">
                    <div>
                      <h2 className="text-base font-semibold">Leads</h2>
                      <p className="mt-0.5 text-xs text-gray-400">
                        Review and manage your prospects.
                      </p>
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                      <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#090d18] px-3">
                        <Search size={16} className="text-gray-500" />
                        <input
                          value={search}
                          onChange={(e) => {
                            setSearch(e.target.value);
                            setSelectedLeadIds([]);
                          }}
                          placeholder="Search leads..."
                          className="w-full min-w-0 bg-transparent py-2.5 text-sm outline-none placeholder:text-gray-500 sm:w-56"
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
                        className="flex shrink-0 items-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-sm text-gray-300 hover:bg-white/5"
                      >
                        <RotateCcw size={15} />
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* Filters */}
                  <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-3">
                    <div className="flex w-full gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:pb-0">
                      {statuses.map((status) => (
                        <button
                          key={status}
                          onClick={() => {
                            setActiveStatus(status);
                            setSelectedLeadIds([]);
                          }}
                          className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                            activeStatus === status
                              ? "bg-blue-600 text-white"
                              : "bg-white/5 text-gray-400 hover:bg-white/10"
                          }`}
                        >
                          {status}
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                              activeStatus === status
                                ? "bg-white/20"
                                : "bg-white/5 text-gray-500"
                            }`}
                          >
                            {statusTabCount(status)}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="grid w-full grid-cols-2 gap-2 sm:ml-auto sm:flex sm:w-auto sm:items-center">
                      <Filter size={14} className="hidden text-gray-500 sm:block" />

                      <FilterDropdown
                        value={activeIndustry}
                        options={industryOptions}
                        open={industryDropdownOpen}
                        setOpen={setIndustryDropdownOpen}
                        align="left"
                        minWidth="w-full sm:w-auto sm:min-w-[160px]"
                        onSelect={(value) => {
                          setActiveIndustry(value);
                          setSelectedLeadIds([]);
                        }}
                      />

                      <FilterDropdown
                        value={activeCountry}
                        options={countryOptions}
                        open={countryDropdownOpen}
                        setOpen={setCountryDropdownOpen}
                        align="right"
                        minWidth="w-full sm:w-auto sm:min-w-[160px]"
                        onSelect={(value) => {
                          setActiveCountry(value);
                          setSelectedLeadIds([]);
                        }}
                      />
                    </div>
                  </div>

                  {/* Bulk action bar */}
                  {selectedLeadIds.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/20 bg-blue-500/10 px-5 py-3">
                      <p className="text-sm font-medium text-blue-300">
                        {selectedLeadIds.length} lead
                        {selectedLeadIds.length === 1 ? "" : "s"} selected
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedLeadIds([])}
                          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 transition hover:bg-white/5"
                        >
                          Clear
                        </button>

                        <button
                          onClick={exportLeadsToCSV}
                          className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 transition hover:bg-white/5"
                        >
                          <Download size={13} />
                          Export
                        </button>

                        <button
                          onClick={deleteSelectedLeads}
                          className="flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-600"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Table */}
                  <div className="relative w-full overflow-x-auto">
                    <table className="w-full min-w-[820px] whitespace-nowrap text-left">
                      <thead className="bg-[#090d18] text-[11px] uppercase tracking-wider text-gray-500">
                        <tr>
                          <th className="w-12 px-5 py-3.5">
                            <input
                              type="checkbox"
                              checked={allFilteredSelected}
                              onChange={toggleSelectAll}
                              className="h-4 w-4 cursor-pointer accent-blue-500"
                              title="Select all filtered leads"
                            />
                          </th>
                          <th className="px-3 py-3.5 font-medium">Business</th>
                          <th className="px-3 py-3.5 font-medium">
                            Phone
                          </th>
                          <th className="px-3 py-3.5 font-medium">
                            Industry
                          </th>
                          <th className="px-3 py-3.5 font-medium">
                            Country
                          </th>
                          <th className="px-3 py-3.5 font-medium">Score</th>
                          <th className="px-3 py-3.5 font-medium">Status</th>
                          <th className="px-3 py-3.5 text-right font-medium">
                            <span className="sr-only">Action</span>
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-white/5">
                        {!leadsLoaded &&
                          Array.from({ length: 5 }).map((_, index) => (
                            <tr key={`skeleton-${index}`}>
                              <td colSpan={8} className="px-5 py-4">
                                <div className="h-9 animate-pulse rounded-lg bg-white/5" />
                              </td>
                            </tr>
                          ))}

                        {leadsLoaded &&
                          paginatedLeads.map((lead) => (
                            <tr
                              key={lead.id}
                              className={`transition hover:bg-white/[0.03] ${
                                selectedLeadIds.includes(lead.id)
                                  ? "bg-blue-500/[0.05]"
                                  : ""
                              }`}
                            >
                              <td className="px-5 py-3.5">
                                <input
                                  type="checkbox"
                                  checked={selectedLeadIds.includes(lead.id)}
                                  onChange={() => toggleLeadSelection(lead.id)}
                                  className="h-4 w-4 cursor-pointer accent-blue-500"
                                />
                              </td>

                              <td className="px-3 py-3.5">
                                <div className="flex items-center gap-3">
                                  <Avatar name={lead.name} />

                                  <div className="min-w-0">
                                    <button
                                      onClick={() => setSelectedLead(lead)}
                                      className="block max-w-[220px] truncate text-left text-sm font-medium text-white hover:text-blue-400"
                                    >
                                      {lead.name}
                                    </button>

                                    <a
                                      href={`mailto:${lead.email}`}
                                      title={`Send email to ${lead.email}`}
                                      className="mt-0.5 inline-flex max-w-[220px] items-center gap-1.5 truncate text-xs text-gray-400 transition hover:text-blue-400"
                                    >
                                      <Mail size={12} className="shrink-0" />
                                      <span className="truncate">
                                        {lead.email}
                                      </span>
                                    </a>
                                  </div>
                                </div>
                              </td>

                              <td className="px-3 py-3.5 text-sm">
                                {lead.phone ? (
                                  <a
                                    href={`https://wa.me/${lead.phone.replace(
                                      /\D/g,
                                      ""
                                    )}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Chat on WhatsApp"
                                    className="inline-flex items-center gap-2 text-green-400 transition hover:text-green-300"
                                  >
                                    <MessageCircle size={15} />
                                    {lead.phone}
                                  </a>
                                ) : (
                                  <span className="text-gray-600">—</span>
                                )}
                              </td>

                              <td className="px-3 py-3.5 text-sm text-gray-300">
                                {lead.industry}
                              </td>

                              <td className="px-3 py-3.5 text-sm text-gray-400">
                                {lead.country}
                              </td>

                              <td className="px-3 py-3.5">
                                <div className="flex w-24 items-center gap-2">
                                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/5">
                                    <div
                                      className={`h-full rounded-full ${scoreBar(
                                        lead.score
                                      )}`}
                                      style={{ width: `${lead.score}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold text-gray-200">
                                    {lead.score}
                                  </span>
                                </div>
                              </td>

                              <td className="px-3 py-3.5">
                                <div className="relative" data-dropdown>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      if (openLeadStatusId === lead.id) {
                                        setOpenLeadStatusId(null);
                                        return;
                                      }

                                      const rect = e.currentTarget.getBoundingClientRect();
                                      const menuHeight = 200;
                                      const openUp =
                                        window.innerHeight - rect.bottom < menuHeight &&
                                        rect.top > menuHeight;

                                      setStatusMenuPos({
                                        top: openUp ? rect.top - menuHeight - 4 : rect.bottom + 8,
                                        left: Math.max(8, Math.min(rect.left, window.innerWidth - 168)),
                                      });

                                      setOpenLeadStatusId(lead.id);
                                    }}
                                    className={`flex min-w-[118px] items-center justify-between gap-2 rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium transition hover:border-blue-500/50 ${
                                      statusStyle[lead.status]
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      <span
                                        className={`h-2 w-2 rounded-full ${
                                          statusColors[lead.status]
                                        }`}
                                      />
                                      {lead.status}
                                    </span>

                                    <ChevronDown
                                      size={12}
                                      className={`transition-transform ${
                                        openLeadStatusId === lead.id
                                          ? "rotate-180"
                                          : ""
                                      }`}
                                    />
                                  </button>

                                  {openLeadStatusId === lead.id && (
                                    <div
                                      style={{ top: statusMenuPos.top, left: statusMenuPos.left }}
                                      className="fixed z-[60] w-40 overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-1 shadow-2xl"
                                    >
                                      {statuses
                                        .filter(
                                          (status) => status !== "All Leads"
                                        )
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
                                              <Check
                                                size={13}
                                                className="text-blue-400"
                                              />
                                            )}
                                          </button>
                                        ))}
                                    </div>
                                  )}
                                </div>
                              </td>

                              <td className="px-3 py-3.5 text-right">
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

                        {leadsLoaded && filteredLeads.length === 0 && (
                          <tr>
                            <td colSpan={8} className="px-5 py-16 text-center">
                              <Inbox
                                size={36}
                                className="mx-auto mb-3 text-gray-600"
                              />
                              <p className="text-sm font-medium text-gray-300">
                                No matching leads found
                              </p>
                              <p className="mt-1 text-xs text-gray-500">
                                Try changing your search or filters.
                              </p>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-4">
                    <p className="text-xs text-gray-500">
                      Showing {startLeadNumber}–{endLeadNumber} of{" "}
                      {filteredLeads.length} leads
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">Rows:</span>

                        <FilterDropdown
                          value={String(leadsPerPage)}
                          options={[
                            { label: "10", value: "10" },
                            { label: "20", value: "20" },
                            { label: "50", value: "50" },
                            { label: "100", value: "100" },
                            { label: "All", value: "0" },
                          ]}
                          open={rowsDropdownOpen}
                          setOpen={setRowsDropdownOpen}
                          direction="up"
                          align="right"
                          minWidth="min-w-[50px]"
                          onSelect={(value) => {
                            setLeadsPerPage(Number(value));
                            setCurrentPage(1);
                          }}
                        />
                      </div>

                      <button
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        disabled={currentPage === 1}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Previous
                      </button>

                      <span className="text-xs text-gray-400">
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        disabled={currentPage >= totalPages}
                        className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </div>

                {/* ============ Right rail ============ */}
                <div className="space-y-6">
                  {/* Upcoming follow-ups */}
                  <SectionCard
                    title="Upcoming Follow-ups"
                    subtitle="Leads that need your attention"
                    action={
                      <span className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-400">
                        <BellRing size={12} />
                        {upcomingFollowUps.length}
                      </span>
                    }
                  >
                    {upcomingFollowUps.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                        <p className="text-sm text-gray-400">
                          No upcoming follow-ups.
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Set a date from any lead's details panel.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
                        {upcomingFollowUps.map((lead) => {
                          const followUpDate = followUpDates[lead.id];
                          const date = new Date(`${followUpDate}T00:00:00`);
                          const isOverdue = followUpDate < todayString;
                          const isToday = followUpDate === todayString;

                          return (
                            <button
                              key={lead.id}
                              onClick={() => setSelectedLead(lead)}
                              className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] p-3 text-left transition hover:border-white/20"
                            >
                              <Avatar name={lead.name} />

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-white">
                                  {lead.name}
                                </p>
                                <p className="mt-0.5 text-xs text-gray-400">
                                  {date.toLocaleDateString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                  {" · "}
                                  {lead.status}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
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
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </SectionCard>

                  {/* Priority & recommendations */}
                  <SectionCard
                    title="Lead Priority"
                    subtitle="Focus on the leads that need attention first"
                    action={
                      <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-gray-400">
                        {priorityLeads.length}
                      </span>
                    }
                  >
                    {priorityLeads.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
                        <p className="text-sm text-gray-400">
                          No active leads available.
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-[460px] space-y-2.5 overflow-y-auto pr-1">
                        {priorityLeads.slice(0, 10).map((lead) => (
                          <div
                            key={lead.id}
                            className="rounded-xl border border-white/10 bg-[#090d18] p-3.5"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-white">
                                  {lead.name}
                                </p>
                                <p className="mt-0.5 truncate text-xs text-gray-400">
                                  {lead.email}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                                  lead.priority === "Urgent"
                                    ? "bg-red-500/10 text-red-400"
                                    : lead.priority === "High"
                                    ? "bg-orange-500/10 text-orange-400"
                                    : lead.priority === "Medium"
                                    ? "bg-yellow-500/10 text-yellow-400"
                                    : "bg-blue-500/10 text-blue-400"
                                }`}
                              >
                                {lead.priority}
                              </span>
                            </div>

                            <p className="mt-2.5 text-xs text-gray-400">
                              {lead.recommendation}
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-xs font-semibold text-blue-400">
                                Score {lead.score}/100
                              </span>

                              <button
                                onClick={() => setSelectedLead(lead)}
                                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-gray-300 transition hover:bg-white/10 hover:text-white"
                              >
                                View Lead
                              </button>
                            </div>
                          </div>
                        ))}

                        {priorityLeads.length > 10 && (
                          <p className="pt-1 text-center text-xs text-gray-500">
                            Showing top 10 of {priorityLeads.length} active
                            leads
                          </p>
                        )}
                      </div>
                    )}
                  </SectionCard>
                </div>
              </div>

            </div>
          </section>
        </div>
      </main>
    </>
  );
}