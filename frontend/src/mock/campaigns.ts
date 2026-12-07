import { products } from "./products";

export type Campaign = {
  id: string;
  productId: ProductId;
  area: string;
  price: number;
  pool: "household" | "b2b";
  households: number;
  pledgedUnits: number;
  waitlistedUnits: number;
  targetUnits: number;
  closeDate: string;
  deadline: string;
  expectedDeliveryDate: string;
};

type ProductId = (typeof products)[number]["id"];

export const campaigns: Campaign[] = [
  { id: "mirpur-oil", productId: "oil", area: "Mirpur 10", price: 805, pool: "household", households: 31, pledgedUnits: 62, waitlistedUnits: 0, targetUnits: 90, closeDate: "8 Dec", deadline: "2026-12-08T12:00:00+06:00", expectedDeliveryDate: "2026-12-10" },
  { id: "mirpur-chili", productId: "chili", area: "Mirpur 10", price: 176, pool: "household", households: 18, pledgedUnits: 41, waitlistedUnits: 0, targetUnits: 100, closeDate: "9 Dec", deadline: "2026-12-09T12:00:00+06:00", expectedDeliveryDate: "2026-12-11" },
  { id: "mirpur-turmeric", productId: "turmeric", area: "Mirpur 10", price: 98, pool: "household", households: 24, pledgedUnits: 55, waitlistedUnits: 0, targetUnits: 100, closeDate: "10 Dec", deadline: "2026-12-10T12:00:00+06:00", expectedDeliveryDate: "2026-12-12" },
  { id: "mohammadpur-oil", productId: "oil", area: "Mohammadpur", price: 805, pool: "household", households: 20, pledgedUnits: 35, waitlistedUnits: 0, targetUnits: 90, closeDate: "9 Dec", deadline: "2026-12-09T12:00:00+06:00", expectedDeliveryDate: "2026-12-11" },
  { id: "mirpur-rice", productId: "rice", area: "Mirpur 10", price: 610, pool: "household", households: 27, pledgedUnits: 54, waitlistedUnits: 0, targetUnits: 100, closeDate: "8 Dec", deadline: "2026-12-08T18:00:00+06:00", expectedDeliveryDate: "2026-12-10" },
  { id: "mirpur-milk", productId: "milk", area: "Mirpur 10", price: 85, pool: "household", households: 16, pledgedUnits: 25, waitlistedUnits: 0, targetUnits: 60, closeDate: "9 Dec", deadline: "2026-12-09T18:00:00+06:00", expectedDeliveryDate: "2026-12-11" },
  { id: "mohammadpur-rice-carton", productId: "rice-carton", area: "Mohammadpur", price: 2400, pool: "b2b", households: 5, pledgedUnits: 5, waitlistedUnits: 0, targetUnits: 10, closeDate: "9 Dec", deadline: "2026-12-09T12:00:00+06:00", expectedDeliveryDate: "2026-12-11" },
  { id: "mohammadpur-chili", productId: "chili", area: "Mohammadpur", price: 176, pool: "household", households: 14, pledgedUnits: 29, waitlistedUnits: 0, targetUnits: 90, closeDate: "10 Dec", deadline: "2026-12-10T12:00:00+06:00", expectedDeliveryDate: "2026-12-12" },
  { id: "mohammadpur-turmeric", productId: "turmeric", area: "Mohammadpur", price: 98, pool: "household", households: 19, pledgedUnits: 37, waitlistedUnits: 0, targetUnits: 90, closeDate: "10 Dec", deadline: "2026-12-10T18:00:00+06:00", expectedDeliveryDate: "2026-12-12" },
  { id: "mohammadpur-milk", productId: "milk", area: "Mohammadpur", price: 85, pool: "household", households: 12, pledgedUnits: 22, waitlistedUnits: 0, targetUnits: 60, closeDate: "11 Dec", deadline: "2026-12-11T12:00:00+06:00", expectedDeliveryDate: "2026-12-13" },
  { id: "mohammadpur-rice", productId: "rice", area: "Mohammadpur", price: 610, pool: "household", households: 21, pledgedUnits: 44, waitlistedUnits: 0, targetUnits: 100, closeDate: "11 Dec", deadline: "2026-12-11T18:00:00+06:00", expectedDeliveryDate: "2026-12-13" },
];

export const campaignProduct = (id: Campaign["productId"]) => products.find((product) => product.id === id)!;
