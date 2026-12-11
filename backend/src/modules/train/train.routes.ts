import { Router } from "express";

import { coachRouter } from "../coach/coach.routes.ts";
import { rosterRouter } from "../roster/roster.routes.ts";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.listTrains);
trainRouter.get("/search", trainController.listTrainsPublic);
trainRouter.use("/:id/coaches", coachRouter);
trainRouter.use("/:id/roster", rosterRouter);
trainRouter.get("/:id", trainController.getTrainPublic);
trainRouter.post("/", trainController.createTrain);
trainRouter.patch("/:id", trainController.updateTrain);
trainRouter.delete("/:id", trainController.deleteTrain);
