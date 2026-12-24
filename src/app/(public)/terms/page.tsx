import { StoredPublicPage } from "@/components/public/StoredPublicPage";
import { publicPageMetadata } from "@/lib/public-page";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
export async function generateMetadata() { return publicPageMetadata("terms"); }
export default async function Page() { const t = getDictionary(await getLocale()); return <StoredPublicPage slug="terms" title={t.stored.terms} />; }
