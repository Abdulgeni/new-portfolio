import { Fragment } from 'react';

/** Shows text where the words between *stars* get the gold accent style. */
export function Accent({ text, className = 'gold-text italic' }: { text: string; className?: string }) {
  return (
    <>
      {text.split('*').map((part, index) =>
        index % 2 === 1 ? (
          <span key={index} className={className}>
            {part}
          </span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  );
}
