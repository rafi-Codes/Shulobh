# Shulobh Resolved Decisions

This file is the canonical conflict-resolution record for the frontend and future backend work.

| Topic | Resolved value |
|---|---|
| Delivery | Wholesaler to door. There are no collection points or Shulobh warehouses. |
| Payment | Cash on delivery for non-perishables; full digital pre-payment within 2 hours for perishables. |
| Handover | 4-digit delivery code. |
| Merge radius | Within 3 km, and added delivery must remain below 30% of buyer savings. |
| Award score | 70% price, 20% reliability, 10% distance. This is automatic in the agreed flow. |
| Impact metrics | Five measures: per-unit price reduction, household savings, vulnerable-household participation, essential-food volume, and micro-entrepreneurs enabled. |
| Pools | Separate household pools with unit caps and B2B pools with at least 20% MOQ commitment. |
| Price rule | Max Ceiling Price; 24-36 hour household pledge window; 48 hour B2B pledge window; 4-hour sealed bidding; 12-hour binding bid; 110% waitlist; lock-in at 90% MOQ or the final 4 hours. |
| Money | Integer paisa everywhere. Rounding uses the largest-remainder method for delivery shares, deterministic tie-break by pledge order. |
| Below-target merge | Merge once where allowed, otherwise extend once by 24 hours, then cancel with zero charge. |
| Failed delivery | Maximum 3 attempts. Dry-goods re-delivery fee is an approved team assumption; pre-paid cancellation penalty is capped at one delivery share. |

## Assumptions

Unconfirmed monetary values and local delivery bands live in `frontend/src/mock/assumptions.ts` and must remain labeled `illustrative`.
