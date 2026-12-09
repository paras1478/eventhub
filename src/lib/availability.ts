// Pure helpers for seat availability (usable on server and client).
export type TicketAvail = { id: string; name: string; description: string | null; quantity: number; price: number; taken: number; remaining: number; soldOut: boolean };

export type EventAvailability = {
  tickets: TicketAvail[];
  totalTaken: number;
  totalRemaining: number | null; // null = no overall cap beyond ticket quantities (sum shown instead)
  open: boolean;
  reason: string | null; // why registration is closed
};

type Input = {
  status: string;
  registrationClosed: boolean;
  registrationStartsAt: Date | null;
  registrationEndsAt: Date | null;
  endAt: Date;
  maxRegistrations: number | null;
  tickets: { id: string; name: string; description: string | null; quantity: number; price?: number }[];
  counts: Record<string, number>; // confirmed registrations per ticket id
};

export function computeAvailability(e: Input, now = new Date()): EventAvailability {
  const totalTaken = Object.values(e.counts).reduce((a, b) => a + b, 0);
  const sumQty = e.tickets.reduce((a, t) => a + t.quantity, 0);
  const cap = e.maxRegistrations != null ? Math.min(e.maxRegistrations, sumQty) : sumQty;
  const totalRemaining = Math.max(0, cap - totalTaken);

  const tickets = e.tickets.map((t) => {
    const taken = e.counts[t.id] ?? 0;
    const remaining = Math.max(0, Math.min(t.quantity - taken, totalRemaining));
    return { ...t, price: t.price ?? 0, taken, remaining, soldOut: remaining === 0 };
  });

  let reason: string | null = null;
  const end = e.registrationEndsAt ?? e.endAt;
  if (e.status !== "PUBLISHED") reason = "This event is not accepting registrations.";
  else if (e.registrationClosed) reason = "Registrations are closed by the organizer.";
  else if (e.tickets.length === 0) reason = "Registration has not been set up yet.";
  else if (e.registrationStartsAt && now < e.registrationStartsAt) reason = "Registration has not opened yet.";
  else if (now > end) reason = "The registration deadline has passed.";
  else if (totalRemaining === 0) reason = "This event is sold out.";

  return { tickets, totalTaken, totalRemaining, open: reason === null, reason };
}
