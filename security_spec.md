# Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched is denied (`allow read, write: if false;`).
2. **Verified Admin Identity**: Admin privileges require `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped owner email (`pdhulji@gmail.com`) or an existing `/admins/$(request.auth.uid)` document. No client role claim is trusted.
3. **PII Isolation**:
   - `busBookings/{bookingId}` and `customers/{customerId}` contain customer PII (`passengerName`, `name`, `phone`, `age`). Public users cannot `get` or `list` either collection.
   - Public users can only `create` a `busBookings/{bookingId}` document with valid bounded fields, `ticketPrice >= 0`, no pre-marked `priceSentAt`, and server-enforced `createdAt == request.time` and `updatedAt == request.time`.
   - `settings/bankDetails` is readable and writable only by `isAdmin()`.
4. **Public Catalog Safety**: `settings/storefront`, `productOverrides/{productId}`, and `galleryPhotos/{photoId}` contain zero PII and are publicly readable, but mutable only by verified admins with strict field allowlists and size bounds.
5. **Immutable Audit Timestamps**: `createdAt` is verified equal to `request.time` on creation and immutable (`incoming().createdAt == existing().createdAt`) on update. `updatedAt` is verified equal to `request.time` on write.
6. **Path ID Poisoning Guard**: Every single-document target checks `isValidId(...)` (`<= 128` chars, `^[a-zA-Z0-9_-]+$`).

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Customer Read**: Unauthenticated `get`/`list` on `customers` or `busBookings`.
2. **Unverified Email Admin Spoof**: Authenticated user with `email: 'pdhulji@gmail.com'` and `email_verified: false` attempting admin write.
3. **Non-Admin User Read of Bookings**: Signed-in non-admin user attempting `list` on `busBookings`.
4. **Self-Assigned Admin Escalation**: Non-admin creating `/admins/{uid}` to grant themselves admin access.
5. **Shadow / Ghost Field on Booking Create**: Public `create` on `busBookings` injecting `isAdmin: true` or `priceSentAt: '2026-12-13'`.
6. **Client Timestamp Forgery**: Public `create` on `busBookings` passing a hardcoded past string for `createdAt` instead of `request.time`.
7. **Invalid Seat Type Enum**: Public `create` on `busBookings` passing `seatType: 'vip_bed'`.
8. **Out-of-Range Seat Count**: Public `create` on `busBookings` passing `seats: 0` or `seats: 99`.
9. **Document ID Poisoning**: Creating `/busBookings/` with a 300-character or invalid-character document ID.
10. **String Resource Exhaustion**: Passing a 200KB string in `passengerName` or `route` on `busBookings`.
11. **Public Mutation of Storefront**: Non-admin updating `settings/storefront` liveOffer banner.
12. **Immutable Field Tampering**: Admin updating `busBookings` while mutating `createdAt`.
