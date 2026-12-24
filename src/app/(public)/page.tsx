import { HomePageContent } from "@/components/public/HomePageContent";
import { getLocale } from "@/lib/i18n/server";
import { publicPageMetadata } from "@/lib/public-page";
import { getPublicSiteSnapshot } from "@/server/cms/service";

export async function generateMetadata() {
  return publicPageMetadata("home");
}

export default async function HomePage() {
  const snapshot = await getPublicSiteSnapshot(await getLocale());
  return <HomePageContent snapshot={snapshot} />;
}
