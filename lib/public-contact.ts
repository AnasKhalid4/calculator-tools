import identity from "@/data/public-site.json";

// Public identity supplied by the operator. Never put credentials in this file.
export const operatorName = identity.operatorName;
export const contactEmail = identity.contactEmail;
export const contactHref = `mailto:${contactEmail}?subject=${encodeURIComponent("RealCostTools question or correction")}`;
