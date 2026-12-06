export const adminSummary = {
  waiting: 3,
  handledThisWeek: 128,
  autoRefunded: 2340,
  autoMode: true,
};

export const adminDecisions = [
  { id: "verify-karim", title: "Verify Karim Traders", detail: "Business documents are ready for a human review." },
  { id: "award-oil", title: "Close award · Soybean oil · Mirpur", detail: "System suggestion: Karim Traders at ৳800 per bottle." },
  { id: "refund-large", title: "Review refund request", detail: "৳1,900 is above the ৳500 automatic limit." },
];

export const automationRules = [
  "Extend once by 24 h",
  "Merge within 5 km",
  "Reconfirm if price rises over 5%",
  "Auto-refund up to ৳500",
  "Absorb up to 3% of a campaign",
];

export const autoLog = [
  { title: "Refund issued", detail: "৳240 · within limit", why: "The reported short item was below the ৳500 auto limit." },
  { title: "Campaign extended", detail: "Mirpur 10 · 24 h", why: "Participation was still growing near the deadline." },
  { title: "Price reconfirmed", detail: "Chili powder · 4% change", why: "The change stayed below the 5% reconfirmation threshold." },
];
