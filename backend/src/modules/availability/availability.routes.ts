import express, { type Request, type Response } from "express";
import app from "../../app.ts";
import availabilityController from "./availability.controller.ts";

const availabilityRouter = express.Router();

availabilityRouter.get("/", availabilityController.getAvailabilityData);

// mount the router on an app
export default availabilityRouter;
