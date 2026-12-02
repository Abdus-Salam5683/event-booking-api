import express, { type Application, type Request, type Response } from "express";
import globalErrorHandler from "./middleware/globalErrorHandler";
import notFound from "./middleware/notFound";
import { authRoutes } from "./modules/auth/auth.route";
import { bookingRoutes } from "./modules/booking/booking.route";
import { eventRoutes } from "./modules/event/event.route";

const app: Application = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Event & Ticket Booking API is running",
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use(notFound);
app.use(globalErrorHandler);

export default app;


// src/app.ts