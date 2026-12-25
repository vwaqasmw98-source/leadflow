
"use client";

import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

type Lead = {
  id: number;
  name: string;
  email: string;
  industry: string;
  country: string;
  status: string;
  score: number;
};

type LeadsTableProps = {
  leads: Lead[];
  onChangeStatus: (id: number) => void;
};

const PAGE_SIZE = 20;

export default function LeadsTable({
  leads,
  onChangeStatus,
}: LeadsTableProps) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const filteredLeads = leads.filter((lead) =>
    `${lead.name} ${lead.industry} ${lead.email} ${lead.country}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLeads.length / PAGE_SIZE)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;

  const paginatedLeads = filteredLeads.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const statusStyles: Record<string, string> = {
    New: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    Contacted: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Interested: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    Converted: "bg-green-500/10 text-green-400 border-green-500/20",
    Rejected: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827] shadow-lg shadow-black/10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
        <div>
          <div className="flex items-center gap-3">
            <h3 className="text-base font-semibold text-white">
              Recent Leads
            </h3>

            <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-400">
              {leads.length} Total
            </span>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            View and manage your potential customers.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="absolute left-3 top-3 text-gray-500"
            size={17}
          />

          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search leads..."
            className="w-full rounded-xl border border-white/10 bg-[#090d18] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.02] text-[11px] uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-5 py-4 font-medium">Name</th>
              <th className="px-5 py-4 font-medium">Industry</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Lead Score</th>
              <th className="px-5 py-4 text-right font-medium">Action</th>
            </tr>
          </thead>

          <tbody>
            {paginatedLeads.map((lead) => (
              <tr
                key={lead.id}
                className="border-t border-white/5 transition hover:bg-white/[0.025]"
              >
                <td className="px-5 py-4">
                  <p className="font-medium text-gray-200">
                    {lead.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {lead.email}
                  </p>
                </td>

                <td className="px-5 py-4 text-gray-400">
                  {lead.industry}
                </td>

                <td className="px-5 py-4">
                  <span
                    className={`inline-flex rounded-full border px-3 py-1.5 text-xs font-medium ${
                      statusStyles[lead.status] ||
                      "border-white/10 bg-white/5 text-gray-400"
                    }`}
                  >
                    {lead.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="min-w-[35px] font-semibold text-gray-200">
                      {lead.score}
                    </span>

                    <div className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-blue-500"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, lead.score)
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => onChangeStatus(lead.id)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-gray-300 transition hover:border-blue-500/40 hover:bg-blue-500/10 hover:text-blue-400"
                  >
                    Manage Lead
                  </button>
                </td>
              </tr>
            ))}

            {filteredLeads.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-14 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-white/5">
                    <Search size={19} className="text-gray-500" />
                  </div>

                  <p className="mt-3 text-sm font-medium text-gray-300">
                    {leads.length === 0
                      ? "No leads available yet."
                      : "No matching leads found."}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {leads.length === 0
                      ? "Start discovering leads to see them here."
                      : "Try searching with a different keyword."}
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
          Showing{" "}
          <span className="font-medium text-gray-300">
            {filteredLeads.length === 0 ? 0 : startIndex + 1}
          </span>
          {" - "}
          <span className="font-medium text-gray-300">
            {Math.min(startIndex + PAGE_SIZE, filteredLeads.length)}
          </span>
          {" of "}
          <span className="font-medium text-gray-300">
            {filteredLeads.length}
          </span>
          {" leads"}
        </p>

        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setCurrentPage((prev) => Math.max(1, prev - 1))
            }
            disabled={safeCurrentPage === 1}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ChevronLeft size={15} />
            Previous
          </button>

          <span className="min-w-[75px] text-center text-xs text-gray-400">
            Page{" "}
            <span className="font-semibold text-white">
              {safeCurrentPage}
            </span>
            {" / "}
            {totalPages}
          </span>

          <button
            onClick={() =>
              setCurrentPage((prev) =>
                Math.min(totalPages, prev + 1)
              )
            }
            disabled={safeCurrentPage === totalPages}
            className="flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-gray-400 transition hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            Next
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
