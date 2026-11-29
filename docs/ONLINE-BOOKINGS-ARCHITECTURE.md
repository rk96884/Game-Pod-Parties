# Online Booking Platform — Architecture & Implementation Plan

> **Status:** Proposed architecture — planning document only.  
> **Project:** Game Pod Parties  
> **Purpose:** Record the recommended approach for introducing online bookings so implementation can follow this plan when the business is ready.  
> **Decision summary:** Prefer Cloudflare D1 for booking data and a Cloudflare Worker for the booking API, subject to validating the requirements, current pricing/limits, and operational safeguards before launch.

## 1. Goals

The online booking system should let customers submit booking requests through the website and let the business review, manage and confirm those requests.

The system should:

- Capture customer contact details, event address, requested date, party details and any other information required to assess a booking.
- Validate the request on the server, not only in the browser.
- Check service-area/postcode rules and date availability.
- Prevent conflicting confirmed bookings or overlapping allocation of limited equipment.
- Distinguish a booking enquiry/request from a booking that has actually been accepted.
- Give the business a secure way to view and update bookings.
- Send appropriate customer and internal email notifications.
- Keep personal data secure, minimise what is collected and support retention/deletion requirements.
- Be affordable while booking volumes are low, without making future growth unnecessarily difficult.

## 2. Recommended architecture

Use Cloudflare for the website-facing application and booking data path, rather than introducing a paid Render database solely to persist bookings.

```text
Customer
   |
   v
Game Pod Parties website
Cloudflare Pages (existing site)
   |
   | HTTPS request
   v
Cloudflare Worker — Booking API
   |            |                 |
   |            |                 +--> Email provider
   |            |                      (notifications)
   |            |
   |            +--> Availability / postcode / booking rules
   |
   v
Cloudflare D1 — SQLite relational database
   |
   +--> Booking requests
   +--> Customer/contact details
   +--> Equipment / packages (if required)
   +--> Booking status and audit history

Business user
   |
   v
Protected admin interface
   |
   v
Worker API --> D1
```

### Components and responsibilities

| Component | Responsibility |
|---|---|
| Cloudflare Pages | Continue serving the existing public website and booking form. |
| Cloudflare Worker | Backend API: validation, availability checks, booking creation, status changes, authentication and notification orchestration. |
| Cloudflare D1 | Relational storage for booking records and related application data. D1 uses SQLite semantics. |
| Email provider | Send customer acknowledgements and internal booking alerts. Keep provider credentials in Worker secrets. |
| Admin interface | Securely list, view and manage booking requests. It may be part of the existing site or a separately protected route/app. |
| Cloudflare Turnstile | Optional bot protection for public forms, with server-side token verification. |

**Important:** D1 is a database, not a complete backend. The Worker is the application/API layer that securely accesses D1. The browser must never connect directly to the database or contain database credentials.

## 3. Why D1 is a good candidate

D1 is a managed relational database built on SQLite and designed to work naturally with Workers.

It is a good fit if the initial booking workload consists of structured records such as:

- Customers and contact details.
- Booking requests and event dates.
- Event addresses and postcodes.
- Packages, equipment or services requested.
- Booking status, notes and timestamps.
- Payment references and payment status (but not card details).

Likely benefits:

- A coherent Cloudflare-based architecture.
- No separate database server to patch or maintain.
- SQL tables, relationships, indexes and constraints.
- A low-cost starting point using the free allowance, subject to current limits and actual usage.
- A path to paid capacity as the business grows.

### Important trade-offs

D1 is SQLite-based, not PostgreSQL. It is not a drop-in replacement for a PostgreSQL database.

Before choosing it, confirm that the application does not depend on PostgreSQL-specific SQL, extensions, database features or a PostgreSQL-only ORM configuration. Use parameterised SQL and a compatible data-access approach.

D1 is suitable for ordinary booking records and transactional updates. If the future design needs complex, highly concurrent allocation across many resources, evaluate the transaction and concurrency model carefully. Durable Objects may be worth considering for a specific coordination requirement, but should not be added without a demonstrated need.

## 4. Booking lifecycle and business rules

A customer submitting a form should create a **booking request**, not automatically a confirmed booking.

Suggested lifecycle:

1. **New request** — customer has submitted details; the business has not yet accepted it.
2. **Under review** — the business is checking availability, travel distance, package and other requirements.
3. **Awaiting customer** — further details or customer agreement are required.
4. **Awaiting payment** — the business has offered/accepted the booking subject to payment.
5. **Confirmed** — the booking has been accepted and any required confirmation/payment conditions have been met.
6. **Completed** — the event has taken place.
7. **Declined** — the business cannot accept the request.
8. **Cancelled** — a previously requested or confirmed booking has been cancelled.

