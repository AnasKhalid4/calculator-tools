import Link from "next/link";
export default function NotFound() {
  return (
    <main className="shell not-found" id="main" tabIndex={-1}>
      <p className="eyebrow">404 / PAGE NOT FOUND</p>
      <h1>Let’s get back to your decision.</h1>
      <p>This page is unavailable. Explore the four calculators or return to the homepage.</p>
      <Link className="button" href="/tools">
        Explore the tools ↗
      </Link>
    </main>
  );
}
