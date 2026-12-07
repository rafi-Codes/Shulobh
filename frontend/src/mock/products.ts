export type Product = {
  id: "oil" | "chili" | "turmeric" | "rice" | "milk" | "rice-carton";
  name: string;
  nameBn: string;
  brand: string;
  pack: string;
  packBn: string;
  retailPrice: number;
  referenceSource: "DAM" | "TCB";
  referenceAsOf: string;
  perishable: boolean;
  sealed: boolean;
  weightKgPerUnit?: number;
  icon: "oil" | "chili" | "turmeric" | "rice" | "milk" | "carton";
};

export const products: Product[] = [
  { id: "oil", name: "Soybean oil", nameBn: "সয়াবিন তেল", brand: "Demo Sun", pack: "5 L bottle", packBn: "৫ লিটারের বোতল", retailPrice: 900, referenceSource: "TCB", referenceAsOf: "2026-12-06", perishable: false, sealed: true, weightKgPerUnit: 5, icon: "oil" },
  { id: "chili", name: "Chili powder", nameBn: "মরিচ গুঁড়া", brand: "Demo Spice", pack: "500 g packet", packBn: "৫০০ গ্রামের প্যাকেট", retailPrice: 210, referenceSource: "TCB", referenceAsOf: "2026-12-06", perishable: false, sealed: true, icon: "chili" },
  { id: "turmeric", name: "Turmeric powder", nameBn: "হলুদ গুঁড়া", brand: "Demo Spice", pack: "200 g jar", packBn: "২০০ গ্রামের বয়াম", retailPrice: 120, referenceSource: "DAM", referenceAsOf: "2026-12-06", perishable: false, sealed: true, icon: "turmeric" },
  { id: "rice", name: "Rice", nameBn: "চাল", brand: "Demo Grain", pack: "5 kg bag", packBn: "৫ কেজির বস্তা", retailPrice: 650, referenceSource: "DAM", referenceAsOf: "2026-12-06", perishable: false, sealed: true, weightKgPerUnit: 5, icon: "rice" },
  { id: "milk", name: "Milk", nameBn: "দুধ", brand: "Demo Dairy", pack: "1 L bottle", packBn: "১ লিটারের বোতল", retailPrice: 90, referenceSource: "DAM", referenceAsOf: "2026-12-06", perishable: true, sealed: true, weightKgPerUnit: 1, icon: "milk" },
  { id: "rice-carton", name: "Rice carton", nameBn: "চালের কার্টন", brand: "Demo Grain", pack: "4 × 5 kg sealed bags", packBn: "৪টি × ৫ কেজির সিল করা বস্তা", retailPrice: 2600, referenceSource: "TCB", referenceAsOf: "2026-12-06", perishable: false, sealed: true, weightKgPerUnit: 20, icon: "carton" },
];

export const productById = Object.fromEntries(products.map((product) => [product.id, product])) as Record<Product["id"], Product>;
