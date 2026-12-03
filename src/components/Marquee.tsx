import type { DataText } from '@/i18n/glossary';

const ITEM =
  'me-3 shrink-0 rounded-full border border-line bg-surface/60 px-4 py-2 font-mono text-xs text-muted backdrop-blur';

/**
 * A slow, endless strip of names. The second copy is hidden from screen readers.
 * Each name arrives already translated, or marked as English when it is a product name.
 */
export function Marquee({ items, label }: { items: DataText[]; label: string }) {
  return (
    <div className="marquee" role="group" aria-label={label}>
      <ul className="marquee-track">
        {items.map((item) => (
          <li key={item.text} className={ITEM} {...item.attrs}>
            {item.text}
          </li>
        ))}
        {items.map((item) => (
          <li key={`copy-${item.text}`} aria-hidden="true" className={ITEM} {...item.attrs}>
            {item.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
