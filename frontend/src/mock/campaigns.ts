import { products } from "./products";

export type Campaign = {
  id: string;
  productId: "oil" | "chili" | "turmeric";
  area: string;
  price: number;
  households: number;
  pledgedUnits: number;
  targetUnits: number;
  closeDate: string;
};

export const campaigns: Campaign[] = [
  { id: "mirpur-oil", productId: "oil", area: "Mirpur 10", price: 805, households: 31, pledgedUnits: 62, targetUnits: 90, closeDate: "8 Dec" },
  { id: "mirpur-chili", productId: "chili", area: "Mirpur 10", price: 176, households: 18, pledgedUnits: 41, targetUnits: 100, closeDate: "9 Dec" },
  { id: "mirpur-turmeric", productId: "turmeric", area: "Mirpur 10", price: 98, households: 24, pledgedUnits: 55, targetUnits: 100, closeDate: "10 Dec" },
  { id: "mohammadpur-oil", productId: "oil", area: "Mohammadpur", price: 805, households: 20, pledgedUnits: 35, targetUnits: 90, closeDate: "9 Dec" },
];

export const campaignProduct = (id: Campaign["productId"]) => products.find((product) => product.id === id)!;
