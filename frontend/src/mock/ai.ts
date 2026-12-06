export const forecastHistory = [
  { week: "Oct 19", actual: 56, forecast: 58, low: 49, high: 67 },
  { week: "Oct 26", actual: 61, forecast: 60, low: 51, high: 69 },
  { week: "Nov 2", actual: 57, forecast: 62, low: 53, high: 71 },
  { week: "Nov 9", actual: 67, forecast: 64, low: 54, high: 74 },
  { week: "Nov 16", actual: 70, forecast: 67, low: 56, high: 78 },
  { week: "Nov 23", actual: 73, forecast: 71, low: 59, high: 83 },
  { week: "Nov 30", actual: 78, forecast: 75, low: 62, high: 88 },
  { week: "Dec 5 · Today", actual: 82, forecast: 81, low: 66, high: 96 },
  { week: "Dec 12", actual: null, forecast: 85, low: 68, high: 101 },
  { week: "Dec 19", actual: null, forecast: 89, low: 70, high: 108 },
  { week: "Dec 28", actual: null, forecast: 93, low: 72, high: 114 },
];

export const suggestedZones = [
  { id: "A", name: "Mohammadpur east", households: 46, distanceKm: 4.2, suggestion: "Could fill a 90-bottle campaign." },
  { id: "B", name: "Pallabi", households: 22, distanceKm: 3.8, suggestion: "Could merge with Mirpur 10 chili powder." },
];

export const forecastNotes = {
  accuracy: "9% error vs 14% seasonal-naive baseline",
  history: "11 weeks of history",
  ramadan: "Ramadan is about 8 Feb 2027",
  suggestion: "Open the Mirpur oil campaign about 4 days earlier. Demand may pass 90 bottles in the week of 28 Dec.",
};
