import {
  Clock3,
  Globe,
  MessageSquareText,
  Palette,
  Ruler,
  Settings2,
  Store,
  Users,
} from "lucide-react";

/**
 * Settings sub-menu — single source for the settings hub page and the
 * sidebar's expandable Settings item. Each entry is its OWN page:
 * open it, edit that one small thing, save. Nothing edits on one
 * long continuous page any more (owner instruction 2026-12-24).
 */
export interface SettingsMenuItem {
  slug: string;
  href: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SETTINGS_MENU: SettingsMenuItem[] = [
  { slug: "shop", href: "/admin/settings/shop", label: "দোকানের পরিচয়", desc: "নাম, ঠিকানা, ফোন, ট্যাগলাইন", icon: Store },
  { slug: "hours", href: "/admin/settings/hours", label: "খোলার সময় ও ছুটি", desc: "কোন দিন খোলা, কয়টা থেকে কয়টা", icon: Clock3 },
  { slug: "look", href: "/admin/settings/look", label: "রং ও লোগো", desc: "ওয়েবসাইটের মূল রং আর লোগো", icon: Palette },
  { slug: "rules", href: "/admin/settings/rules", label: "অর্ডারের নিয়ম", desc: "ডেলিভারি, ট্রায়াল, রসিদের লেখা", icon: Settings2 },
  { slug: "sms", href: "/admin/settings/sms", label: "কাস্টমারকে SMS", desc: "কোন বার্তা যাবে, কী লেখা থাকবে", icon: MessageSquareText },
  { slug: "garments", href: "/admin/settings/garments", label: "পোশাক ও দাম", desc: "কোন পোশাক, মাপের ঘর, মূল দাম", icon: Ruler },
  { slug: "users", href: "/admin/settings/users", label: "ব্যবহারকারী ও মজুরি রেট", desc: "কে কী করতে পারবে, গড় মজুরি", icon: Users },
  { slug: "content", href: "/admin/content", label: "ওয়েবসাইটের লেখা-ছবি", desc: "পাতার লেখা, সার্ভিস, গ্যালারি, ছবি", icon: Globe },
];
