import type { Request, Response } from "express";
import availabilityService from "./availability.service.ts";

const getAvailabilityData = async (req: Request, res: Response) => {
  const isAvailabile = await availabilityService.isAvailabile();

  res.send({ data: isAvailabile });
};

export default {
  getAvailabilityData,
};
