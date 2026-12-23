# Discovery Call Booking

Every "Book a discovery call" button opens the on-site booking window. Visitors in India see "Chat on WhatsApp" instead when `NEXT_PUBLIC_WHATSAPP_NUMBER` is set.

The booking itself runs on the Graphitage backend, which books straight into the studio's Google Calendar with a Google Meet link. Setup, schedule rules and the token notes live in `GRAPHITAGE_BACKEND/docs/BOOKING.md`.

## Frontend settings

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend base URL, for example `http://localhost:5000/api`. The booking window calls `/bookings/slots` and `/bookings` on it. |
| `NEXT_PUBLIC_NDA_URL` | Optional. Self-serve NDA link (e-sign form or PDF) shown on the "You're booked" screen when the visitor ticked the NDA box. Without it, the screen says the NDA will be emailed before the call. |

The backend `CORS_ORIGIN` must match the site's origin, or the browser blocks the calls.

## Files

| File | Role |
| --- | --- |
| `src/lib/booking-api.ts` | Calls the backend for slots and bookings |
| `src/lib/booking-store.ts` | Open/close state and visitor details shared across the site |
| `src/components/booking-modal.tsx` | The booking window and "You're booked" screen |
| `src/components/slot-picker.tsx` | Month calendar and time list |
| `src/components/booking-form.tsx` | Name, email and notes form |
| `src/components/funnel-cta.tsx` | Booking buttons |
| `src/components/chat-widget.tsx` | The chatbot's "Pick a time" button, prefilled with the lead's name and email |
