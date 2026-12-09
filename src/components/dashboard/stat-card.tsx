import { BarChart3, CalendarDays, Sparkles, Ticket, Users, Zap } from "lucide-react";
import { Card } from "@/components/ui";

// Every stat gets its own colour (picked from the label so it stays stable between renders).
const TONES = [
  { grad: "from-purple-500 to-fuchsia-500", tint: "from-purple-500/15", glow: "shadow-purple-500/35", Icon: CalendarDays },
  { grad: "from-[#ff6b6b] to-[#ff9f43]", tint: "from-[#ff6b6b]/15", glow: "shadow-[#ff6b6b]/35", Icon: Ticket },
  { grad: "from-[#ff9f43] to-[#facc15]", tint: "from-[#ff9f43]/15", glow: "shadow-[#ff9f43]/35", Icon: Zap },
  { grad: "from-pink-500 to-rose-500", tint: "from-pink-500/15", glow: "shadow-pink-500/35", Icon: Sparkles },
  { grad: "from-green-400 to-emerald-500", tint: "from-green-500/15", glow: "shadow-green-500/35", Icon: Users },
  { grad: "from-violet-500 to-purple-400", tint: "from-violet-500/15", glow: "shadow-violet-500/35", Icon: BarChart3 },
] as const;
const toneFor = (label: string) => TONES[[...label].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];

export function StatCard({ label, value, hint, icon }: { label: string; value: React.ReactNode; hint?: string; icon?: React.ReactNode }) {
  const t = toneFor(label);
  return (
    <Card className={`group relative overflow-hidden bg-gradient-to-br ${t.tint} to-transparent p-5 transition duration-200 hover:-translate-y-0.5`}>
      <span className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${t.grad}`} />
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <span className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${t.grad} text-white shadow-lg ${t.glow}`}>{icon ?? <t.Icon className="h-5 w-5" />}</span>
      </div>
      <p className={`mt-3 bg-gradient-to-r ${t.grad} bg-clip-text text-4xl font-bold text-transparent`}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </Card>
  );
}
