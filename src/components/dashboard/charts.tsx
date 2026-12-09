"use client";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function TrendChart({ data }: { data: { date: string; registrations: number }[] }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Registrations over the last 30 days">
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-line)" stopOpacity={0.35} /><stop offset="100%" stopColor="var(--chart-line)" stopOpacity={0} /></linearGradient></defs>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tick={{ fontSize: 11, fill: "var(--chart-tick)" }} interval={4} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--chart-tick)" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-hi)", border: "1px solid var(--chart-grid)", borderRadius: 12, color: "var(--color-slate-900)" }} labelStyle={{ color: "var(--chart-tick)" }} itemStyle={{ color: "var(--color-slate-900)" }} cursor={{ fill: "rgba(99,102,241,.08)" }} />
          <Area type="monotone" dataKey="registrations" stroke="var(--chart-line)" strokeWidth={2} fill="url(#g)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

const PALETTE = ["#a855f7", "#ff6b6b", "#ff9f43", "#ec4899", "#facc15", "#22c55e", "#7c3aed", "#fb7185"];

export function BarsChart({ data, dataKey = "registrations", nameKey = "title" }: { data: Record<string, unknown>[]; dataKey?: string; nameKey?: string }) {
  return (
    <div className="h-64 w-full" role="img" aria-label="Registrations per item">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ left: -20, right: 8, top: 8 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey={nameKey} tick={{ fontSize: 11, fill: "var(--chart-tick)" }} tickFormatter={(s: string) => (s.length > 12 ? s.slice(0, 11) + "…" : s)} tickLine={false} axisLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "var(--chart-tick)" }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{ background: "var(--surface-hi)", border: "1px solid var(--chart-grid)", borderRadius: 12, color: "var(--color-slate-900)" }} labelStyle={{ color: "var(--chart-tick)" }} itemStyle={{ color: "var(--color-slate-900)" }} cursor={{ fill: "rgba(99,102,241,.08)" }} />
          <Bar dataKey={dataKey} fill="var(--chart-bar)" radius={[6, 6, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Tiny inline trend line for KPI tiles (no axes, no tooltip). */
export function Sparkline({ data, color = "#a855f7" }: { data: number[]; color?: string }) {
  const id = `sp${color.replace("#", "")}`;
  return (
    <div className="h-12 w-full" aria-hidden>
      <ResponsiveContainer>
        <AreaChart data={data.map((v, i) => ({ i, v }))} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.45} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#${id})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
