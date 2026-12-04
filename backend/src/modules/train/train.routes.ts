import { Router } from "express";
import trainController from "./train.controller.ts";

export const trainRouter = Router();

trainRouter.get("/", trainController.listTrains);
trainRouter.post("/", trainController.createTrain);
trainRouter.patch("/:number", trainController.updateTrain);
