export function AdSlot({ placement }: { placement: "after-content" | "directory-footer" }) {
  if (process.env.NEXT_PUBLIC_ADS_ENABLED !== "true") return null;
  // Inventory placeholder only. No vendor scripts or requests are included.
  return (
    <aside className="ad-slot" aria-label="Advertisement space" data-placement={placement}>
      <span>Advertisement</span>
    </aside>
  );
}
