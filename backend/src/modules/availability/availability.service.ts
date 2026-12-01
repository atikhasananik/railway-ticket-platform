import type { IIsAvailable } from "./availability.model.ts"

const isAvailabile = async ():Promise<IIsAvailable> => {
  return {"isAvailable": true}
}

export default {
    isAvailabile
}