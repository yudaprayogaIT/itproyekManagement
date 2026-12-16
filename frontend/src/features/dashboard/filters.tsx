"use client";

import { useState } from "react";
import { CalendarDays, Users } from "lucide-react";

export function DashboardFilters({ period, team }: { period: string; team: string }) {
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [selectedTeam, setSelectedTeam] = useState("all");
  return <div className="flex flex-wrap items-center gap-2" aria-describedby="filter-note">
    <label className="relative flex items-center gap-2 rounded-full bg-surface px-3 py-2 text-xs font-semibold shadow-sm">
      <CalendarDays aria-hidden="true" className="size-4 text-teal" /><span>Periode</span>
      <select aria-label="Filter periode" className="max-w-[145px] bg-transparent text-xs font-semibold outline-none" value={selectedPeriod} onChange={(event) => setSelectedPeriod(event.target.value)}>
        <option value="all">Semua</option><option value="fixture">{period}</option>
      </select>
    </label>
    <label className="relative flex items-center gap-2 rounded-full bg-surface px-3 py-2 text-xs font-semibold shadow-sm">
      <Users aria-hidden="true" className="size-4 text-teal" /><span>Tim</span>
      <select aria-label="Filter tim" className="max-w-[150px] bg-transparent text-xs font-semibold outline-none" value={selectedTeam} onChange={(event) => setSelectedTeam(event.target.value)}>
        <option value="all">Semua</option><option value="fixture">{team}</option>
      </select>
    </label>
    <span id="filter-note" className="sr-only">Fixture pratinjau hanya memuat satu periode dan satu tim, sehingga pilihan Semua dan pilihan spesifik menampilkan data yang sama.</span>
  </div>;
}
