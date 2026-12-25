
"use client";

import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import StatsCards from "@/components/dashboard/StatsCards";
import AddLeadButton from "@/components/leads/AddLeadButton";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  Users,
  Target,
  Mail,
  TrendingUp,
  Search,
  BarChart3,
  ContactRound,
  ArrowUpRight,
  Activity,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type ActivityItem = {
  id: string;
  type: string;
  description: string;
  createdAt: string;
};

type Lead = {
  id: number;
  name: string;
  email: string;
  phone: string;
  industry: string;
  country: string;
  score: number;
  status: string;
  createdAt?: string;
  activities?: ActivityItem[];
};

const chartColors = [
  "#3B82F6",
  "#2563EB",
  "#60A5FA",
  "#1D4ED8",
  "#93C5FD",
];

export default function Home() {
  const router = useRouter();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLeads = async () => {
      try {
        const response = await fetch("/api/crm/leads");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to load dashboard data.");
        }

        setLeads(data.leads || []);
      } catch (error) {
        console.error("Dashboard error:", error);
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard data."
        );
      } finally {
        setLoading(false);
      }
    };

    loadLeads();
  }, []);

  const totalLeads = leads.length;

  const interestedLeads = leads.filter(
    (lead) => lead.status === "Interested"
  ).length;

  const contactedLeads = leads.filter(
    (lead) => lead.status === "Contacted"
  ).length;

  const convertedLeads = leads.filter(
    (lead) => lead.status === "Converted"
  ).length;

  const conversionRate =
    totalLeads > 0
      ? `${((convertedLeads / totalLeads) * 100).toFixed(1)}%`
      : "0%";

  const stats = [
    {
      title: "Total Leads",
      value: loading ? "..." : totalLeads,
      icon: Users,
    },
    {
      title: "Interested Leads",
      value: loading ? "..." : interestedLeads,
      icon: Target,
    },
    {
      title: "Contacted",
      value: loading ? "..." : contactedLeads,
      icon: Mail,
    },
    {
      title: "Conversion Rate",
      value: loading ? "..." : conversionRate,
      icon: TrendingUp,
    },
  ];

  // Last 6 months lead generation
  const monthlyData = useMemo(() => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      const monthLeads = leads.filter((lead) => {
        if (!lead.createdAt) return false;

        const createdDate = new Date(lead.createdAt);

        return (
          createdDate.getMonth() === date.getMonth() &&
          createdDate.getFullYear() === date.getFullYear()
        );
      }).length;

      return {
        month: date.toLocaleDateString("en-US", {
          month: "short",
        }),
        leads: monthLeads,
      };
    });
  }, [leads]);

  // Lead status distribution
  const statusData = [
    { name: "New", value: leads.filter((l) => l.status === "New").length },
    {
      name: "Contacted",
      value: contactedLeads,
    },
    {
      name: "Interested",
      value: interestedLeads,
    },
    {
      name: "Converted",
      value: convertedLeads,
    },
    {
      name: "Rejected",
      value: leads.filter((l) => l.status === "Rejected").length,
    },
  ].filter((item) => item.value > 0);

  // Latest activities across all leads
  const recentActivities = useMemo(() => {
    return leads
      .flatMap((lead) =>
        (lead.activities || []).map((activity) => ({
          ...activity,
          leadName: lead.name,
        }))
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      )
      .slice(0, 6);
  }, [leads]);

  return (
    <main className="min-h-screen bg-[#090d18] text-white">
      <div className="flex min-h-screen">
        <Sidebar
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)}
        />

        <section className="min-w-0 flex-1">
          <Header onMenuClick={() => setMenuOpen(true)} />

          <div className="p-5 md:p-8">

            {/* Page Heading */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">
                  Dashboard Overview
                </h2>

                <p className="mt-1 text-sm text-gray-400">
                  Monitor your lead generation and business performance.
                </p>
              </div>

              <AddLeadButton
                onAddLead={() => router.push("/crm")}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            {/* Stats */}
            <StatsCards stats={stats} />

            {loading ? (
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#111827] p-10 text-center text-sm text-gray-400">
                Loading dashboard analytics...
              </div>
            ) : (
              <>
                {/* Charts */}
                <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

                  {/* Lead Performance */}
                  <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 xl:col-span-2">
                    <div className="mb-6 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <BarChart3
                            size={19}
                            className="text-blue-400"
                          />
                          <h3 className="font-semibold">
                            Lead Generation Performance
                          </h3>
                        </div>

                        <p className="mt-1 text-xs text-gray-500">
                          Leads generated over the last 6 months.
                        </p>
                      </div>

                      <span className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1.5 text-xs text-blue-400">
                        Last 6 Months
                      </span>
                    </div>

                    <div className="h-[260px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={monthlyData}
                          margin={{
                            top: 10,
                            right: 10,
                            left: -20,
                            bottom: 0,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#ffffff12"
                            vertical={false}
                          />

                          <XAxis
                            dataKey="month"
                            stroke="#6B7280"
                            tickLine={false}
                            axisLine={false}
                            tick={{ fontSize: 12 }}
                          />

                          <YAxis
                            stroke="#6B7280"
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                            tick={{ fontSize: 12 }}
                          />

                          <Tooltip
                            contentStyle={{
                              backgroundColor: "#111827",
                              border: "1px solid #ffffff20",
                              borderRadius: "12px",
                              color: "#fff",
                            }}
                            labelStyle={{ color: "#9CA3AF" }}
                          />

                          <Line
                            type="monotone"
                            dataKey="leads"
                            name="Leads"
                            stroke="#3B82F6"
                            strokeWidth={3}
                            dot={{
                              fill: "#3B82F6",
                              strokeWidth: 2,
                              r: 4,
                            }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Status Distribution */}
                  <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
                    <div className="mb-4">
                      <div className="flex items-center gap-2">
                        <Activity
                          size={19}
                          className="text-blue-400"
                        />
                        <h3 className="font-semibold">
                          Lead Distribution
                        </h3>
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        Leads grouped by current status.
                      </p>
                    </div>

                    {statusData.length > 0 ? (
                      <>
                        <div className="h-[190px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={statusData}
                                dataKey="value"
                                nameKey="name"
                                innerRadius={55}
                                outerRadius={78}
                                paddingAngle={4}
                                stroke="none"
                              >
                                {statusData.map((entry, index) => (
                                  <Cell
                                    key={entry.name}
                                    fill={
                                      chartColors[
                                        index % chartColors.length
                                      ]
                                    }
                                  />
                                ))}
                              </Pie>

                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#111827",
                                  border: "1px solid #ffffff20",
                                  borderRadius: "12px",
                                  color: "#fff",
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        <div className="space-y-3">
                          {statusData.map((item, index) => (
                            <div
                              key={item.name}
                              className="flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2 text-gray-400">
                                <span
                                  className="h-2.5 w-2.5 rounded-full"
                                  style={{
                                    backgroundColor:
                                      chartColors[
                                        index % chartColors.length
                                      ],
                                  }}
                                />
                                {item.name}
                              </div>

                              <span className="font-semibold text-gray-200">
                                {item.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="flex h-[230px] items-center justify-center text-center text-sm text-gray-500">
                        No lead status data available yet.
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Section */}
                <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

                  {/* Recent Activities */}
                  <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Clock
                            size={19}
                            className="text-blue-400"
                          />
                          <h3 className="font-semibold">
                            Recent Activities
                          </h3>
                        </div>

                        <p className="mt-1 text-xs text-gray-500">
                          Latest updates from your CRM.
                        </p>
                      </div>

                      <button
                        onClick={() => router.push("/crm")}
                        className="flex items-center gap-1 text-xs text-blue-400 transition hover:text-blue-300"
                      >
                        View CRM
                        <ArrowUpRight size={14} />
                      </button>
                    </div>

                    {recentActivities.length > 0 ? (
                      <div className="space-y-4">
                        {recentActivities.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0"
                          >
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10">
                              <CheckCircle2
                                size={17}
                                className="text-blue-400"
                              />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-gray-200">
                                {activity.description}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {activity.leadName} ·{" "}
                                {new Date(
                                  activity.createdAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-10 text-center">
                        <Activity
                          size={26}
                          className="mx-auto text-gray-600"
                        />
                        <p className="mt-3 text-sm text-gray-400">
                          No recent activities yet.
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Your CRM updates will appear here.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="rounded-2xl border border-white/10 bg-[#111827] p-5">
                    <div className="mb-5">
                      <div className="flex items-center gap-2">
                        <TrendingUp
                          size={19}
                          className="text-blue-400"
                        />
                        <h3 className="font-semibold">
                          Quick Actions
                        </h3>
                      </div>

                      <p className="mt-1 text-xs text-gray-500">
                        Quickly access your main workspace.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                      <button
                        onClick={() => router.push("/discovery")}
                        className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] p-4 text-left transition hover:border-blue-500/40 hover:bg-blue-500/5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                          <Search size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            Find Leads
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Discover prospects
                          </p>
                        </div>

                        <ArrowUpRight
                          size={15}
                          className="text-gray-600 transition group-hover:text-blue-400"
                        />
                      </button>

                      <button
                        onClick={() => router.push("/market-research")}
                        className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] p-4 text-left transition hover:border-blue-500/40 hover:bg-blue-500/5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                          <BarChart3 size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            Market Research
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Explore market demand
                          </p>
                        </div>

                        <ArrowUpRight
                          size={15}
                          className="text-gray-600 transition group-hover:text-blue-400"
                        />
                      </button>

                      <button
                        onClick={() => router.push("/my-leads")}
                        className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] p-4 text-left transition hover:border-blue-500/40 hover:bg-blue-500/5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                          <Users size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            My Leads
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            View saved leads
                          </p>
                        </div>

                        <ArrowUpRight
                          size={15}
                          className="text-gray-600 transition group-hover:text-blue-400"
                        />
                      </button>

                      <button
                        onClick={() => router.push("/crm")}
                        className="group flex items-center gap-3 rounded-xl border border-white/10 bg-[#090d18] p-4 text-left transition hover:border-blue-500/40 hover:bg-blue-500/5"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
                          <ContactRound size={19} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">
                            Open CRM
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Manage your leads
                          </p>
                        </div>

                        <ArrowUpRight
                          size={15}
                          className="text-gray-600 transition group-hover:text-blue-400"
                        />
                      </button>

                    </div>
                  </div>
                </div>
              </>
            )}

          </div>
        </section>
      </div>
    </main>
  );
}
