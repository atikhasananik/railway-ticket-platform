import type { ITrain } from "./train.model.ts";

/**
 * Resolves the fare for one travel class. New trains store an explicit
 * `classFares` entry; trains created before class pricing fall back to the
 * single `fare` that every class shares.
 *
 * Fares are stored as whole BDT on the train and converted to integer minor
 * units only at the API boundary.
 */
export function classFareBdt(
  train: Pick<ITrain, "fare" | "classFares">,
  classCode: string,
): number | null {
  if (train.classFares && train.classFares.length > 0) {
    const entry = train.classFares.find(
      (classFare) => classFare.classCode === classCode,
    );

    return typeof entry?.fare === "number" && Number.isFinite(entry.fare)
      ? entry.fare
      : null;
  }

  return typeof train.fare === "number" && Number.isFinite(train.fare)
    ? train.fare
    : null;
}

/** Class fare in integer minor units, or `null` when the class is unpriced. */
export function classFareMinor(
  train: Pick<ITrain, "fare" | "classFares">,
  classCode: string,
): number | null {
  const fare = classFareBdt(train, classCode);
  return fare === null ? null : Math.round(fare * 100);
}

/** Lowest advertised fare, used for `fareMinor` on search and seat responses. */
export function minimumFareBdt(
  train: Pick<ITrain, "fare" | "classFares">,
): number | null {
  const fares = (train.classFares ?? [])
    .map((classFare) => classFare.fare)
    .filter((fare) => Number.isFinite(fare));

  if (fares.length > 0) return Math.min(...fares);

  return typeof train.fare === "number" && Number.isFinite(train.fare)
    ? train.fare
    : null;
}

/** Lowest advertised fare in integer minor units. */
export function minimumFareMinor(
  train: Pick<ITrain, "fare" | "classFares">,
): number | null {
  const fare = minimumFareBdt(train);
  return fare === null ? null : Math.round(fare * 100);
}
