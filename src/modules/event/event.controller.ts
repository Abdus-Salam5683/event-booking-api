import type { Request, Response } from "express";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";
import { eventService } from "./event.service";

const currentUser = (req: Request) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  return req.user;
};

const createEvent = async (req: Request, res: Response) => {
  // organizer_id always comes from the token, never from the body
  const event = await eventService.createEvent(req.body, currentUser(req).id);
  sendResponse(res, 201, "Event created successfully", event);
};

const getAllEvents = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
  const events = await eventService.getAllEvents(search);
  sendResponse(res, 200, "Events retrieved successfully", events);
};

const getEventById = async (req: Request, res: Response) => {
  const event = await eventService.getEventById(Number(req.params.id));
  sendResponse(res, 200, "Event retrieved successfully", event);
};

const updateEvent = async (req: Request, res: Response) => {
  const event = await eventService.updateEvent(Number(req.params.id), req.body, currentUser(req));
  sendResponse(res, 200, "Event updated successfully", event);
};

const deleteEvent = async (req: Request, res: Response) => {
  await eventService.deleteEvent(Number(req.params.id), currentUser(req));
  sendResponse(res, 200, "Event deleted successfully", null);
};

export const eventController = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
