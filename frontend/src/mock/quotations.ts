export type Quotation = {
  id: string;
  supplier: string;
  unitPrice: number;
  deliveryDays: number;
  onTime: number;
  quantityOk: number;
  complaints: number;
  score: number;
};

export const quotations: Quotation[] = [
  { id: "karim", supplier: "Karim Traders", unitPrice: 800, deliveryDays: 3, onTime: 96, quantityOk: 97, complaints: 2, score: 87.4 },
  { id: "fresh", supplier: "Fresh Mart", unitPrice: 805, deliveryDays: 2, onTime: 98, quantityOk: 95, complaints: 1, score: 86.6 },
  { id: "city", supplier: "City Wholesale", unitPrice: 790, deliveryDays: 5, onTime: 81, quantityOk: 90, complaints: 6, score: 74.0 },
];

export const householdTotal = (unitPrice: number, quantity = 2) => unitPrice * quantity + quantity * 20 + 10;
