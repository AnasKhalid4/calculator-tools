"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="shell not-found" id="main" tabIndex={-1} data-page-error="">
      <p className="eyebrow">PAGE UNAVAILABLE</p>
      <h1>The page couldn’t finish loading.</h1>
      <p>Your previously saved scenarios remain in this browser. Try loading the page again.</p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
