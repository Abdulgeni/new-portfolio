import type { ElementType } from 'react';
import type { DataText } from './glossary';

/**
 * Shows text that was already translated on the server (see localizeCard). It is the browser-safe
 * twin of <Data>: it never loads the glossary, so client components can use it.
 */
export function Shown({
  value,
  as,
  className,
}: {
  value: DataText;
  as?: ElementType;
  className?: string;
}) {
  const Tag: ElementType = as ?? 'span';
  return (
    <Tag className={className} {...value.attrs}>
      {value.text}
    </Tag>
  );
}
