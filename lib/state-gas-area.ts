// The EIA gasoline area that covers each state: its own average where EIA reports one, otherwise
// the smallest region it belongs to. From EIA's "Map of states in each region" and its glossary
// entry for PADD, which places D.C. in the Central Atlantic region (both read by 28 Dec 2026).
const areas: Record<string, string[]> = {
  sca: ["CA"],
  sco: ["CO"],
  sfl: ["FL"],
  sma: ["MA"],
  smn: ["MN"],
  sny: ["NY"],
  soh: ["OH"],
  stx: ["TX"],
  swa: ["WA"],
  r1x: ["CT", "ME", "NH", "RI", "VT"],
  r1y: ["DE", "DC", "MD", "NJ", "PA"],
  r1z: ["GA", "NC", "SC", "VA", "WV"],
  r20: ["IL", "IN", "IA", "KS", "KY", "MI", "MO", "NE", "ND", "OK", "SD", "TN", "WI"],
  r30: ["AL", "AR", "LA", "MS", "NM"],
  r40: ["ID", "MT", "UT", "WY"],
  r5xca: ["AK", "AZ", "HI", "NV", "OR"],
};
export const gasAreaByState: Record<string, string> = Object.fromEntries(
  Object.entries(areas).flatMap(([area, codes]) => codes.map((code) => [code, area])),
);
