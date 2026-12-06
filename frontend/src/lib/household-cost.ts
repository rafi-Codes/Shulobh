export type PledgeCost = {
  product: number;
  delivery: number;
  fee: number;
  total: number;
  saved: number;
};

export function getPledgeCost(quantity: number, unitPrice = 805, retailPrice = 900): PledgeCost {
  const product = quantity * unitPrice;
  const delivery = quantity * 20;
  const fee = 10;
  const total = product + delivery + fee;
  return { product, delivery, fee, total, saved: quantity * retailPrice - total };
}
