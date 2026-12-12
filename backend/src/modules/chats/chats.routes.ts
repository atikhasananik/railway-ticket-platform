import { Router } from "express";

import { createChat } from "./chats.controller.ts";

/** Dashboard AI assistant. Mounted at `/api/v1/chats`. */
export const chatsRouter = Router();

chatsRouter.post("/", createChat);
