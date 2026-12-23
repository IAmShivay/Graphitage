import { BOOKING_STRINGS } from "@/constants/index";
import { apiClient } from "./api-client";

export interface BookingSlot {
  start: string;
}

interface SlotsResponse {
  timezone: string;
  slotMinutes: number;
  slots: string[];
}

export interface BookingRequest {
  name: string;
  email: string;
  start: string;
  timezone: string;
  notes?: string;
  nda: boolean;
}

export interface BookingConfirmation {
  start: string;
  end: string;
  meetLink: string | null;
}

export interface BookedDetails extends BookingConfirmation {
  name: string;
  email: string;
}

export async function fetchBookingSlots(): Promise<BookingSlot[]> {
  const data = await apiClient.get<SlotsResponse>(BOOKING_STRINGS.SLOTS_ENDPOINT);
  return data.slots.map((start) => ({ start }));
}

export const createBooking = (request: BookingRequest) =>
  apiClient.post<BookingConfirmation>(BOOKING_STRINGS.BOOK_ENDPOINT, request);
