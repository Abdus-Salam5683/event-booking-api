import { pool } from "../../config/db";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

export type EventRow = {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
};

export type EventWithOrganizerRow = EventRow & {
  organizer_name: string;
  organizer_email: string;
};

const EVENT_COLUMNS = `id, title, description, category, date, location, total_seats,
  available_seats, price, organizer_id, created_at, updated_at`;

// columns a PATCH request is allowed to touch, in a fixed order
const UPDATABLE_COLUMNS = ["title", "description", "category", "date", "location", "total_seats", "price"] as const;

const create = async (data: CreateEventInput, organizerId: number): Promise<EventRow> => {
  const { rows } = await pool.query<EventRow>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING ${EVENT_COLUMNS}`,
    [data.title, data.description, data.category, data.date, data.location, data.total_seats, data.price, organizerId],
  );
  return rows[0]!;
};

const findAll = async (search?: string): Promise<EventRow[]> => {
  if (search) {
    const { rows } = await pool.query<EventRow>(
      `SELECT ${EVENT_COLUMNS}
         FROM events
        WHERE title ILIKE $1 OR description ILIKE $1
        ORDER BY created_at DESC, id DESC`,
      [`%${search}%`],
    );
    return rows;
  }

  const { rows } = await pool.query<EventRow>(
    `SELECT ${EVENT_COLUMNS} FROM events ORDER BY created_at DESC, id DESC`,
  );
  return rows;
};

const findById = async (id: number): Promise<EventRow | null> => {
  const { rows } = await pool.query<EventRow>(`SELECT ${EVENT_COLUMNS} FROM events WHERE id = $1`, [id]);
  return rows[0] ?? null;
};

const findByIdWithOrganizer = async (id: number): Promise<EventWithOrganizerRow | null> => {
  const { rows } = await pool.query<EventWithOrganizerRow>(
    `SELECT e.id, e.title, e.description, e.category, e.date, e.location, e.total_seats,
            e.available_seats, e.price, e.organizer_id, e.created_at, e.updated_at,
            u.name AS organizer_name, u.email AS organizer_email
       FROM events e
       JOIN users u ON u.id = e.organizer_id
      WHERE e.id = $1`,
    [id],
  );
  return rows[0] ?? null;
};

// total tickets held by confirmed bookings of an event
const countSoldTickets = async (eventId: number): Promise<number> => {
  const { rows } = await pool.query<{ sold: string }>(
    `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
      WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return Number(rows[0]?.sold ?? 0);
};

const update = async (id: number, data: UpdateEventInput): Promise<EventRow | null> => {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let totalParam = "";

  for (const column of UPDATABLE_COLUMNS) {
    if (data[column] === undefined) continue;
    values.push(data[column]);
    setClauses.push(`${column} = $${values.length}`);
    if (column === "total_seats") totalParam = `$${values.length}`;
  }

  values.push(id);
  const idParam = `$${values.length}`;

  if (totalParam) {
    // recalculate from the confirmed bookings inside the same statement
    setClauses.push(
      `available_seats = ${totalParam}::int - (
         SELECT COALESCE(SUM(tickets_booked), 0)
           FROM bookings
          WHERE event_id = ${idParam} AND status = 'confirmed'
       )`,
    );
  }

  setClauses.push("updated_at = NOW()");

  const { rows } = await pool.query<EventRow>(
    `UPDATE events SET ${setClauses.join(", ")} WHERE id = ${idParam} RETURNING ${EVENT_COLUMNS}`,
    values,
  );
  return rows[0] ?? null;
};

const remove = async (id: number): Promise<void> => {
  await pool.query("DELETE FROM events WHERE id = $1", [id]);
};

export const eventRepository = {
  create,
  findAll,
  findById,
  findByIdWithOrganizer,
  countSoldTickets,
  update,
  remove,
};
