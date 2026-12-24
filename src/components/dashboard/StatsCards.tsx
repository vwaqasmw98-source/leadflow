
import { LucideIcon } from "lucide-react";

type Stat = {
  title: string;
  value: string | number;
  icon: LucideIcon;
};

type StatsCardsProps = {
  stats: Stat[];
};

export default function StatsCards({ stats }: StatsCardsProps) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

              <div className="rounded-xl bg-blue-500/10 p-2 text-blue-400">
                <Icon size={20} />
              </div>
            </div>

            <h3 className="mt-5 text-3xl font-bold">
              {stat.value}
            </h3>

            <p className="mt-2 text-xs text-gray-500">
              Live dashboard data
            </p>
          </div>
        );
      })}
    </div>
  );
}