The final statuses and transitions should be agreed before implementation. Record who made each administrative change and when.

### Date and availability checks

- Make the event date mandatory in the public form.
- Validate dates again in the Worker; browser validation is not sufficient.
- Reject dates in the past, subject to any agreed same-day booking policy.
- Use the business's local timezone consistently (UK time, including daylight-saving changes).
- Check availability on the server immediately before creating or confirming a booking.
- Do not rely on a date picker or a previous availability result as proof that a slot is still available.
- Define whether bookings require setup/collection buffers, travel time or multiple days.
- Define what constitutes a conflict: same date, overlapping time window, same equipment, same team, or another limited resource.

A simple first release may allow multiple requests for the same date while the business manually reviews them. If the business promises customers exclusive or limited availability, enforce that rule server-side before confirmation.

### Avoiding double bookings

A basic availability check followed by an insert can be unsafe if two requests arrive at nearly the same time.

For any resource/date that must be exclusive:

- Model the resource and the time period it is allocated for.
- Perform the final conflict check and allocation as one atomic database operation/transaction where supported by the chosen D1 approach.
- Enforce appropriate database constraints where possible.
- Treat a failed conflict check as a normal outcome and return a clear response to the customer.
- Test simultaneous submissions, not just sequential form submissions.

Do not mark a booking as confirmed merely because a form submission succeeded.

## 5. Suggested initial data model

The exact schema should be designed after reviewing the final form and booking workflow. A sensible starting point is:

### `customers`

| Field | Purpose |
|---|---|
| `id` | Internal primary key. |
| `name` | Customer name. |
| `email` | Contact email. |
| `phone` | Contact telephone number. |
| `created_at` | Record creation timestamp. |
| `updated_at` | Last update timestamp. |

Avoid collecting unnecessary personal information. Consider whether a separate customer table is worthwhile for the first release or whether contact details should initially live on the booking record.

### `bookings`

| Field | Purpose |
|---|---|
| `id` | Internal primary key. |
| `reference` | Human-friendly, non-sequential booking reference. |
| `customer_id` | Link to customer, if using a separate customer table. |
| `event_date` | Requested event date. |
| `start_time` / `end_time` | Optional time window, if relevant to the service. |
| `event_postcode` | Postcode used for service-area checks. |
| `event_address` | Address needed to fulfil the booking. |
| `package_code` | Package/product requested. |
| `guest_or_event_details` | Only the agreed information required to assess the request. |
| `customer_message` | Optional customer notes. |
| `status` | Current booking lifecycle status. |
| `payment_status` | Separate payment state, if online payment is introduced. |
| `payment_reference` | Reference from the payment provider, if applicable. |
| `created_at` | Request submission timestamp. |
| `updated_at` | Last update timestamp. |

### `booking_status_history`

Record status changes with booking ID, previous status, new status, timestamp, actor and an optional reason. This gives the business an audit trail rather than silently overwriting the previous status.

### Possible later tables

Add these only when the workflow needs them:

- `packages` — package descriptions and prices.
- `resources` — equipment, pods, vehicles or teams with limited availability.
- `booking_resources` — resources allocated to a booking and their allocated time windows.
- `payments` — payment attempts, provider references, amount, currency and state.
- `admin_users` — only if an application-managed admin identity model is needed.

Use foreign keys, sensible NOT NULL constraints, unique constraints and indexes. Likely indexes include booking date, status, customer email and payment reference. Never use a customer-supplied value as a trusted internal ID or status.

## 6. API outline

The Worker should expose a small, versionable API. Example routes (final naming is to be agreed):

| Method | Route | Purpose | Access |
|---|---|---|---|
| POST | `/api/bookings` | Submit a booking request. | Public, protected by validation and bot controls. |
| GET | `/api/availability` | Check a date/resource if the business chooses to expose availability. | Public, limited response. |
| GET | `/api/admin/bookings` | List and filter bookings. | Admin only. |
| GET | `/api/admin/bookings/:id` | View a booking. | Admin only. |
| PATCH | `/api/admin/bookings/:id` | Update status or permitted booking fields. | Admin only. |
| GET | `/api/admin/bookings/:id/history` | View status history. | Admin only. |

Implementation requirements:

- Validate request shape, types, lengths and allowed values on the server.
- Use prepared/parameterised SQL statements; never concatenate user input into SQL.
- Return predictable HTTP status codes and safe error messages.
- Do not return stack traces, SQL errors, internal IDs or sensitive customer records to public clients.
- Add rate limiting and bot protection appropriate to the public endpoint.
- Use an idempotency key or equivalent duplicate-submission protection for booking creation, so retries do not create multiple requests.
- Log operational events without logging unnecessary personal data.
- Configure CORS narrowly for the production website origins; CORS is not authentication.

