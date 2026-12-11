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
  "Merge within 3 km only if added delivery stays below 30% of buyer savings",
  "Keep the ceiling; buyers accept a higher revised price or opt out",
  "Auto-refund up to ৳500",
  "Cancel with zero charge if still below MOQ after one extension",
];

export const autoLog = [
  { title: "Refund issued", detail: "৳240 · within limit", why: "The reported short item was below the ৳500 auto limit." },
  { title: "Campaign extended", detail: "Mirpur 10 · 24 h", why: "Participation was still growing near the deadline." },
  { title: "No merge needed", detail: "Mirpur 10 · soybean oil", why: "The nearby pool was within the 3 km radius and stayed below the 30% added-delivery share limit." },
];
