import { Router } from "express";
import auth from "../../middleware/auth";
import validateRequest from "../../middleware/validateRequest";
import { idParamSchema } from "../../utils/commonValidation";
import { eventController } from "./event.controller";
import { eventValidation } from "./event.validation";

const router = Router();

router.post(
  "/",
  auth("organizer"),
  validateRequest({ body: eventValidation.createEventSchema }),
  eventController.createEvent,
);

router.get("/", validateRequest({ query: eventValidation.eventQuerySchema }), eventController.getAllEvents);

router.get("/:id", validateRequest({ params: idParamSchema }), eventController.getEventById);

// any logged-in user can reach these; the service returns 404 / 403 in that order
router.patch(
  "/:id",
  auth(),
  validateRequest({ params: idParamSchema, body: eventValidation.updateEventSchema }),
  eventController.updateEvent,
);

router.delete("/:id", auth(), validateRequest({ params: idParamSchema }), eventController.deleteEvent);

export const eventRoutes = router;
