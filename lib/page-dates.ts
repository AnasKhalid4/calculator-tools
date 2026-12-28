import publicPages from "../data/public-pages.json";
/** The day a page's content last changed: the same date the sitemap gives. */
export const modifiedOn = (path: string) => publicPages.find((p) => p.path === path)?.modified;
