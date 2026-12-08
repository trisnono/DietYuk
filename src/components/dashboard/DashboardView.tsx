import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Bot, Dumbbell, Flame, Sparkles, Utensils, BarChart3, User } from "lucide-react";
import { ResepTab } from "./tabs/ResepTab";
import { TemukanTab } from "./tabs/TemukanTab";
import { ProgramTab } from "./tabs/ProgramTab";
import { LaporkanTab } from "./tabs/LaporkanTab";
import { SayaTab } from "./tabs/SayaTab";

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
  // Normalize legacy tab names
  const normalizedInitial =
    initialTab === "resep" ? "nutrisi" : initialTab === "temukan" ? "latihan" : initialTab;
  const [activeTab, setActiveTab] = useState<DashboardTab>(normalizedInitial);

  const navItems = [
    { id: "program" as const, label: "Program 30H", icon: Flame },
    { id: "latihan" as const, label: "Latihan", icon: Dumbbell },
    { id: "nutrisi" as const, label: "Nutrisi Diet", icon: Utensils },
    { id: "laporkan" as const, label: "Progres BB", icon: BarChart3 },
    { id: "saya" as const, label: "Saya", icon: User },
  ];

  return (
    <div className="w-full max-w-3xl lg:max-w-none mx-auto flex flex-col justify-between pb-20 sm:pb-0">
      {/* Tablet & Desktop Tabs Header */}
      <div className="hidden sm:flex flex-wrap items-center justify-center gap-1 p-1.5 mb-6 bg-[#F4F4F5] rounded-2xl sm:rounded-full border border-neutral-200/80 shadow-xs w-fit mx-auto">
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
              className={`flex items-center gap-2 px-3.5 md:px-5 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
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
        {activeTab === "program" && (
          <ProgramTab
            onGoToSaya={() => setActiveTab("saya")}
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
        {activeTab === "saya" && <SayaTab />}
      </div>

      {/* Floating Tanya Yukie AI Button */}
      <Link
        to="/yukie"
        aria-label="Tanya Yukie AI"
        className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-30 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#5A8F6E] hover:bg-[#4B785D] text-white text-xs font-bold shadow-lg shadow-[#5A8F6E]/25 border border-white/20 transition active:scale-95"
      >
        <Bot className="w-4 h-4 stroke-[2]" />
        <span>Tanya Yukie AI</span>
        <Sparkles className="w-3.5 h-3.5 text-emerald-100" />
      </Link>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Aplikasi DietYuk"
        className="sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EDEDED] px-2 py-1.5 pb-[max(env(safe-area-inset-bottom),0.6rem)] shadow-lg"
      >
        <ul className="grid grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id ||
              (item.id === "latihan" && activeTab === "temukan") ||
              (item.id === "nutrisi" && activeTab === "resep");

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
