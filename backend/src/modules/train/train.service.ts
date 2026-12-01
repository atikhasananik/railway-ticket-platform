import type { Request, Response } from "express";
import { trainCollaction, type ITrain } from "./train.model.ts";

const loadAllTrain = async (): Promise<ITrain[]> => {
  return trainCollaction.find().toArray()
};



export default {
    loadAllTrain
}