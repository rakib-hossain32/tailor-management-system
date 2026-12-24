import "server-only";
import { dateBn, taka, bnNumber as bn, bnTaka as money } from "@/lib/format";
import { statusMeta } from "@/lib/order-status";
import { toBnDigits } from "@/lib/units";
import {
  getFinancialReport,
  type FinancialReport,
  type ReportRange,
} from "@/server/services/financial-report";
import { getShopProfile } from "@/server/services/shop-profile";
import {
  DARK,
  FAINT,
  GRAY,
  HAIR,
  INK,
  drawPrintText,
  drawRule,
  renderDynamicPdf,
} from "./receipt";

/**
 * আয়-খরচের রিপোর্ট PDF — the owner's chosen period as a clean,
 * premium black-and-white document. Figures come from the same
 * getFinancialReport() the report page renders, so print and screen
 * always agree. Shared print rules (see ./receipt): Tiro Bangla,
 * black on white only, exactly one page that grows with content,
 * every string through drawPrintText.
 */

const PAGE_W = 595.3; // A4 width
const MIN_H = 560;


export async function buildFinancialReportPdf(
  range: ReportRange,
): Promise<{ buffer: Buffer; fileName: string }> {
  const [report, shop] = await Promise.all([getFinancialReport(range), getShopProfile()]);
  const buffer = await renderReport(report, shop.nameBn, shop.address, shop.phone);
  return {
    buffer,
    fileName: `আয়-খরচের-রিপোর্ট-${range.from}-থেকে-${range.to}.pdf`,
  };
}

