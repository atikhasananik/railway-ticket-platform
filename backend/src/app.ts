import cors from "cors";
import express, { type Express } from "express";

import { errorHandler } from "./middleware/error-handler.ts";
import { router } from "./routes/index.ts";

const app: Express = express();
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

app.use(cors({ origin: frontendOrigin, credentials: true }));
app.use(express.json({ limit: "32kb" }));
app.use("/api/v1", router);
app.use(errorHandler);

export default app;
