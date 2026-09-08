export const validMeasurementId = (value: string) => /^G-[A-Z0-9]{6,20}$/.test(value);
export const measurementId = (process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "").trim();
export const analyticsConfigured =
  process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === "true" && validMeasurementId(measurementId);
