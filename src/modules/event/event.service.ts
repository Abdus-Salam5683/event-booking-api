import AppError from "../../utils/AppError";
import type { JwtUser } from "../../utils/jwt";
import { eventRepository, type EventRow } from "./event.repository";
import type { CreateEventInput, UpdateEventInput } from "./event.validation";

// 404 first, then ownership (403) - same order for update and delete
const getOwnedEvent = async (id: number, user: JwtUser): Promise<EventRow> => {
  const event = await eventRepository.findById(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (user.role !== "organizer" || event.organizer_id !== user.id) {
    throw new AppError(403, "You can only modify events that you organize");
  }
  return event;
};

const createEvent = async (payload: CreateEventInput, organizerId: number) => {
  return eventRepository.create(payload, organizerId);
};

const getAllEvents = async (search?: string) => {
  return eventRepository.findAll(search || undefined);
};

const getEventById = async (id: number) => {
  const row = await eventRepository.findByIdWithOrganizer(id);
  if (!row) {
    throw new AppError(404, "Event not found");
  }

  const { organizer_name, organizer_email, created_at, updated_at, ...event } = row;

  return {
    ...event,
    organizer: {
      id: row.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
    created_at,
    updated_at,
  };
};

const updateEvent = async (id: number, payload: UpdateEventInput, user: JwtUser) => {
  await getOwnedEvent(id, user);

  if (payload.total_seats !== undefined) {
    const sold = await eventRepository.countSoldTickets(id);
    if (payload.total_seats < sold) {
      throw new AppError(
        400,
        `total_seats cannot be lower than the tickets already sold (${sold})`,
      );
    }
  }

  const updated = await eventRepository.update(id, payload);
  if (!updated) {
    throw new AppError(404, "Event not found");
  }
  return updated;
};

const deleteEvent = async (id: number, user: JwtUser) => {
  await getOwnedEvent(id, user);

  const sold = await eventRepository.countSoldTickets(id);
  if (sold > 0) {
    throw new AppError(400, "This event has confirmed bookings and cannot be deleted");
  }

  await eventRepository.remove(id);
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
