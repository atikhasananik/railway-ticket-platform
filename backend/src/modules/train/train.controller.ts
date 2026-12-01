import type { Request, Response } from "express";


export const getAllTrains = async (req:Request,res:Response) => {
  res.send({data:[11,22,33]})
}


export default {
    getAllTrains
}