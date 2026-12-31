
"use client";

import { Menu, Bell, Search, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type HeaderProps = {
  onMenuClick: () => void;
  title?: string;
  subtitle?: string;
};

export default function Header({
  onMenuClick,
  title = "Dashboard",
  subtitle = "Welcome back! Here's your overview.",
}: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-white/10 bg-[#0d1322] px-5 md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="text-gray-400 hover:text-white lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-white">
            {title}
          </h2>
          <p className="text-xs text-gray-500">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="hidden rounded-lg border border-white/10 p-2 text-gray-400 hover:bg-white/5 sm:block">
          <Search size={19} />
        </button>

        <button className="relative text-gray-400 hover:text-white">
          <Bell size={21} />
          <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-blue-500" />
        </button>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white">
          W
        </div>

        <button
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
}
