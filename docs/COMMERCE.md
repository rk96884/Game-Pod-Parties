# Booking and payments plan

## Goal

Let a parent choose an available Game Pod party slot, provide their party details and pay a deposit or the full amount online.

## Recommended website shape

A React and TypeScript website remains a good fit, but it must include a small server-side component for booking and payment work. A browser-only website is not sufficient for secure payments, availability or booking records.

### Customer journey

1. Choose a package and preferred date/time.
2. Enter party postcode, player count/ages and contact details.
3. See any travel adjustment before payment.
4. Read and accept the booking/cancellation terms.
5. Pay a deposit or the total through Mollie's hosted checkout.
6. Return to a confirmation page and receive a confirmation email.
7. The booking is marked paid only after the server receives and verifies Mollie's payment status update.

## Initial booking data

| Field | Why it is needed |
| --- | --- |
| Package | Determines party duration, base price and equipment requirements. |
| Date and slot | Prevents double-booking and drives staff availability. |
| Party postcode | Confirms whether the venue is in the service area and calculates travel. |
| Player count and ages | Confirms capacity and suitable game choices. |
| Parent/guardian name, email and phone | Enables booking confirmation and party communication. |
| Notes | Captures venue access, power/space considerations and accessibility requests. |
| Terms acceptance timestamp | Records the customer's agreement to booking terms. |

## Payment approach

- Use **Mollie** as the payment provider, assuming “Molly” refers to Mollie.
- Start with a fixed deposit (or full payment) per package; make the amount and refund rules clear before checkout.
- Create the Mollie payment on the server and direct the customer to Mollie's checkout. Never expose payment API keys in the website code.
- Use a payment-status webhook to update the booking. The browser return page is helpful for the customer but must not be the source of truth for payment status.
- Keep an admin view/calendar with provisional, paid, cancelled and completed bookings.

## Suggested technical components

| Need | Suggested responsibility |
| --- | --- |
| Public website | React + TypeScript front end, built mobile-first. |
| Booking API | Validates availability, prices, travel rules and creates reservations. |
| Database | Stores packages, slots, bookings, customer details and payment references. |
| Payments | Mollie hosted checkout plus verified webhook processing. |
| Email | Sends an immediate booking receipt and any operational reminders. |
| Admin | Manages availability, blocked dates, prices, travel zones and booking status. |

## Decisions needed before implementation

1. Deposit amount versus full payment.
2. Standard party lengths, start times and buffer for setup/travel.
3. Availability rules: which days, how much notice and which dates are blocked.
4. Postcode/service zones and travel charge calculation.
5. Cancellation/refund and rescheduling terms.
6. Business information for checkout and customer emails.
7. Privacy, data retention and cookie approach, reviewed for the UK business context.

This is a product and technical outline, not tax, legal, payments-compliance or insurance advice. Obtain suitable professional advice before operating.
