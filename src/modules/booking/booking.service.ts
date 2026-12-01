import AppError from "../../utils/AppError";
import type { JwtUser } from "../../utils/jwt";
import { eventRepository } from "../event/event.repository";
import { bookingRepository } from "./booking.repository";
import type { CreateBookingInput } from "./booking.validation";

const hasStarted = (date: Date) => new Date(date).getTime() <= Date.now();

const bookTickets = async (payload: CreateBookingInput, user: JwtUser) => {
  const event = await eventRepository.findById(payload.event_id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id === user.id) {
    throw new AppError(403, "Organizers cannot book tickets for their own events");
  }

  if (hasStarted(event.date)) {
    throw new AppError(400, "This event has already taken place");
  }

  if (event.available_seats < payload.tickets_booked) {
    throw new AppError(400, "Insufficient available seats for this event");
  }

  const booking = await bookingRepository.create(event.id, user.id, payload.tickets_booked);
  if (!booking) {
    // someone else took the seats between our check and the insert
    throw new AppError(400, "Insufficient available seats for this event");
  }

  return booking;
};

const getMyBookings = async (userId: number) => {
  const rows = await bookingRepository.findByAttendee(userId);

  return rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

const cancelBooking = async (id: number, user: JwtUser) => {
  const booking = await bookingRepository.findByIdWithEvent(id);
  if (!booking) {
    throw new AppError(404, "Booking not found");
  }

  if (booking.attendee_id !== user.id) {
    throw new AppError(403, "You can only cancel your own bookings");
  }

  if (booking.status === "cancelled") {
    throw new AppError(409, "This booking is already cancelled");
  }

  if (hasStarted(booking.event_date)) {
    throw new AppError(400, "A booking cannot be cancelled after the event has started");
  }

  const cancelled = await bookingRepository.cancel(id);
  if (!cancelled) {
    throw new AppError(409, "This booking is already cancelled");
  }

  return cancelled;
};

export const bookingService = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
