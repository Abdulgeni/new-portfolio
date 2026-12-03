import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CV_PDF_PATH, PORTRAIT_PATH, hasCvPdf, hasPortrait } from './files';

test('the optional asset paths are stable and match the files that are checked', () => {
  assert.equal(CV_PDF_PATH, '/cv/abdulgeni-abdulaziz-cv.pdf');
  assert.equal(PORTRAIT_PATH, '/images/portrait.jpg');
});

test('the CV and portrait are found when present, and only when they are real files', () => {
  const original = process.cwd();
  const root = mkdtempSync(path.join(os.tmpdir(), 'site-'));
  try {
    process.chdir(root);
    assert.equal(hasCvPdf(), false, 'no public folder yet');
    assert.equal(hasPortrait(), false);

    mkdirSync(path.join(root, 'public', 'cv'), { recursive: true });
    mkdirSync(path.join(root, 'public', 'images'), { recursive: true });
    writeFileSync(path.join(root, 'public', 'cv', 'abdulgeni-abdulaziz-cv.pdf'), 'x');
    assert.equal(hasCvPdf(), true);
    assert.equal(hasPortrait(), false, 'one file does not imply the other');

    // A folder with the portrait's name is not a file.
    mkdirSync(path.join(root, 'public', 'images', 'portrait.jpg'));
    assert.equal(hasPortrait(), false);
    rmSync(path.join(root, 'public', 'images', 'portrait.jpg'), { recursive: true });
    writeFileSync(path.join(root, 'public', 'images', 'portrait.jpg'), 'x');
    assert.equal(hasPortrait(), true);
  } finally {
    process.chdir(original);
    rmSync(root, { recursive: true, force: true });
  }
});
