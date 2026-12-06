export type DemoOrder = {
  id: string;
  productId: "oil";
  quantity: number;
  status: "Out for delivery" | "Delivered";
  arrival: string;
  deliveryCode: string;
  rider: string;
};

export const demoOrder: DemoOrder = {
  id: "SH-1042",
  productId: "oil",
  quantity: 2,
  status: "Out for delivery",
  arrival: "Today, 2 pm–5 pm",
  deliveryCode: "4729",
  rider: "Rafiq (demo)",
};

export const orderTimeline = [
  "Pledge confirmed",
  "Supplier chosen",
  "Payment marked (mock)",
  "Picked up from wholesaler",
  "Out for delivery",
  "Delivered to your door",
];
