'use client';

/** Opens the browser's print dialog, which can also save the page as a PDF. */
export function PrintButton({ label, className = '' }: { label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      {label}
    </button>
  );
}
