import type { Request, Response } from "express";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";
import { bookingService } from "./booking.service";

const currentUser = (req: Request) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  return req.user;
};

const bookTickets = async (req: Request, res: Response) => {
  const booking = await bookingService.bookTickets(req.body, currentUser(req));
  sendResponse(res, 201, "Tickets booked successfully", booking);
};

const getMyBookings = async (req: Request, res: Response) => {
  const bookings = await bookingService.getMyBookings(currentUser(req).id);
  sendResponse(res, 200, "Bookings retrieved successfully", bookings);
};

const cancelBooking = async (req: Request, res: Response) => {
  const booking = await bookingService.cancelBooking(Number(req.params.id), currentUser(req));
  sendResponse(res, 200, "Booking cancelled successfully", booking);
};

export const bookingController = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
