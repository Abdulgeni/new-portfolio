import { statSync } from 'node:fs';
import path from 'node:path';

/** Where optional files live inside public/. Add them later and the site picks them up. */
export const CV_PDF_PATH = '/cv/abdulgeni-abdulaziz-cv.pdf';
export const PORTRAIT_PATH = '/images/portrait.jpg';

/**
 * Each check below spells out one fixed path. The build can then see exactly which file is read,
 * instead of having to assume that any file in the project might be needed.
 */
function isFile(absolutePath: string): boolean {
  try {
    return statSync(absolutePath).isFile();
  } catch {
    return false;
  }
}

/** True when public/cv/abdulgeni-abdulaziz-cv.pdf exists. */
export function hasCvPdf(): boolean {
  return isFile(path.join(process.cwd(), 'public', 'cv', 'abdulgeni-abdulaziz-cv.pdf'));
}

/** True when public/images/portrait.jpg exists. */
export function hasPortrait(): boolean {
  return isFile(path.join(process.cwd(), 'public', 'images', 'portrait.jpg'));
}
