import Image from 'next/image';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/** The portrait when the photo has been added to public/, a monogram until then. */
export function ProfilePortrait({
  name,
  src,
  alt,
  monogramAlt,
  note,
}: {
  name: string;
  src: string | null;
  alt: string;
  monogramAlt: string;
  /** A short line under the photo, such as saying it was edited with AI. Shown only with a photo. */
  note?: string;
}) {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm">
      <div aria-hidden="true" className="absolute inset-6 rounded-[2rem] bg-accent/20 blur-3xl" />
      <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-line bg-surface-strong shadow-2xl">
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 380px, 80vw"
            className="object-cover"
          />
        ) : (
          <div
            role="img"
            aria-label={monogramAlt}
            className="flex h-full w-full items-center justify-center bg-linear-to-br from-surface to-surface-strong"
          >
            <span className="gold-text font-display text-9xl font-medium italic" lang="en" dir="ltr">
              {initials(name)}
            </span>
          </div>
        )}
      </div>
      {src && note ? <p className="mt-3 text-center text-xs text-muted">{note}</p> : null}
    </div>
  );
}
