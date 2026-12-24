/** Types + pure helpers for the new-order form (module-local types). */
export interface Garment {
  id: string;
  nameBn: string;
  basePrice: number;
  defaultDeliveryDays: number;
  fabricEstimate: number | null;
}

export interface WorkerOption {
  id: string;
  name: string;
  role: string;
  activeLoad: number;
}

export interface CustomerHit {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  tags: string[];
  open_due: number;
  order_count: number;
}

export interface Profile {
  id: string;
  display_name: string;
  relation: string | null;
  is_default: boolean;
  sets: {
    id: string;
    garment_type_id: string;
    version: number;
    measured_at: string;
    source: string;
    verified: boolean;
  }[];
}

export interface Line {
  key: number;
  garmentId: string;
  qty: number;
  price: number;
  fabricSource: "shop" | "customer";
  fabricQty: string;
  notes: string;
}

export function ageDays(iso: string) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}

export interface OrderDraft {
  customer?: CustomerHit | null;
  profileId?: string;
  lines?: Line[];
  delivery?: string;
  discount?: string;
  advance?: string;
  notes?: string;
  priority?: "normal" | "urgent";
  assignmentMode?: "auto" | "manual" | "unassigned";
  method?: string;
  manualWorkers?: { cutting: string; stitching: string; finishing: string };
}

export interface NewOrderFormProps {
  garments: Garment[];
  workers?: WorkerOption[];
  defaultAssignmentMode?: "auto" | "manual" | "unassigned";
  initialCustomerId?: string;
  /** Guided chain step 2 hands over the chosen profile + garment. */
  initialProfileId?: string;
  initialGarmentId?: string;
  /** Shop-wide defaults from দোকানের সেটিংস. */
  shopDefaultDeliveryDays?: number;
  trialDaysBefore?: number;
}

export function newLine(garment: Garment, key: number): Line {
  return {
    key,
    garmentId: garment.id,
    qty: 1,
    price: Number(garment.basePrice),
    fabricSource: "shop",
    fabricQty: garment.fabricEstimate == null ? "" : String(garment.fabricEstimate),
    notes: "",
  };
}
