import { BarChart3, CalendarPlus, GraduationCap, Handshake, Laptop, LayoutTemplate, ListChecks, Mic2, Palette, PartyPopper, Presentation, Rocket, Ticket, Users } from "lucide-react";

export const GRAD = "bg-gradient-to-r from-[#a855f7] to-[#ec4899]";
export const BTN = `glow-btn inline-flex items-center justify-center gap-2 rounded-full ${GRAD} font-semibold text-white`;
export const eyebrow = "text-xs font-semibold uppercase tracking-[0.18em]";

export const highlights = [
  { icon: LayoutTemplate, text: "Custom Event Pages", tone: "from-[#a855f7] to-[#ec4899]" },
  { icon: ListChecks, text: "Smart Registration Forms", tone: "from-[#ec4899] to-[#ff6b6b]" },
  { icon: Ticket, text: "Flexible Ticket Categories", tone: "from-[#ff6b6b] to-[#ff9f43]" },
  { icon: BarChart3, text: "Real-time Analytics", tone: "from-[#ff9f43] to-[#facc15]" },
  { icon: Users, text: "Easy Participant Management", tone: "from-[#a855f7] to-[#ff6b6b]" },
];

export const steps = [
  { icon: CalendarPlus, title: "Create", text: "Add event details, date, venue and media.", tone: "from-[#a855f7] to-[#ec4899]" },
  { icon: Palette, title: "Customize", text: "Design your event page and registration form.", tone: "from-[#ec4899] to-[#ff6b6b]" },
  { icon: Rocket, title: "Publish", text: "Share your link and start collecting registrations.", tone: "from-[#ff6b6b] to-[#ff9f43]" },
];

export const features = [
  { icon: LayoutTemplate, title: "Custom event pages", text: "Pick a template, reorder sections, set colours and fonts, and preview on desktop, tablet and mobile before you publish.", tone: "from-[#a855f7] to-[#ec4899]" },
  { icon: ListChecks, title: "Smart registration forms", text: "Choose exactly what to collect: nine field types, required flags, options and validation, checked again on the server.", tone: "from-[#ec4899] to-[#ff6b6b]" },
  { icon: Ticket, title: "Flexible ticket categories", text: "General, Student, VIP. Each has its own seat count, and registration closes by itself when a category fills up.", tone: "from-[#ff6b6b] to-[#ff9f43]" },
  { icon: BarChart3, title: "Real-time analytics", text: "Registrations over time, seats left per ticket, and one-click CSV export of every answer.", tone: "from-[#ff9f43] to-[#facc15]" },
];

export const audiences = [
  { icon: GraduationCap, label: "Campus clubs", color: "text-purple-400" },
  { icon: Laptop, label: "Tech meetups", color: "text-pink-400" },
  { icon: Presentation, label: "Workshops", color: "text-orange-400" },
  { icon: Mic2, label: "Conferences", color: "text-rose-400" },
  { icon: PartyPopper, label: "College fests", color: "text-yellow-400" },
  { icon: Handshake, label: "Communities", color: "text-fuchsia-400" },
];

export const testimonials = [
  { quote: "We moved from spreadsheets to a live registration page in an afternoon. Seat limits just work.", name: "Aarav M.", role: "Coding club lead" },
  { quote: "The custom form meant we finally collected only what we needed, and the CSV export was ready for the venue team.", name: "Neha K.", role: "Workshop organizer" },
  { quote: "Our fest page looked like it was designed by an agency, and I never touched code.", name: "Rohan S.", role: "Cultural committee" },
];

export const TONES3 = ["from-[#a855f7] to-[#ec4899]", "from-[#ec4899] to-[#ff6b6b]", "from-[#ff6b6b] to-[#ff9f43]", "from-[#ff9f43] to-[#facc15]"];
