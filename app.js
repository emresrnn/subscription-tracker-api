import express from "express";
import { PORT } from "./config/env.js";
import userRouter from "./routes/user.routes.js";
import authRouter from "./routes/auth.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import connectToDatabase from "./database/mongodb.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import limiter from "./middlewares/rate.middleware.js"
import blockBots from "./middlewares/bot-blocker.middleware.js";
import cron from "node-cron";
import { checkAndSendReminderEmails } from "./services/reminder.service.js";

cron.schedule("0 9 * * *", () => {
  console.log("[Cron] Yaklaşan abonelik yenilemeleri taranıyor...");
  checkAndSendReminderEmails();
});

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use(blockBots);

app.use("/api/v1/auth",limiter, authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);

app.get("/", (req, res) => {
  res.send("Welcome to the API!");
});

app.use(errorMiddleware);

app.listen(PORT, async () => {
  console.log(`Subscription Tracker API is running on http://localhost:${PORT}`)
  await connectToDatabase();  
});

export default app;