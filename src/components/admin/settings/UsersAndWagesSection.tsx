import Link from "next/link";
import { Banknote, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { User } from "@/db/schema";
import { toBnDigits } from "@/lib/units";

const ROLE_BN: Record<string, string> = {
  owner: "মালিক",
  manager: "ম্যানেজার",
  reception: "রিসেপশন",
  master: "মাস্টার",
};

const STAGE_BN: Record<string, string> = {
  cutting: "কাটিং",
  stitching: "সেলাই",
  finishing: "ফিনিশিং",
  buttoning: "বোতাম",
  alteration: "সংশোধন",
};

export interface WageRateRow {
  worker: string;
  stage: string;
  rate: string;
}

/** ব্যবহারকারী ও ভূমিকা + গড় মজুরি রেট — read-only summaries with edit links. */
export function UsersAndWagesSection({
  userRows,
  wageRows,
}: {
  userRows: User[];
  wageRows: WageRateRow[];
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card id="settings-users" className="scroll-mt-24">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="size-5 text-gold-dark" aria-hidden />
            ব্যবহারকারী ও ভূমিকা
          </CardTitle>
          <CardDescription>
            কে কোন কাজ করতে পারবে, তা ভূমিকা অনুযায়ী ঠিক হয়।
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ul className="divide-y divide-ink/8">
            {userRows.map((u) => (
              <li key={u.id} className="flex items-center gap-3 py-2.5 text-[15px]">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold-light text-[15px] font-semibold text-gold-dark">
                  {u.name.charAt(0)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{u.name}</span>
                  <span className="num block text-[13px] text-stone">
                    {toBnDigits(u.phone.replace("+88", ""))}
                  </span>
                </span>
                <Badge variant="outline">{ROLE_BN[u.role] ?? u.role}</Badge>
                <Badge variant={u.isActive ? "success" : "secondary"}>
                  {u.isActive ? "সক্রিয়" : "নিষ্ক্রিয়"}
                </Badge>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" size="lg">
            <Link href="/admin/manage?resource=users">ব্যবহারকারী বদলান →</Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Banknote className="size-5 text-gold-dark" aria-hidden />
            কারিগরের গড় মজুরি রেট
          </CardTitle>
          <CardDescription>
            এখন পর্যন্ত দেওয়া কাজের হিসাব থেকে গড় — শুধু দেখার জন্য।
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-1.5 text-[15px]">
            {wageRows.map((w) => (
              <li
                key={`${w.worker}-${w.stage}`}
                className="flex justify-between gap-3 border-b border-dashed border-stone/40 pb-1.5"
              >
                <span>
                  {w.worker} · {STAGE_BN[w.stage] ?? w.stage}
                </span>
                <span className="num">৳{toBnDigits(Math.round(Number(w.rate)).toLocaleString("en-US"))}</span>
              </li>
            ))}
            {wageRows.length === 0 && <li className="text-stone">কোনো রেকর্ড নেই।</li>}
          </ul>
          <Button asChild variant="outline" size="lg" className="mt-4">
            <Link href="/admin/workers/payroll">কারিগরের মজুরি দেখুন →</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
