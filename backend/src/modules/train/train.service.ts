import type { Request, Response } from "express";
import type { ITrain } from "./train.model.ts";

const loadAllTrain = async (): Promise<ITrain[]> => {
  return train;
};

const train: ITrain[] = [
  {
    number: "701",
    name: "Subarna Express",
    operatorName: "Bangladesh Railway",
    defaultComposition: [
      {
        coachCode: "C",
        classCode: "AC_CHAIR",
        seatCount: 48,
        layout: {
          rows: 12,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
      {
        coachCode: "D",
        classCode: "AC_BERTH",
        seatCount: 32,
        layout: {
          rows: 8,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
    ],
    status: "active",
    createdAt: "2026-01-10T00:00:00.000Z",
    updatedAt: "2026-03-02T11:20:00.000Z",
    schemaVersion: 1,
  },
  {
    number: "703",
    name: "Mohanagar Express",
    operatorName: "Bangladesh Railway",
    defaultComposition: [
      {
        coachCode: "A",
        classCode: "SNIGDHA",
        seatCount: 40,
        layout: {
          rows: 10,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
      {
        coachCode: "B",
        classCode: "SHOVAN",
        seatCount: 60,
        layout: {
          rows: 15,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
    ],
    status: "active",
    createdAt: "2026-02-15T08:00:00.000Z",
    updatedAt: "2026-04-10T10:30:00.000Z",
    schemaVersion: 1,
  },
  {
    number: "705",
    name: "Ekota Express",
    operatorName: "Bangladesh Railway",
    defaultComposition: [
      {
        coachCode: "F",
        classCode: "AC_CHAIR",
        seatCount: 48,
        layout: {
          rows: 12,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
      {
        coachCode: "G",
        classCode: "SHOVAN",
        seatCount: 60,
        layout: {
          rows: 15,
          columns: 4,
          aisleAfter: 2,
          orientation: "forward",
        },
      },
    ],
    status: "retired",
    createdAt: "2026-03-20T09:00:00.000Z",
    updatedAt: "2026-05-12T14:45:00.000Z",
    schemaVersion: 1,
  },
];


export default {
    loadAllTrain
}