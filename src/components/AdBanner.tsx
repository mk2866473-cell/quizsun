interface AdBannerProps {
  slotLabel?: string;
}

export function AdBanner({
  slotLabel = 'Kid-Safe Education Sponsor Slot (728 × 90)',
}: AdBannerProps) {
  return (
    <aside
      aria-label="Advertisement placeholder"
      className="w-full rounded-2xl border border-dashed border-slate-300 bg-slate-100/70 px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left no-print"
    >
      <div>
        <p className="text-xs font-semibold tracking-wide text-slate-500">
          Advertisement
        </p>
        <p className="text-sm font-medium text-slate-700 mt-0.5">{slotLabel}</p>
      </div>
      <span className="text-xs font-medium text-slate-500">
        Ad-free during student quiz play
      </span>
    </aside>
  );
}
