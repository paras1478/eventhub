import { route, parseBody } from "@/lib/api";
import { requireOrgUser } from "@/lib/auth";
import { formFieldsSchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { getOwnedEvent } from "@/lib/events";
import { hasOptions, type FieldTypeName } from "@/lib/forms";

export const PUT = route(async (req, { params }) => {
  const u = await requireOrgUser();
  const ev = await getOwnedEvent((await params).id, u.organizationId);
  const { fields } = await parseBody(req, formFieldsSchema);

  await db.$transaction(async (tx) => {
    await tx.formField.deleteMany({ where: { eventId: ev.id } });
    await tx.formField.createMany({
      data: fields.map((f, i) => {
        const locked = f.key === "full_name" || f.key === "email";
        return {
          eventId: ev.id, key: f.key, label: f.label,
          // name/email types and required flag can't be changed: registration depends on them
          type: f.key === "email" ? "EMAIL" : f.key === "full_name" ? "TEXT" : f.type,
          required: locked ? true : f.required,
          placeholder: f.placeholder || null, helpText: f.helpText || null, defaultValue: f.defaultValue || null,
          options: hasOptions(f.type as FieldTypeName) ? f.options ?? [] : undefined,
          validation: f.validation ?? undefined,
          locked, sortOrder: i,
        };
      }),
    });
  });
  return { fields: await db.formField.findMany({ where: { eventId: ev.id }, orderBy: { sortOrder: "asc" } }) };
});
