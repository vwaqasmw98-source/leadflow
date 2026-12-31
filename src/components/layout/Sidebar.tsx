
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  Search,
  Mail,
  Settings,
  Zap,
  X,
  BarChart3,
} from "lucide-react";

type SidebarProps = {
    
  isOpen: boolean;
  onClose: () => void;
};

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/" },
  { name: "Find Leads", icon: Search, href: "/discovery" },
  { name: "Market Research", icon: BarChart3, href: "/market-research" },
  { name: "My Leads", icon: Users, href: "/my-leads" },
  { name: "CRM", icon: Users, href: "/crm" },
  { name: "Outreach", icon: Mail, href: "/outreach" },
  { name: "Settings", icon: Settings, href: "/settings" },
];

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
  return (
    
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-[#0d1322] p-5 transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <h1 className="text-2xl font-bold tracking-tight">
            Lead<span className="text-blue-500">Flow</span>
          </h1>

          <button onClick={onClose} className="text-gray-400 lg:hidden">
            <X size={21} />
          </button>
        </div>

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
          Workspace
        </p>

        <nav className="flex-1 space-y-2">
        {menuItems.map((item) => {
  const Icon = item.icon;
  const active = item.href === pathname;

  return (
    <Link
      key={item.name}
      href={item.href || "#"}
      onClick={onClose}
      className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
        active
          ? "bg-blue-600 text-white"
          : "text-gray-400 hover:bg-white/5 hover:text-white"
      }`}
    >
      <Icon size={19} />
      {item.name}
    </Link>
  );
})}
        </nav>

        <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
          <div className="mb-2 flex items-center gap-2 text-blue-400">
            <Zap size={18} />
            <span className="text-sm font-semibold">AI Assistant</span>
          </div>

          <p className="text-xs leading-5 text-gray-400">
            Discover potential customers with AI-powered lead generation.
          </p>

          <span className="mt-3 inline-block rounded-full bg-blue-500/20 px-3 py-1 text-xs text-blue-400">
            Coming Soon
          </span>
        </div>
      </aside>
    </>
  );
}
