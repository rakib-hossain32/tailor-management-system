import { getPinnedMeasurementSchemas } from "@/server/repositories/measurement-schema";
import { viewFields } from "@/server/repositories/views";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, garmentTypes, measurementProfiles, measurementSets } from "@/db/schema";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput, LiveSelectFilter } from "@/components/admin/LiveFilters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dateBn, daysUntil } from "@/lib/format";
import { normalizeDigits, toBnDigits } from "@/lib/units";
import { formatMeasurement } from "@/lib/units";
import { flattenFields, type MeasurementSchema } from "@/lib/measurements";

export const dynamic = "force-dynamic";

const SOURCE_BN: Record<string, string> = {
  in_store: "দোকানে মাপা",
  reused: "পুরনো মাপ",
  fit_adjusted: "ফিট-কারেকশন",
  from_garment: "পোশাক থেকে",
  self_reported: "স্ব-মাপ (অযাচাইকৃত)",
  remote_assisted: "ভিডিও কল",
  standard_size: "স্ট্যান্ডার্ড সাইজ",
};

const SIZE_CHARTS: Record<string, { label: string; values: Record<string, number> }[]> = {
  shirt: [
    { label: "S", values: { chest: 94, length: 70, shoulder: 42, sleeve: 59, neck: 38 } },
    { label: "M", values: { chest: 102, length: 72, shoulder: 44, sleeve: 60, neck: 39 } },
    { label: "L", values: { chest: 110, length: 74, shoulder: 46, sleeve: 61, neck: 40 } },
    { label: "XL", values: { chest: 118, length: 76, shoulder: 48, sleeve: 62, neck: 41 } },
    { label: "XXL", values: { chest: 126, length: 78, shoulder: 50, sleeve: 63, neck: 42 } },
  ],
  pant: [
    { label: "30", values: { waist: 76, hip: 96, length: 100, bottom: 40 } },
    { label: "32", values: { waist: 81, hip: 101, length: 101, bottom: 41 } },
    { label: "34", values: { waist: 86, hip: 106, length: 102, bottom: 42 } },
    { label: "36", values: { waist: 91, hip: 111, length: 103, bottom: 43 } },
    { label: "38", values: { waist: 97, hip: 117, length: 104, bottom: 44 } },
  ],
};

async function loadMeasurementIndex() {
  const [garmentRows, profileRows] = await Promise.all([
    db.select().from(garmentTypes).orderBy(asc(garmentTypes.sortOrder)),
    db.select().from(measurementProfiles).orderBy(asc(measurementProfiles.displayName)),
  ]);
  const garmentById = new Map(garmentRows.map((g) => [g.id, g]));

  const sets = await db
    .select({ s: viewFields(measurementSets), p: viewFields(measurementProfiles), c: viewFields(customers) })
    .from(measurementSets)
    .innerJoin(measurementProfiles, eq(measurementSets.profileId, measurementProfiles.id))
    .innerJoin(customers, eq(measurementProfiles.customerId, customers.id))
    .orderBy(desc(measurementSets.measuredAt))
    .limit(200);
  const schemaById = await getPinnedMeasurementSchemas(sets.map((row) => row.s));
  return { garmentRows, profileRows, garmentById, sets, schemaById, now: Date.now() };
}

