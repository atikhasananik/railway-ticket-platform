import cors from "cors";
import express, { type Express } from "express";

import { env, trustProxy } from "./config/env.ts";
import { sendProblem } from "./lib/problem.ts";
import { errorHandler } from "./middleware/error-handler.ts";
import { securityHeaders } from "./middleware/security-headers.ts";
import { router } from "./routes/index.ts";

const app: Express = express();

// Express does not believe X-Forwarded-For by default, so `req.ip` is the
// socket peer. Behind a reverse proxy that is the proxy itself, which would
// give every client the same rate-limit bucket; the value comes from validated
// configuration and is never a bare `true`, so a client cannot choose its own
// `req.ip` either.
app.set("trust proxy", trustProxy);
// The framework version is not information a client needs.
app.disable("x-powered-by");

app.use(securityHeaders);
app.use(cors({ origin: env.FRONTEND_ORIGIN, credentials: true }));
// Chat histories can carry 12 long messages, so that route needs more room
// than the rest of the JSON API.
app.use("/api/v1/chats", express.json({ limit: "128kb" }));
app.use(express.json({ limit: "32kb" }));
// SSLCommerz callbacks are posted as HTML form data, so parse both formats.
app.use(express.urlencoded({ extended: false, limit: "32kb" }));
app.use("/api/v1", router);

// Unknown paths answer with the same problem+json contract as every other
// error (09 §0.5). Express's default handler would return an HTML page, which
// also replaces the security headers set above with its own policy.
app.use((request, response) => {
  sendProblem(response, 404, "not_found", "Not found");
});

app.use(errorHandler);

export default app;
