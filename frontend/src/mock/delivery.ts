export const deliveryPickupDispatches = [
  { id: "oil-house-12", productId: "oil", addressKey: "sampleAddress", quantity: 2 },
  { id: "oil-house-18", productId: "oil", addressKey: "sampleAddressTwo", quantity: 1 },
  { id: "oil-house-21", productId: "oil", addressKey: "sampleAddressThree", quantity: 3 },
] as const;

export const deliveryPickupShortageProducts = [
  {
    productId: "oil",
    expectedQuantity: deliveryPickupDispatches
      .filter((dispatch) => dispatch.productId === "oil")
      .reduce((total, dispatch) => total + dispatch.quantity, 0),
  },
  { productId: "milk", expectedQuantity: 10 },
] as const;

export type DeliveryPickupShortageProductId = typeof deliveryPickupShortageProducts[number]["productId"];

export const deliveryStop = {
  stop: 3,
  totalStops: 8,
  address: "House 12, Road 3, Mirpur (demo address)",
  contact: "01XXX-XXXXXX (demo)",
  item: "Soybean oil 5 L × 2 bottles",
  payment: {
    mode: "prepaid" as const,
    amountDueAtDoorTaka: 0,
  },
  code: "4729",
  rider: "Rafiq (demo)",
};

export const deliveryFees = {
  basePerStop: 30,
  distanceSupplement: 10,
  householdSharePerBottle: 20,
};
