// Small, sequential, read-only HTTP checks; this is not an attack/load test.
import { mkdir, writeFile } from "node:fs/promises";
const origin = new URL(process.argv[2] || "http://127.0.0.1:3004").origin;
const checks = [];
const check = (name, passed, detail) => checks.push({ name, passed, detail });
const request = (path, headers = {}) =>
  fetch(new URL(path, origin), {
    headers,
    signal: AbortSignal.timeout(20000),
  });
for (const path of ["/", "/privacy", "/tools/commute-cost", "/missing-security-check-page"]) {
  const response = await request(path);
  check(
    `${path}: status`,
    response.status === (path.startsWith("/missing-") ? 404 : 200),
    response.status,
  );
  for (const [header, value] of Object.entries({
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
    "x-dns-prefetch-control": "off",
  }))
    check(
      `${path}: ${header}`,
      response.headers.get(header) === value,
      response.headers.get(header),
    );
  const csp = response.headers.get("content-security-policy") || "";
  for (const directive of [
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "upgrade-insecure-requests",
  ])
    check(
      `${path}: CSP ${directive}`,
      csp.split(";").some((part) => part.trim() === directive),
      csp,
    );
  check(
    `${path}: HSTS`,
    /max-age=(?:31536000|63072000)/.test(response.headers.get("strict-transport-security") || ""),
    response.headers.get("strict-transport-security"),
  );
  const html = await response.text();
  check(
    `${path}: no active advertising or analytics script`,
    !/<script[^>]+src=["'][^"']*(?:googletagmanager|googlesyndication|doubleclick)/i.test(html),
    "Unconfigured-provider build only",
  );
}
for (const path of [
  "/.env",
  "/.env.local",
  "/.git/config",
  "/package-lock.json",
  "/reports/qa-security.json",
]) {
  const response = await request(path);
  check(`${path}: not publicly served`, [403, 404].includes(response.status), response.status);
  await response.body?.cancel();
}
const contact = await request("/.well-known/security.txt");
const contactText = await contact.text();
check(
  "security.txt contact and unexpired record",
  contact.status === 200 &&
    contactText.includes("Contact: mailto:anaskhalid40400@gmail.com") &&
    Date.parse(contactText.match(/^Expires: (.+)$/m)?.[1] || "") > Date.now(),
  contact.status,
);
const robots = await request("/robots.txt");
check("robots accessible", robots.status === 200, await robots.text());
// User-Agent compatibility only: impersonating this string does NOT verify Googlebot identity or WAF behavior.
for (const userAgent of ["Googlebot", "Mediapartners-Google", "AdsBot-Google"]) {
  const response = await request("/", { "user-agent": userAgent });
  check(
    `${userAgent}: public page accessible (UA check only)`,
    response.status === 200,
    response.status,
  );
  await response.body?.cancel();
}
await mkdir("reports", { recursive: true });
const report = {
  origin,
  checkedAt: new Date().toISOString(),
  checks,
  failures: checks.filter((item) => !item.passed),
};
const output = process.argv[3] || "reports/qa-security.json";
await writeFile(output, JSON.stringify(report, null, 2) + "\n");
console.log(
  JSON.stringify({ origin, checks: checks.length, failures: report.failures, output }, null, 2),
);
if (report.failures.length) process.exitCode = 1;
