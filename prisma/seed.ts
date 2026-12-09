// Development seed. Categories are always needed; demo accounts are skipped in production.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const CATEGORIES = ["Technology", "Business", "Education", "Music & Arts", "Sports", "Community", "Health & Wellness", "Workshop"];

async function main() {
  for (const name of CATEGORIES) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
    await db.eventCategory.upsert({ where: { slug }, update: {}, create: { name, slug } });
  }
  if (process.env.NODE_ENV === "production") return console.log("Categories seeded.");

  const adminPw = await bcrypt.hash(process.env.SEED_ADMIN_PASSWORD || "Admin@12345", 12);
  await db.user.upsert({
    where: { email: "admin@eventhub.local" }, update: {},
    create: { email: "admin@eventhub.local", name: "Platform Admin", role: "PLATFORM_ADMIN", passwordHash: adminPw },
  });

  const orgPw = await bcrypt.hash("Demo@12345", 12);
  const user = await db.user.upsert({
    where: { email: "demo@techclub.dev" }, update: {},
    create: {
      email: "demo@techclub.dev", name: "Riya Sharma", passwordHash: orgPw, role: "ORG_ADMIN",
      organization: { create: { name: "Tech Club India", email: "demo@techclub.dev", phone: "+91 98765 43210",
        description: "A student-run community organising workshops and hackathons.", website: "https://example.com" } },
    },
  });
  const cat = await db.eventCategory.findUnique({ where: { slug: "technology" } });
  if (!(await db.event.findUnique({ where: { slug: "techfest-2027" } }))) {
    const start = new Date(Date.now() + 30 * 86_400_000); start.setHours(10, 0, 0, 0);
    const end = new Date(start.getTime() + 8 * 3_600_000);
    await db.event.create({
      data: {
        organizationId: user.organizationId!, categoryId: cat?.id, title: "TechFest 2027", slug: "techfest-2027",
        shortDescription: "A one-day festival of talks, workshops and a mini hackathon.",
        description: "Join 500+ students and professionals for TechFest 2027 — talks, workshops and a live hackathon.",
        startAt: start, endAt: end, mode: "OFFLINE", venue: "Innovation Hall", address: "12 MG Road", city: "Bengaluru", state: "Karnataka", country: "India",
        organizerName: "Tech Club India", contactEmail: "demo@techclub.dev", status: "PUBLISHED", maxRegistrations: 150,
        registrationEndsAt: new Date(start.getTime() - 86_400_000),
        page: {
          template: "modern", theme: { primary: "#4f46e5", accent: "#7c3aed", font: "sans", mode: "light" },
          heroHeading: "Build. Learn. Ship.", heroSubheading: "One day. Fifty speakers. Zero fluff.",
          highlights: ["12 expert-led workshops", "24-hour-style mini hackathon", "Free lunch & swag", "Networking with 40+ companies"],
          sections: [
            { id: "s1", type: "about", title: "About the Event", body: "TechFest brings builders together for a day of learning and showcasing projects.", items: [] },
            { id: "s2", type: "schedule", title: "Schedule", body: "", items: [
              { title: "Registration & breakfast", subtitle: "09:30", text: "", imageUrl: "", link: "" },
              { title: "Keynote", subtitle: "10:30", text: "The future of developer tooling.", imageUrl: "", link: "" },
              { title: "Hackathon kickoff", subtitle: "13:00", text: "Teams form and start building.", imageUrl: "", link: "" } ] },
            { id: "s3", type: "faqs", title: "FAQs", body: "", items: [
              { title: "Is it free?", subtitle: "", text: "Yes, all tickets are free.", imageUrl: "", link: "" } ] },
            { id: "s4", type: "contact", title: "Contact", body: "Questions? Email demo@techclub.dev", items: [] },
          ],
        },
        ticketCategories: { create: [
          { name: "General", description: "Open to everyone", quantity: 100, sortOrder: 0 },
          { name: "Student Pass", description: "Valid student ID required", quantity: 40, sortOrder: 1 },
          { name: "VIP", description: "Front-row seats", quantity: 10, sortOrder: 2 } ] },
        formFields: { create: [
          { key: "full_name", label: "Full name", type: "TEXT", required: true, locked: true, sortOrder: 0 },
          { key: "email", label: "Email address", type: "EMAIL", required: true, locked: true, sortOrder: 1 },
          { key: "phone", label: "Phone number", type: "PHONE", required: true, sortOrder: 2 },
          { key: "college", label: "College / University", type: "TEXT", required: false, sortOrder: 3 },
          { key: "year_of_study", label: "Year of study", type: "SELECT", required: false, options: ["1st year", "2nd year", "3rd year", "4th year"], sortOrder: 4 } ] },
      },
    });
  }
  console.log("Seeded. Org login: demo@techclub.dev / Demo@12345 · Admin: admin@eventhub.local / Admin@12345");
}
main().finally(() => db.$disconnect());
