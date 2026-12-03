import { notFound } from 'next/navigation';

/**
 * Catches every address that matches no page, so a wrong link shows the 404 page
 * in the visitor's language, inside the normal site layout.
 */
export default function CatchAll(): never {
  notFound();
}
