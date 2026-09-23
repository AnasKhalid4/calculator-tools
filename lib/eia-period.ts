import snapshot from "../data/eia-residential-electricity-rates.json";

/** The bundled EIA snapshot's data month in words, e.g. "June 2026". */
export const eiaPeriodLabel = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(snapshot.sourcePeriod + "-15T12:00:00Z"));
