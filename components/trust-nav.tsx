import Link from "next/link";

/** Side menu shared by the About page and the policy pages. */
export function TrustNav() {
  return (
    <nav className="editorial-nav" aria-label="Trust and policies">
      <Link href="/about">About</Link>
      <Link href="/methodology">Calculation methodology</Link>
      <Link href="/sources">Sources</Link>
      <Link href="/editorial-policy">Editorial policy</Link>
      <Link href="/corrections-policy">Corrections policy</Link>
      <Link href="/privacy">Privacy & local data</Link>
      <Link href="/accessibility">Accessibility</Link>
      <Link href="/contact">Contact</Link>
    </nav>
  );
}
