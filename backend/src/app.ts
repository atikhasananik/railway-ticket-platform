import cors from "cors";
import express, { type Express } from "express";

import { errorHandler } from "./middleware/error-handler.ts";
import { router } from "./routes/index.ts";

const app: Express = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

app.use(cors({ origin: frontendOrigin, credentials: true }));
// Chat histories can carry 12 long messages, so that route needs more room
// than the rest of the JSON API.
app.use("/api/v1/chats", express.json({ limit: "128kb" }));
app.use(express.json({ limit: "32kb" }));
// SSLCommerz callbacks are posted as HTML form data, so parse both formats.
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.use("/api/v1", router);
app.use(errorHandler);

export default app;
