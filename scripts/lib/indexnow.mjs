// The parts of IndexNow submission that need no network. Docs: https://www.indexnow.org/documentation
export const host = "realcosttools.online";
export const origin = "https://" + host;
/** Also served as a text file at the site's root, which proves the site is ours. */
export const key = "58ff488d7edaad692291d5474a1d621e";
export const keyFile = `public/${key}.txt`;
export const endpoint = "https://api.indexnow.org/indexnow";

/** Paths that are new, have a new date, or are gone, comparing two versions of data/public-pages.json. */
export function changedPaths(before, after) {
  const old = new Map(before.map((p) => [p.path, p.modified]));
  const now = new Set(after.map((p) => p.path));
  return [
    ...after.filter((p) => old.get(p.path) !== p.modified).map((p) => p.path),
    ...before.filter((p) => !now.has(p.path)).map((p) => p.path),
  ];
}

export function payload(paths) {
  return {
    host,
    key,
    keyLocation: `${origin}/${key}.txt`,
    urlList: [...new Set(paths)].map((path) => new URL(path, origin).href),
  };
}

/** True once the live sitemap gives the same date for every page as data/public-pages.json. */
export function sitemapMatches(xml, pages) {
  const dates = new Map(
    [...xml.matchAll(/<loc>([^<]+)<\/loc>[\s\S]*?<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [
      new URL(m[1]).pathname,
      m[2].slice(0, 10),
    ]),
  );
  return dates.size === pages.length && pages.every((p) => dates.get(p.path) === p.modified);
}

export const meaning = {
  200: "received",
  202: "received; the key is still being checked",
  400: "the request was malformed",
  403: "the key file wasn't found or doesn't match",
  422: "an address isn't on this site, or the key doesn't match",
  429: "too many submissions; wait a day",
};
