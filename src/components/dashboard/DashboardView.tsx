import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Dumbbell, Flame, Utensils, BarChart3 } from "lucide-react";
import { ResepTab } from "./tabs/ResepTab";
import { TemukanTab } from "./tabs/TemukanTab";
import { ProgramTab } from "./tabs/ProgramTab";
import { LaporkanTab } from "./tabs/LaporkanTab";

export type DashboardTab =
  | "program"
  | "latihan"
  | "nutrisi"
  | "laporkan"
  | "saya"
  | "resep"
  | "temukan";

interface DashboardViewProps {
  initialTab?: DashboardTab;
}

export function DashboardView({ initialTab = "program" }: DashboardViewProps) {
  const navigate = useNavigate();
  // Normalize legacy tab names
  const normalizedInitial =
    initialTab === "resep"
      ? "nutrisi"
      : initialTab === "temukan"
        ? "latihan"
        : initialTab === "saya"
          ? "program"
          : initialTab;
  const [activeTab, setActiveTab] = useState<DashboardTab>(normalizedInitial);

  const navItems = [
    { id: "program" as const, label: "Program 30H", icon: Flame },
    { id: "latihan" as const, label: "Latihan", icon: Dumbbell },
    { id: "nutrisi" as const, label: "Nutrisi Diet", icon: Utensils },
    { id: "laporkan" as const, label: "Progres BB", icon: BarChart3 },
  ];

  return (
    <div className="w-full max-w-3xl lg:max-w-none mx-auto flex flex-col justify-between">
      {/* Sub-tab Switcher (Mobile & Desktop) */}
      <div className="flex items-center sm:justify-center gap-1 overflow-x-auto scrollbar-none p-1.5 mb-5 bg-[#F7F7F7] rounded-2xl sm:rounded-full border border-[#EDEDED] w-full sm:w-fit sm:mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id ||
            (item.id === "latihan" && activeTab === "temukan") ||
            (item.id === "nutrisi" && activeTab === "resep");
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl sm:rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                isActive
                  ? "bg-white text-[#5A8F6E] shadow-xs"
                  : "text-[#8A8A8A] hover:text-[#1A1A1A]"
              }`}
            >
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Tab Content Display */}
      <div className="flex-1 w-full">
        {activeTab === "program" && (
          <ProgramTab
            onGoToSaya={() => void navigate({ to: "/profile" })}
            onGoToLatihan={() => setActiveTab("latihan")}
          />
        )}
        {(activeTab === "latihan" || activeTab === "temukan") && <TemukanTab />}
        {(activeTab === "nutrisi" || activeTab === "resep") && (
          <ResepTab
            onSelectDayAction={() => {
              setActiveTab("program");
            }}
          />
        )}
        {activeTab === "laporkan" && <LaporkanTab />}
      </div>
    </div>
  );
}
