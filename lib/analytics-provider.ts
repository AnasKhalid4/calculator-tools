import pages from "@/data/public-pages.json";
import { configureAnalytics, type AnalyticsPayload } from "./analytics";
import { validMeasurementId } from "./analytics-config";
export { validMeasurementId, analyticsConfigured, measurementId } from "./analytics-config";

export const CONSENT_KEY = "us-decision-tools:analytics-consent:v1";
let sessionChoice: "accepted" | "declined" | null = null;
type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
  [key: `ga-disable-${string}`]: boolean;
};
const siteOrigin = "https://realcosttools.online";
// Unknown routes may contain private text. Only measured public routes are sent.
export function analyticsPage(path: string) {
  const pathname = path.split(/[?#]/)[0];
  return pages.some((page) => page.path === pathname) ? siteOrigin + pathname : null;
}
export function analyticsReferrer(value: string) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.origin + "/" : "";
  } catch {
    return "";
  }
}
export function privacySignal() {
  return (
    navigator.doNotTrack === "1" ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}
export function readConsent(): "accepted" | "declined" | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === "accepted" || value === "declined" ? value : null;
  } catch {
    return sessionChoice;
  }
}
export function saveConsent(value: "accepted" | "declined") {
  sessionChoice = value;
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* Session choice still applies. */
  }
  window.dispatchEvent(new Event("analytics-consent-change"));
}
export function stopAnalytics(id: string) {
  configureAnalytics(undefined);
  if (!validMeasurementId(id)) return;
  const win = window as unknown as AnalyticsWindow;
  win[`ga-disable-${id}`] = true;
  // Remove only this integration's cookies, including GA's parent-domain variant.
  try {
    for (const name of ["_ga", `_ga_${id.slice(2)}`]) {
      document.cookie = `${name}=; Max-Age=0; Path=/`;
      const parts = location.hostname.split(".");
      for (let i = 0; i < parts.length - 1; i++) {
        document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${parts.slice(i).join(".")}`;
      }
    }
  } catch {
    /* Collection is disabled even when browser cookie access is blocked. */
  }
}
export function startAnalytics(id: string, pathname: string) {
  const page = analyticsPage(pathname);
  if (!validMeasurementId(id) || !page || privacySignal()) return null;
  const win = window as unknown as AnalyticsWindow;
  win[`ga-disable-${id}`] = false;
  win.dataLayer ??= [];
  win.gtag ??= function () {
    // eslint-disable-next-line prefer-rest-params -- Preserve Google's documented gtag arguments queue format.
    win.dataLayer!.push(arguments);
  };
  const gtag = win.gtag;
  const pageParams = () => ({
    page_location: analyticsPage(location.pathname) ?? siteOrigin + "/",
    page_referrer: analyticsReferrer(document.referrer),
    page_title: "RealCostTools",
  });
  // Basic consent: this code is called only after opting in. No denied-state pings.
  if (!document.getElementById("realcosttools-ga4")) {
    gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: 60 * 60 * 24 * 90,
      ...pageParams(),
    });
    const script = document.createElement("script");
    script.id = "realcosttools-ga4";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    script.referrerPolicy = "strict-origin";
    document.head.appendChild(script);
  }
  configureAnalytics((payload: AnalyticsPayload) => {
    if (win[`ga-disable-${id}`] || privacySignal() || !analyticsPage(location.pathname)) return;
    gtag("event", payload.event, {
      send_to: id,
      tool_id: payload.tool,
      ...(payload.targetTool ? { target_tool_id: payload.targetTool } : {}),
      ...pageParams(),
    });
  });
  return (path: string) => {
    const safePage = analyticsPage(path);
    if (!safePage || win[`ga-disable-${id}`] || privacySignal()) return;
    gtag("config", id, { ...pageParams(), page_location: safePage, send_page_view: false });
    gtag("event", "page_view", { send_to: id, ...pageParams(), page_location: safePage });
  };
}
