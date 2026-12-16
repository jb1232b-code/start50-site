# Service adapters

Phase 1 ships **mock adapters only**. No real money moves, no real domains are
registered, no real sites are deployed. Every result is flagged `sandbox: true`
and the UI shows explicit "Sandbox / Demonstration" states.

## Contracts

| Adapter          | Interface (`types.ts`) | Phase-1 mock (`mock.ts`) | Phase-2 target |
| ---------------- | ---------------------- | ------------------------ | -------------- |
| Payments         | `PaymentAdapter`       | `mockPayment`            | Stripe         |
| Domains          | `DomainAdapter`        | `mockDomain`             | Registrar API  |

## Swapping to live

1. Implement the interface against the real provider **server-side** (never
   expose secret keys to the client bundle).
2. Replace the import in the checkout flow with the live adapter.
3. Keep the `sandbox` flag so staging/test environments stay clearly marked.

Until payments, auth, fulfilment, refund handling and the flagship economics
are validated, **no real customer orders and no paid ads** are enabled.
