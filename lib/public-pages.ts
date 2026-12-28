import publicPages from "../data/public-pages.json";

type PublicPage = { path: string; modified: string; published?: string };
const pages = new Map((publicPages as PublicPage[]).map((page) => [page.path, page]));

/**
 * A page is live once its address is in data/public-pages.json. A finished page that isn't there yet
 * waits in data/waiting-pages.json: the site doesn't serve it, list it or link to it.
 */
export const isLive = (path: string) => pages.has(path);
/** The day a page's content last changed: the same date the sitemap gives. */
export const modifiedOn = (path: string) => pages.get(path)?.modified;
/** The day a page first went live, for pages published from the waiting list. */
export const publishedOn = (path: string) => pages.get(path)?.published;
