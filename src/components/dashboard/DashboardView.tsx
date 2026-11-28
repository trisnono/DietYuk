import { useState } from "react";
import { Utensils, Compass, Zap, BarChart3, User } from "lucide-react";
import { ResepTab } from "./tabs/ResepTab";
import { TemukanTab } from "./tabs/TemukanTab";
import { ProgramTab } from "./tabs/ProgramTab";
import { LaporkanTab } from "./tabs/LaporkanTab";
import { SayaTab } from "./tabs/SayaTab";

export type DashboardTab = "resep" | "temukan" | "program" | "laporkan" | "saya";

interface DashboardViewProps {
  initialTab?: DashboardTab;
}

export function DashboardView({ initialTab = "program" }: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);

  const navItems = [
    { id: "resep" as const, label: "Resep", icon: Utensils },
    { id: "temukan" as const, label: "Temukan", icon: Compass },
    { id: "program" as const, label: "Program", icon: Zap },
    { id: "laporkan" as const, label: "Laporkan", icon: BarChart3 },
    { id: "saya" as const, label: "Saya", icon: User },
  ];

  return (
    <div className="w-full max-w-xl mx-auto min-h-dvh flex flex-col justify-between">
      {/* Desktop Tabs Header (visible on larger screens for easy tab switching) */}
      <div className="hidden sm:flex items-center justify-center p-1.5 mb-6 bg-[#F4F4F5] rounded-full border border-neutral-200/80 shadow-xs">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold transition-all ${
                isActive
                  ? "bg-white text-[#1A1A1A] shadow-xs"
                  : "text-neutral-500 hover:text-neutral-800"
              }`}
            >
              <Icon className="w-4 h-4 stroke-[2]" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main Tab Content Display */}
      <div className="flex-1 w-full">
        {activeTab === "resep" && (
          <ResepTab
            onSelectDayAction={(day) => {
              setActiveTab("program");
            }}
          />
        )}
        {activeTab === "temukan" && <TemukanTab />}
        {activeTab === "program" && (
          <ProgramTab
            onGoToSaya={() => setActiveTab("saya")}
          />
        )}
        {activeTab === "laporkan" && <LaporkanTab />}
        {activeTab === "saya" && <SayaTab />}
      </div>

      {/* Mobile Bottom Navigation (Matching reference screenshots exactly) */}
      <nav
        aria-label="Navigasi Aplikasi DietYuk"
        className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EDEDED] px-2 py-1.5 pb-[max(env(safe-area-inset-bottom),0.6rem)] shadow-lg sm:max-w-xl sm:mx-auto sm:rounded-t-3xl sm:border-x"
      >
        <ul className="grid grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <li key={item.id} className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (typeof window !== "undefined") {
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }
                  }}
                  className={`w-full py-1.5 flex flex-col items-center justify-center gap-1 transition-all group ${
                    isActive ? "text-[#1A1A1A]" : "text-neutral-400 hover:text-neutral-600"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 transition-transform duration-200 ${
                      isActive
                        ? "stroke-[2.5] scale-105 text-[#1A1A1A]"
                        : "stroke-[1.75] group-hover:scale-105 text-neutral-400"
                    }`}
                  />
                  <span
                    className={`text-[11px] leading-none transition-colors ${
                      isActive ? "font-bold text-[#1A1A1A]" : "font-medium text-neutral-400"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
