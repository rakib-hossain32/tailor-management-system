import { AlertTriangle, Phone } from "lucide-react";
import { sendProblemNote } from "@/app/(worker)/worker/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

/**
 * "সমস্যা জানান" — one textarea, one button, note lands on the
 * manager's tasks board. Call button uses the real shop number
 * from settings (never a placeholder); hidden when unset.
 */
export async function ProblemNoteForm({
  taskId,
  shopPhone,
}: {
  taskId: string;
  shopPhone: string;
}) {
  const locale = await getLocale();
  const t = makeDt(locale);
  const tel = shopPhone.replace(/[^\d+]/g, "");
  return (
    <section className="paper-card p-5">
      <h2 className="flex items-center gap-2 text-[19px] font-semibold">
        <AlertTriangle className="size-5 text-chalk" />
        {t("সমস্যা জানান")}
      </h2>
      <p className="mt-1 text-[15px] text-ink-3">
        {t("কাপড় কম, মাপে গরমিল বা অন্য সমস্যা হলে লিখে পাঠান — ম্যানেজার কাজের বোর্ডে দেখতে পাবেন।")}
      </p>
      <form action={sendProblemNote} className="mt-3 space-y-2.5">
        <input type="hidden" name="id" value={taskId} />
        <label className="sr-only" htmlFor={`problem-${taskId}`}>
          {t("সমস্যার বিবরণ")}
        </label>
        <textarea
          id={`problem-${taskId}`}
          name="note"
          required
          minLength={3}
          rows={3}
          placeholder={t("যেমন: কাপড় এক গজ কম আছে…")}
          className="w-full rounded-md border border-ink/20 bg-white px-3.5 py-3 text-[16px] outline-none focus:border-gold-dark focus:ring-2 focus:ring-gold/40"
        />
        <div className="flex flex-col gap-2 sm:flex-row">
          <SubmitButton pendingText={t("পাঠানো হচ্ছে…")} className="h-12 flex-1 text-[16px] font-semibold">
            {t("ম্যানেজারকে পাঠান")}
          </SubmitButton>
          {tel && (
            <Button asChild variant="outline" className="h-12 flex-1 text-[16px]">
              <a href={`tel:${tel}`}>
                <Phone className="size-5" />
                {t("দোকানে কল")} <span className="num">{digits(locale, shopPhone)}</span>
              </a>
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}
