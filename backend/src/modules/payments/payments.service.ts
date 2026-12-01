import { paymentsCollection, type IPayment } from "./payments.model.ts";

const loadPaymentsData = async (): Promise<IPayment[] | any> => {
  return paymentsCollection.find().toArray();
};

export default {
  loadPaymentsData,
};