## 7. Admin access and security

The admin interface will expose customer data and must not be treated as a public page merely because it is difficult to guess its URL.

Before launch:

- Choose an authentication approach suitable for the business user(s), such as a properly configured identity provider or Cloudflare Access for a restricted internal admin interface.
- Enforce authorisation in the Worker on every admin API request. Hiding admin buttons in the frontend is not security.
- Use least-privilege access and protect account recovery.
- Store secrets as Cloudflare Worker secrets, never in source control or frontend environment variables.
- Validate and encode data displayed in the admin interface to prevent stored cross-site scripting.
- Use HTTPS and secure session/cookie practices if sessions are used.
- Keep public booking endpoints separate from privileged admin operations.
- Verify Turnstile tokens server-side if Turnstile is used.
- Keep an audit trail of important administrative actions.

## 8. Payments — later phase

Do not assume that a booking request is paid or confirmed.

If online payments are introduced:

- Use a payment provider's hosted checkout or tokenised payment flow.
- Do not store card numbers, security codes or raw payment credentials in D1.
- Store only the provider reference, amount, currency and payment status needed by the application.
- Verify payment notifications/webhooks on the server, including their signatures.
- Make webhook handling idempotent; providers may retry notifications.
- Do not trust a success redirect in the customer's browser as proof of payment.
- Agree how deposits, balances, refunds, cancellations and failed payments affect booking status.

The payment provider and exact payment flow remain decisions for the implementation phase.

## 9. Email notifications

Suggested notifications:

| Event | Recipient | Purpose |
|---|---|---|
| New booking request | Business | Alert the business that a request needs review. |
| Request received | Customer | Confirm receipt without implying the booking is accepted. |
| Booking confirmed | Customer | Confirm the agreed event details and next steps. |
| Booking declined | Customer | Explain that the requested booking cannot be accepted. |
| Payment received | Customer / business | Confirm payment, if payments are added. |
| Booking changed or cancelled | Customer / business | Communicate material changes. |

Email delivery should not determine whether the booking record is saved. Persist the booking first, then send or queue notifications. Handle provider failures and retries so a temporary email outage does not lose a booking.

## 10. Privacy, GDPR and retention

Booking records will contain personal data. Before launch:

- Publish an appropriate privacy notice explaining what is collected, why, who processes it and how long it is retained.
- Collect only information necessary to respond to and fulfil a booking.
- Define retention periods for unsuccessful enquiries, completed bookings, payment records and audit history.
- Provide a process for handling data access, correction and deletion requests, while considering any legal record-keeping obligations.
- Restrict access to customer data and keep production data out of development/test environments.
- Do not use real customer data in test fixtures.
- Review the data processing terms and locations of Cloudflare and any email/payment providers.
- Avoid putting personal data in analytics events, URLs or application logs.

Retention periods should be agreed with appropriate business/legal advice rather than guessed in code.

## 11. Backups, recovery and monitoring

A database is business-critical once bookings depend on it.

Before launch:

- Confirm the current D1 backup, recovery and point-in-time recovery options for the selected Cloudflare plan and database.
- Create a regular export/backup process appropriate to the business's recovery needs.
- Store independent backups separately from the live database, with access controls.
- Document how to restore a backup and test the procedure before relying on it.
- Monitor Worker errors, failed writes, database quota usage and notification failures.
- Decide who receives alerts and what action to take.
- Keep schema migrations in source control and apply them deliberately to the correct environment.
- Never assume that rolling back application code also rolls back database changes.

A backup is only useful if it can be restored. Record the recovery procedure and test it periodically.

## 12. Environments and deployment

Use separate development/preview and production resources.

- Local development should use a local D1 database or isolated test database.
- Preview deployments must not write to the live booking database.
- Production should have its own D1 database and Worker secrets.
- Use version-controlled, repeatable database migrations.
- Review migrations before applying them to production.
- Back up production before risky schema changes.
- Test the complete booking journey in a non-production environment.
- Confirm that deployment configuration binds the correct database in each environment.

Do not put production database IDs, credentials or secrets into public frontend code.

## 13. Free tier, costs and scaling

D1 may be inexpensive for an early-stage booking workload, but free-tier allowances are not a guarantee of uninterrupted free operation.

Before implementation and again before launch, check the official live documentation for:

- D1 pricing and current free-tier quotas.
- Per-database storage limits and account-level limits.
- Rows read/written allowances and what happens when a quota is exceeded.
- Query, transaction, execution and database-size limits.
- Worker request and CPU limits.
- Any costs for email delivery, bot protection, identity/access services or other connected products.

Official references:

