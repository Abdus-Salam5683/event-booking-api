import { pool } from "../../config/db";

export type BookingStatus = "confirmed" | "cancelled";



export type BookingRow = {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
};

export type BookingWithEventRow = BookingRow & {
  event_title: string;
  event_date: Date;
  event_location: string;
};

const BOOKING_COLUMNS = "id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at";

/**
 * Takes the seats and creates the booking in one statement, so two people can never
 * buy the last seat at the same time. Returns null when there are not enough seats left.
 */
const create = async (eventId: number, attendeeId: number, tickets: number): Promise<BookingRow | null> => {
  const { rows } = await pool.query<BookingRow>(
    `WITH reserved AS (
       UPDATE events
          SET available_seats = available_seats - $2,
              updated_at = NOW()
        WHERE id = $1 AND available_seats >= $2
        RETURNING id, price
     )
     INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     SELECT id, $3, $2, price * $2, 'confirmed' FROM reserved
     RETURNING ${BOOKING_COLUMNS}`,
    [eventId, tickets, attendeeId],
  );
  return rows[0] ?? null;
};

const findByAttendee = async (attendeeId: number): Promise<BookingWithEventRow[]> => {
  const { rows } = await pool.query<BookingWithEventRow>(
    `SELECT b.id, b.event_id, b.attendee_id, b.tickets_booked, b.total_price, b.status,
            b.created_at, b.updated_at,
            e.title AS event_title, e.date AS event_date, e.location AS event_location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
      WHERE b.attendee_id = $1
      ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );
  return rows;
};

const findByIdWithEvent = async (id: number): Promise<BookingWithEventRow | null> => {
  const { rows } = await pool.query<BookingWithEventRow>(
    `SELECT b.id, b.event_id, b.attendee_id, b.tickets_booked, b.total_price, b.status,
            b.created_at, b.updated_at,
            e.title AS event_title, e.date AS event_date, e.location AS event_location
       FROM bookings b
       JOIN events e ON e.id = b.event_id
      WHERE b.id = $1`,
    [id],
  );
  return rows[0] ?? null;
};

/**
 * Marks a confirmed booking as cancelled and gives the seats back to the event,
 * both in a single statement. Returns null if the booking was not confirmed anymore.
 */
const cancel = async (id: number): Promise<BookingRow | null> => {
  const { rows } = await pool.query<BookingRow>(
    `WITH cancelled AS (
       UPDATE bookings
          SET status = 'cancelled',
              updated_at = NOW()
        WHERE id = $1 AND status = 'confirmed'
        RETURNING ${BOOKING_COLUMNS}
     ), released AS (
       UPDATE events e
          SET available_seats = e.available_seats + c.tickets_booked,
              updated_at = NOW()
         FROM cancelled c
        WHERE e.id = c.event_id
     )
     SELECT ${BOOKING_COLUMNS} FROM cancelled`,
    [id],
  );
  return rows[0] ?? null;
};

export const bookingRepository = {
  create,
  findByAttendee,
  findByIdWithEvent,
  cancel,
};
