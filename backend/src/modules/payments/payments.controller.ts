import type { Request, Response } from "express";
import paymentsService from "./payments.service.ts";

const getPayments = async (req: Request, res: Response) => {
    const paymentsData = await paymentsService.loadPaymentsData()
  res.send({ data: paymentsData });
};


export default{
    getPayments
}