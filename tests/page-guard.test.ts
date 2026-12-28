// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PAGE_ERROR_ATTRIBUTE, pageGuardScript } from "../lib/page-guard";

const page =
  '<header>Site</header><main id="main"><h1>Gas vs. electric dryer</h1><p>Full guide.</p></main><footer>Links</footer>';
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
beforeEach(() => {
  document.documentElement.removeAttribute("id");
  document.head.innerHTML = "<title>Guide</title>";
  document.body.innerHTML = page;
  // oxlint-disable-next-line typescript/no-implied-eval -- runs the exact inline script the page ships.
  new Function(pageGuardScript)();
});
// The first key press stops the guard, so no observer outlives its test.
afterEach(() => dispatchEvent(new Event("keydown")));

describe("page guard", () => {
  it("puts the page back when the framework's error screen replaces it", async () => {
    document.documentElement.id = "__next_error__";
    document.head.innerHTML = "";
    document.body.innerHTML = "<h1>This page couldn’t load</h1>";
    await settle();
    expect(document.querySelector("h1")?.textContent).toBe("Gas vs. electric dryer");
    expect(document.title).toBe("Guide");
    expect(document.documentElement.id).toBe("");
  });
  it("puts the page back when the site's own error screen replaces the main content", async () => {
    document.getElementById("main")!.outerHTML =
      `<main id="main" ${PAGE_ERROR_ATTRIBUTE}=""><h1>The page couldn’t finish loading.</h1></main>`;
    await settle();
    expect(document.querySelector("h1")?.textContent).toBe("Gas vs. electric dryer");
  });
  it("leaves errors visible once the visitor has started using the page", async () => {
    dispatchEvent(new Event("pointerdown"));
    document.getElementById("main")!.outerHTML =
      `<main id="main" ${PAGE_ERROR_ATTRIBUTE}=""><h1>The page couldn’t finish loading.</h1></main>`;
    await settle();
    expect(document.querySelector("h1")?.textContent).toBe("The page couldn’t finish loading.");
  });
  it("does nothing to normal changes on the page", async () => {
    document.querySelector("p")!.textContent = "Updated result.";
    await settle();
    expect(document.querySelector("p")?.textContent).toBe("Updated result.");
  });
});
