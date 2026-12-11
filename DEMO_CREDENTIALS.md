# Shulobh Seeded Demo Accounts

All accounts below are invented. No SMS, real payment, or external authentication service is used.

## Household

- OTP phone: `01700000001` through `01700000040`
- OTP code: `123456`
- Default role: `household`

## Wholesaler

The seed creates three local wholesalers:

| Account | Email | Password | Status |
|---|---|---|---|
| Demo Wholesale 1 | `wholesaler1@shulobh.local` | `Demo@123456` | Verified |
| Demo Wholesale 2 | `wholesaler2@shulobh.local` | `Demo@123456` | Verified |
| Demo Wholesale 3 | `wholesaler3@shulobh.local` | `Demo@123456` | Verified |

## Delivery staff

| Account | Phone | OTP |
|---|---|---|
| Demo Delivery One | `01811111111` | `123456` |
| Demo Delivery Two | `01822222222` | `123456` |
| Demo Delivery Three | `01833333333` | `123456` |

## Admin

| Account | User ID | Password |
|---|---|---|
| Shulobh Admin | `admin@shulobh.local` | `Demo@123456` |

To recreate this seed, run `scripts/reset-demo.sh` from the repository root.
