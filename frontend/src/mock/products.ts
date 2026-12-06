export type Product = {
  id: "oil" | "chili" | "turmeric";
  name: string;
  nameBn: string;
  pack: string;
  retailPrice: number;
  icon: "oil" | "chili" | "turmeric";
};

export const products: Product[] = [
  { id: "oil", name: "Soybean oil", nameBn: "সয়াবিন তেল", pack: "5 L bottle", retailPrice: 900, icon: "oil" },
  { id: "chili", name: "Chili powder", nameBn: "মরিচ গুঁড়া", pack: "500 g packet", retailPrice: 210, icon: "chili" },
  { id: "turmeric", name: "Turmeric powder", nameBn: "হলুদ গুঁড়া", pack: "200 g jar", retailPrice: 120, icon: "turmeric" },
];

export const productById = Object.fromEntries(products.map((product) => [product.id, product])) as Record<Product["id"], Product>;
