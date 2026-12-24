
"use client";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import StatsCards from "@/components/dashboard/StatsCards";
import LeadsTable from "@/components/leads/LeadsTable";
import AddLeadButton from "@/components/leads/AddLeadButton";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Target,
  Mail,
  Settings,
  Search,
  Bell,
  TrendingUp,
  Globe,
  MoreHorizontal,
  Menu,
  X,
} from "lucide-react";

type Lead = {
  id: number;
  name: string;
  company: string;
  email: string;
  status: "New" | "Contacted" | "Qualified";
  score: number;
};

const initialLeads: Lead[] = [
  {
    id: 1,
    name: "John Smith",
    company: "Tech Solutions",
    email: "john@techsolutions.com",
    status: "New",
    score: 92,
  },
  {
    id: 2,
    name: "Sarah Johnson",
    company: "Digital Agency",
    email: "sarah@digitalagency.com",
    status: "Contacted",
    score: 85,
  },
  {
    id: 3,
    name: "Michael Brown",
    company: "Growth Labs",
    email: "michael@growthlabs.com",
    status: "Qualified",
    score: 96,
  },
];

export default function Home() {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [menuOpen, setMenuOpen] = useState(false);


  const stats = [
    { title: "Total Leads", value: leads.length, icon: Users },
    { title: "Qualified Leads", value: leads.filter((lead) => lead.status === "Qualified").length, icon: Target },
    { title: "Contacted", value: leads.filter((lead) => lead.status === "Contacted").length, icon: Mail },
    { title: "Conversion Rate", value: "12.8%", icon: TrendingUp },
  ];

  function addLead() {
    const newLead: Lead = {
      id: Date.now(),
      name: "Waqas Ahmed",
      company: "New Company",
      email: "new@example.com",
      status: "New",
      score: 75,
    };

    setLeads((currentLeads) => [newLead, ...currentLeads]);
  }

  function changeStatus(id: number) {
    setLeads((currentLeads) =>
      currentLeads.map((lead) => {
        if (lead.id !== id) return lead;

        const nextStatus: Lead["status"] =
          lead.status === "New"
            ? "Contacted"
            : lead.status === "Contacted"
            ? "Qualified"
            : "New";

        return { ...lead, status: nextStatus };
      })
    );
  }

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <Sidebar
  isOpen={menuOpen}
  onClose={() => setMenuOpen(false)}
/>

        {/* Main Content */}
        <section className="min-w-0 flex-1">

          {/* Header */}
          <Header onMenuClick={() => setMenuOpen(true)} />

          {/* Dashboard */}
          <div className="p-5 md:p-8">

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Overview</h2>
                <p className="mt-1 text-sm text-gray-400">
                  Track and manage your business leads.
                </p>
              </div>

              <AddLeadButton onAddLead={addLead} />
            </div>

            {/* Statistics */}
<StatsCards stats={stats} />

           {/* Leads Table */}
<LeadsTable
  leads={leads}
  onChangeStatus={changeStatus}
/>

          </div>
        </section>
      </div>
    </main>
  );
}
