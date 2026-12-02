import { Router } from "express";
import auth from "../../middleware/auth";
import validateRequest from "../../middleware/validateRequest";
import { idParamSchema } from "../../utils/commonValidation";
import { bookingController } from "./booking.controller";
import { bookingValidation } from "./booking.validation";


const router = Router();

router.post(
  "/",
  auth("attendee", "organizer"),
  validateRequest({ body: bookingValidation.createBookingSchema }),
  bookingController.bookTickets,
);



router.get("/", auth(), bookingController.getMyBookings);

router.patch("/:id/cancel", auth(), validateRequest({ params: idParamSchema }), bookingController.cancelBooking);

export const bookingRoutes = router;