async function renderReport(
  report: FinancialReport,
  shopName: string,
  address: string,
  phone: string,
): Promise<Buffer> {
  const period =
    report.range.from === report.range.to
      ? bn(dateBn(report.range.from))
      : `${bn(dateBn(report.range.from))} — ${bn(dateBn(report.range.to))}`;
  const generated = bn(dateBn(new Date()));

  return renderDynamicPdf({
    width: PAGE_W,
    minHeight: MIN_H,
    draw: (doc, fonts) => {
      const M = 38;
      const W = PAGE_W - M * 2;
      const T = (
        text: string,
        x: number,
        yy: number,
        opts: {
          width: number;
          size: number;
          color: string;
          align?: "left" | "center" | "right";
          lineBreak?: boolean;
          ellipsis?: boolean;
        },
      ) => drawPrintText(doc, fonts, text, x, yy, opts);
      let y = 30;

      // ── Masthead ──────────────────────────────────────────────
      T("আয়-খরচের রিপোর্ট", M, y, { width: W / 2, size: 9, color: GRAY, lineBreak: false });
      T(`তৈরি: ${generated}`, M + W / 2, y, {
        width: W / 2,
        size: 9,
        color: GRAY,
        align: "right",
        lineBreak: false,
      });
      y += 15;
      y = T(shopName, M, y, { width: W, size: 22, color: INK }) + 2;
      const contact = [address, phone ? bn(phone) : ""].filter(Boolean).join("  ·  ");
      if (contact) y = T(contact, M, y, { width: W, size: 9.5, color: GRAY }) + 2;
      y += 4;
      y = drawRule(doc, M, y, W, 1.8, INK) + 10;
      T("সময়কাল", M, y, { width: 90, size: 9, color: GRAY, lineBreak: false });
      T(period, M + 90, y - 3, { width: W - 90, size: 13, color: INK, lineBreak: false });
      y += 22;
      y = drawRule(doc, M, y, W, 0.6, FAINT) + 12;

      // ── Headline figures ──────────────────────────────────────
      const kpis: [string, string, string][] = [
        ["অর্ডারের মোট মূল্য", money(report.orderValue), `${bn(report.orderCount)}টি অর্ডার (বাতিল বাদে)`],
        ["আসা টাকা (আয়)", money(report.income), "কাস্টমারের পরিশোধ"],
        ["খরচ + মজুরি", money(report.expenseTotal + report.wagesTotal), `খরচ ${money(report.expenseTotal)} · মজুরি ${money(report.wagesTotal)}`],
        [report.net >= 0 ? "নিট লাভ (আনুমানিক)" : "নিট ক্ষতি (আনুমানিক)", money(report.net), "আয় − খরচ − মজুরি"],
      ];
      const colW = W / 4;
      kpis.forEach(([label, value, sub], i) => {
        const cx = M + i * colW;
        if (i > 0) {
          doc
            .moveTo(cx - 8, y)
            .lineTo(cx - 8, y + 52)
            .strokeColor(FAINT)
            .lineWidth(0.6)
            .stroke();
        }
        T(label, cx, y, { width: colW - 12, size: 8.5, color: GRAY, lineBreak: false, ellipsis: true });
        T(value, cx, y + 13, { width: colW - 12, size: 16, color: INK, lineBreak: false, ellipsis: true });
        T(sub, cx, y + 36, { width: colW - 12, size: 8, color: GRAY, lineBreak: false, ellipsis: true });
      });
      y += 58;
      y = drawRule(doc, M, y, W, 0.6, FAINT) + 14;

      // ── Two-column breakdowns ─────────────────────────────────
      const colGap = 28;
      const halfW = (W - colGap) / 2;
      const leftX = M;
      const rightX = M + halfW + colGap;

      const section = (
        x: number,
        startY: number,
        title: string,
        rows: { label: string; value: string }[],
        emptyText: string,
        total?: { label: string; value: string },
      ): number => {
        let yy = T(title, x, startY, { width: halfW, size: 12.5, color: INK }) + 3;
        yy = drawRule(doc, x, yy, halfW, 0.9, INK) + 7;
        if (rows.length === 0) {
          yy = T(emptyText, x, yy, { width: halfW, size: 10, color: GRAY }) + 6;
        }
        for (const row of rows) {
          T(row.label, x, yy, {
            width: halfW - 92,
            size: 10.5,
            color: DARK,
            lineBreak: false,
            ellipsis: true,
          });
          T(row.value, x + halfW - 92, yy, {
            width: 92,
            size: 10.5,
            color: INK,
            align: "right",
            lineBreak: false,
          });
          yy += 16;
          yy = drawRule(doc, x, yy, halfW, 0.35, FAINT) + 5;
        }
        if (total) {
          T(total.label, x, yy, { width: halfW - 92, size: 11, color: INK, lineBreak: false });
          T(total.value, x + halfW - 92, yy, {
            width: 92,
            size: 11,
            color: INK,
            align: "right",
            lineBreak: false,
          });
          yy += 17;
          yy = drawRule(doc, x, yy, halfW, 0.8, INK) + 5;
        }
        return yy;
      };

      const leftEnd = section(
        leftX,
        y,
        "পোশাক অনুযায়ী বিক্রয়",
        report.garments.map((g) => ({
          label: `${g.name} · ${bn(g.count)}টি`,
          value: money(g.total),
        })),
        "এই সময়ে কোনো অর্ডার হয়নি।",
        { label: "মোট", value: money(report.garments.reduce((s, g) => s + g.total, 0)) },
      );
      const rightEnd = section(
        rightX,
        y,
        "খরচ (খাত অনুযায়ী)",
        report.expenseByCategory.map((e) => ({ label: e.category, value: money(e.total) })),
        "এই সময়ে কোনো খরচ নেই।",
        { label: "মোট খরচ", value: money(report.expenseTotal) },
      );
      y = Math.max(leftEnd, rightEnd) + 14;

      const left2End = section(
        leftX,
        y,
        "কারিগরের মজুরি (QC পাস)",
        report.wagesByWorker.map((w) => ({
          label: `${w.name} · ${bn(w.done)}টি কাজ`,
          value: money(w.earned),
        })),
        "এই সময়ে মজুরি জমা হয়নি।",
        { label: "মোট মজুরি", value: money(report.wagesTotal) },
      );
      const right2End = section(
        rightX,
        y,
        "শীর্ষ কাস্টমার",
        report.topCustomers.map((c) => ({
          label: `${c.name} · ${bn(c.orders)}টি অর্ডার`,
          value: money(c.spent),
        })),
        "এই সময়ে কোনো অর্ডার হয়নি।",
      );
      y = Math.max(left2End, right2End) + 14;

      // ── Status + stock snapshot ───────────────────────────────
      y = T("এই সময়ে নেওয়া অর্ডারের অবস্থা", M, y, { width: W, size: 12.5, color: INK }) + 3;
      y = drawRule(doc, M, y, W, 0.9, INK) + 8;
      if (report.statusCounts.length === 0) {
        y = T("এই সময়ে কোনো অর্ডার নেওয়া হয়নি।", M, y, { width: W, size: 10, color: GRAY }) + 6;
      } else {
        const line = report.statusCounts
          .map((s) => `${statusMeta(s.status).labelBn} ${bn(s.count)}টি`)
          .join("   ·   ");
        y = T(line, M, y, { width: W, size: 10.5, color: DARK }) + 6;
      }
      y += 4;
      const snapshot: [string, string][] = [
        ["কাপড়ের মজুতের মূল্য (আজকের)", money(report.stockValue)],
        ["কমে যাওয়া কাপড়", `${bn(report.lowStock)}টি`],
        ["চলমান অর্ডার (আজকের)", `${bn(report.activeOrders)}টি`],
      ];
      const snapW = W / 3;
      snapshot.forEach(([label, value], i) => {
        const cx = M + i * snapW;
        T(label, cx, y, { width: snapW - 12, size: 8.5, color: GRAY, lineBreak: false, ellipsis: true });
        T(value, cx, y + 12, { width: snapW - 12, size: 13, color: INK, lineBreak: false });
      });
      y += 38;
      y = drawRule(doc, M, y, W, 1.2, INK) + 9;
      return T(
        "নোট: লাভ-ক্ষতির হিসাব “আসা টাকা − খরচ − মজুরি” ভিত্তিক (নগদ হিসাব)। বাতিল অর্ডার হিসাবে ধরা হয়নি। মজুরি QC পাস হলেই জমা ধরা হয় — মজুরি আবার খরচের খাতায় লিখলে দুইবার কাটা যাবে, তাই এক জায়গাতেই লিখুন।",
        M,
        y,
        { width: W, size: 8.5, color: GRAY },
      );
    },
  });
}