export default async function MeasurementsIndexPage({
  searchParams,
}: {
  searchParams: Promise<{ garment?: string; stale?: string; q?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;

  const { garmentRows, profileRows, garmentById, sets, schemaById, now } = await loadMeasurementIndex();

  const q = (sp.q ?? "").trim();
  const qNorm = normalizeDigits(q).toLowerCase();
  const filtered = sets.filter((r) => {
    if (q) {
      const hay = [r.c.name, r.p.displayName, r.c.phone ?? "", garmentById.get(r.s.garmentTypeId)?.nameBn ?? ""]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(qNorm) && !normalizeDigits(r.c.phone ?? "").includes(qNorm)) return false;
    }
    if (sp.garment && sp.garment !== "all" && r.s.garmentTypeId !== sp.garment) return false;
    if (sp.stale === "1") {
      const age = (now - new Date(r.s.measuredAt).getTime()) / 86_400_000;
      if (age < 365) return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="কাস্টমার সেবা"
        title="সবার মাপের খাতা"
        sub="সবার মাপ এক জায়গায়। মাপ কখনো বদলানো হয় না — নতুন মাপ মানে নতুন সংস্করণ, পুরনোটা ইতিহাসে থাকে। নাম দিয়ে খুঁজে কার্ড ছাপুন।"
        actions={
          <Button asChild variant="outline">
            <Link href="/admin/start">নতুন মাপ নিন</Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[220px] flex-1">
              <LiveSearchInput
                value={q}
                params={{
                  ...(sp.garment ? { garment: sp.garment } : {}),
                  ...(sp.stale ? { stale: sp.stale } : {}),
                }}
                placeholder="কাস্টমারের নাম বা ফোন দিয়ে খুঁজুন…"
              />
            </div>
            <div className="w-[220px]">
              <LiveSelectFilter
                param="garment"
                value={sp.garment ?? "all"}
                params={{ ...(sp.stale ? { stale: sp.stale } : {}), ...(q ? { q } : {}) }}
                options={[
                  { value: "all", label: "সব পোশাক" },
                  ...garmentRows.map((g) => ({ value: g.id, label: g.nameBn })),
                ]}
                ariaLabel="পোশাক ফিল্টার"
                placeholder="সব পোশাক"
              />
            </div>
            <div className="w-[220px]">
              <LiveSelectFilter
                param="stale"
                value={sp.stale ?? "all"}
                params={{ ...(sp.garment ? { garment: sp.garment } : {}), ...(q ? { q } : {}) }}
                options={[
                  { value: "all", label: "সব সময়ের মাপ" },
                  { value: "1", label: "১ বছরের বেশি পুরনো" },
                ]}
                ariaLabel="বয়স ফিল্টার"
                placeholder="সব বয়সের মাপ"
              />
            </div>
            <Button asChild type="button" variant="outline">
              <Link href="/admin/measurements">রিসেট</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>সাম্প্রতিক মাপ <span className="num text-stone">({toBnDigits(filtered.length)}টি)</span></CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <Empty>
              {q
                ? `“${q}” দিয়ে কোনো মাপ পাওয়া যায়নি।`
                : "এখনো কোনো মাপ নেওয়া হয়নি। নতুন অর্ডার শুরু করলেই মাপের ধাপ আসবে।"}
            </Empty>
          ) : (
            <ul className="divide-y divide-ink/6">
              {filtered.map(({ s, p, c }) => {
                const g = garmentById.get(s.garmentTypeId);
                const schema = schemaById.get(s.garmentSchemaVersionId)?.measurementSchema as unknown as MeasurementSchema | undefined;
                const brief = flattenFields(schema).slice(0, 4);
                const age = daysUntil(s.measuredAt);
                const stale = age !== null && Math.abs(age) > 365;
                return (
                  <li key={s.id} className="flex items-start gap-3 py-3.5">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                      {c.name.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/customers/${c.id}?tab=measurements`}
                          className="font-medium underline-offset-4 hover:underline"
                        >
                          {c.name}
                        </Link>
                        <Badge variant="outline">{g?.nameBn ?? "পোশাক"}</Badge>
                        <Badge variant={s.isCurrent ? "default" : "outline"} className="num">
                          সংস্করণ {toBnDigits(s.version)}
                          {s.isCurrent ? " · চলতি" : ""}
                        </Badge>
                        {s.verified ? (
                          <Badge variant="success">যাচাই করা</Badge>
                        ) : stale ? (
                          <Badge variant="destructive">পুরনো — আবার মাপুন</Badge>
                        ) : (
                          <Badge variant="gold">যাচাই বাকি</Badge>
                        )}
                      </div>
                      <p className="num mt-0.5 text-[13.5px] text-ink-3">
                        প্রোফাইল: {p.displayName} · {toBnDigits(dateBn(s.measuredAt))} ·{" "}
                        {SOURCE_BN[s.source] ?? s.source}
                      </p>
                      <p className="num mt-0.5 text-[13.5px] text-ink-3">
                        {brief
                          .map(
                            (f) =>
                              `${f.label_bn} ${toBnDigits(formatMeasurement((s.values as Record<string, number>)?.[f.key], "inch"))}`,
                          )
                          .join(" · ")}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline" className="min-h-10 shrink-0">
                      <a href={`/api/v1/admin/measurements/${s.id}/card`} download>
                        কার্ড PDF
                      </a>
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>স্ট্যান্ডার্ড সাইজ চার্ট</CardTitle>
          <CardDescription>
            সাধারণ মাপের ধারণা পেতে — মোট প্রোফাইল <span className="num">{toBnDigits(profileRows.length)}টি</span>। আসল অর্ডারে সবসময় কাস্টমারের নিজের মাপই ব্যবহার করুন।
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 md:grid-cols-2">
          {Object.entries(SIZE_CHARTS).map(([code, sizes]) => {
            const g = garmentRows.find((x) => x.code === code);
            const schema = g?.measurementSchema as unknown as MeasurementSchema | undefined;
            const fields = flattenFields(schema);
            return (
              <div key={code}>
                <h3 className="mb-2 text-[18px] font-medium">{g?.nameBn ?? code}</h3>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>সাইজ</TableHead>
                      {fields.slice(0, 5).map((f) => (
                        <TableHead key={f.key}>{f.label_bn}</TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sizes.map((s) => (
                      <TableRow key={s.label}>
                        <TableCell className="code font-medium">{s.label}</TableCell>
                        {fields.slice(0, 5).map((f) => (
                          <TableCell key={f.key} className="num text-ink-3">
                            {s.values[f.key] ? toBnDigits(formatMeasurement(s.values[f.key], "inch")) : "—"}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
