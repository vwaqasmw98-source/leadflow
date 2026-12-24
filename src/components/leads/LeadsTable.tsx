
"use client";

import { Search } from "lucide-react";
import { useState } from "react";
type Lead = {
  id: number;
  name: string;
  company: string;
  email: string;
  status: "New" | "Contacted" | "Qualified";
  score: number;
};

type LeadsTableProps = {
  leads: Lead[];
  onChangeStatus: (id: number) => void;
};

export default function LeadsTable({
  leads,
  onChangeStatus,
}: LeadsTableProps) {
  const [search, setSearch] = useState("");

  const filteredLeads = leads.filter((lead) =>
    `${lead.name} ${lead.company} ${lead.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111827]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 p-5">
        <div>
          <h3 className="font-semibold">Recent Leads</h3>
          <p className="mt-1 text-xs text-gray-500">
            Manage your potential customers.
          </p>
        </div>

        <div className="relative">
          <Search
            className="absolute left-3 top-3 text-gray-500"
            size={17}
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search leads..."
            className="w-full rounded-xl border border-white/10 bg-[#090d18] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 sm:w-64"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.02] text-xs uppercase text-gray-500">
            <tr>
              <th className="px-5 py-4">Name</th>
              <th className="px-5 py-4">Company</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Score</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredLeads.map((lead) => (
              <tr key={lead.id} className="border-t border-white/5">
                <td className="px-5 py-4">
                  <p className="font-medium">{lead.name}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {lead.email}
                  </p>
                </td>

                <td className="px-5 py-4 text-gray-400">
                  {lead.company}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-blue-500/10 px-3 py-1.5 text-xs text-blue-400">
                    {lead.status}
                  </span>
                </td>

                <td className="px-5 py-4 font-semibold">
                  {lead.score}/100
                </td>

                <td className="px-5 py-4">
                  <button
                    onClick={() => onChangeStatus(lead.id)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-xs hover:bg-white/10"
                  >
                    Change Status
                  </button>
                </td>
              </tr>
            ))}

            {filteredLeads.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-5 py-10 text-center text-gray-500"
                >
                  No leads found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 px-5 py-4 text-xs text-gray-500">
        <span>Showing {filteredLeads.length} leads</span>
        <span>LeadFlow Dashboard</span>
      </div>
    </div>
  );
}
