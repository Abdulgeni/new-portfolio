import test from 'node:test';
import assert from 'node:assert/strict';
import { STATUS_LABELS, formatMonth, formatRange } from './format';
import { PROJECT_STATUSES } from './constants';

test('formatMonth handles year, month and present', () => {
  assert.equal(formatMonth('2023'), '2023');
  assert.equal(formatMonth('2026-06'), 'Jun 2026');
  assert.equal(formatMonth('2025-10'), 'Oct 2025');
  assert.equal(formatMonth('present'), 'Present');
});

test('formatRange joins start and end', () => {
  assert.equal(formatRange('2026-06', '2026-08'), 'Jun 2026 – Aug 2026');
  assert.equal(formatRange('2023', 'present'), '2023 – Present');
});

test('every project status has a label', () => {
  for (const status of PROJECT_STATUSES) {
    assert.ok(STATUS_LABELS[status], `missing label for ${status}`);
  }
});