- [D1 documentation](https://developers.cloudflare.com/d1/)
- [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/)
- [D1 limits](https://developers.cloudflare.com/d1/platform/limits/)
- [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers documentation](https://developers.cloudflare.com/workers/)
- [Cloudflare Pages documentation](https://developers.cloudflare.com/pages/)

The usage profile of a small party-hire business is likely to be modest, but estimate actual bookings, admin queries, retries and reporting before treating the free tier as sufficient. Add quota monitoring and a plan for upgrading rather than allowing quota exhaustion to surprise the business.

## 14. Migration away from Render

If the current or future implementation uses Render for a backend or database, do not remove it until the Cloudflare implementation is proven.

Suggested migration sequence:

1. Review the existing repository, deployed services, environment variables, database schema and current booking/enquiry behaviour.
2. Identify precisely what Render currently provides. D1 replaces a relational database; a Worker is needed to replace backend API functionality if that currently runs on Render.
3. Design the D1 schema and Worker API without changing the live customer journey.
4. Implement and test against isolated development resources.
5. If there is existing production data, plan and test an export/import with record counts and integrity checks.
6. Test booking creation, validation, duplicate submissions, date conflicts, admin access, notifications and failure recovery.
7. Run an end-to-end acceptance test in preview/staging.
8. Plan a controlled cutover. Avoid two systems accepting writes independently.
9. Verify production records, notifications, monitoring and backups after cutover.
10. Keep the old service available for an agreed rollback window; only cancel paid services after the new system is stable and data has been verified.

If no live booking data exists yet, the migration will be simpler: build the Cloudflare path first and avoid introducing a paid database that the business does not need.

## 15. Delivery phases and acceptance criteria

### Phase 1 — Requirements and design

- Confirm packages, event details and required customer fields.
- Agree booking statuses and what makes a booking confirmed.
- Define date, time, travel, postcode and equipment availability rules.
- Decide whether the first release is request-only or includes payment.
- Confirm admin users and access requirements.
- Review privacy and retention requirements.

**Exit criteria:** Signed-off booking workflow, field list, availability rules and architecture.

### Phase 2 — Database and API foundation

- Create isolated D1 development and production databases.
- Add version-controlled schema migrations.
- Implement Worker bindings and secure configuration.
- Implement validated booking-request creation and retrieval for authorised admins.
- Add duplicate-submission protection and safe error handling.

**Exit criteria:** Automated tests demonstrate that valid requests persist, invalid requests are rejected, duplicate retries are safe and public users cannot access admin data.

### Phase 3 — Customer journey and admin

- Connect the existing form to the Worker API.
- Show clear submission and error states.
- Build protected booking list/detail views.
- Implement status updates and status history.
- Add email notifications and failure handling.

**Exit criteria:** A customer can submit a request and the business can securely review and update it, with reliable notifications.

### Phase 4 — Availability and payment (as required)

- Implement the agreed resource/date conflict rules.
- Test concurrent requests and confirmation races.
- Integrate payment provider if approved.
- Verify signed webhooks and payment reconciliation.

**Exit criteria:** No conflicting confirmed allocation can be created under the agreed business rules; payment state is verified server-side.

### Phase 5 — Production readiness

- Complete privacy/security review.
- Confirm backup and restore process.
- Configure monitoring and quota alerts.
- Test production configuration and deployment/rollback procedures.
- Run an end-to-end acceptance test.
- Document support and manual fallback procedures.

**Exit criteria:** The business can operate the booking workflow, recover from a data incident and respond to failed notifications or service interruptions.

## 16. Decisions still to make

These questions should be answered before implementation begins:

- Is the first release a booking request/enquiry system, or should customers be able to confirm a booking themselves?
- Are bookings tied to a specific date only, or do start/end times and setup/collection buffers matter?
- Can more than one booking be accepted on the same date?
- Which resources (pods, equipment, staff or vehicles) constrain availability?
- Is a deposit or full payment required to confirm a booking?
- Which admin users need access, and from which devices/locations?
- What email provider should send notifications?
- What are the required retention periods and privacy wording?
- What recovery point and recovery time would be acceptable if the database became unavailable?

## 17. Recommended decision

For the first online booking release, the preferred direction is:

- Keep the existing Game Pod Parties website on Cloudflare Pages.
- Use a Cloudflare Worker for all booking API and business logic.
- Use Cloudflare D1 for structured booking data.
- Keep booking requests separate from confirmed bookings.
- Build a protected admin workflow before enabling self-service confirmations.
- Defer online payments until the booking and availability rules are stable, unless payment is essential to the launch.
- Establish tested backups, monitoring, privacy controls and a manual fallback before production launch.

This is a proposed architecture, not a commitment to deploy immediately. Reassess the current Cloudflare product limits, pricing and project code when implementation starts.
