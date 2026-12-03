import test from 'node:test';
import assert from 'node:assert/strict';
import type { ReactElement } from 'react';
import meRaw from '../data/me.json';
import { OG_HEIGHT, OG_WIDTH, ogProjectElement, ogSiteElement } from './og';
import { sanitizeSiteData } from './sanitize';
import type { SiteDataRaw } from './schema';

const site = () => sanitizeSiteData(structuredClone(meRaw) as unknown as SiteDataRaw);

interface Node {
  type: unknown;
  props: { style?: Record<string, unknown>; children?: unknown };
}

function isElement(value: unknown): value is Node {
  return Boolean(value) && typeof value === 'object' && 'props' in (value as object);
}

function childrenOf(node: Node): unknown[] {
  const raw = node.props.children;
  return (Array.isArray(raw) ? raw : [raw]).filter((c) => c !== undefined && c !== null && c !== false);
}

/** The image renderer needs a flex container for any element that holds several children. */
function problems(root: ReactElement): string[] {
  const found: string[] = [];
  const visit = (node: unknown, path: string) => {
    if (!isElement(node)) return;
    const children = childrenOf(node);
    if (node.type === 'div' && children.length > 1 && node.props.style?.display !== 'flex') {
      found.push(`${path}: div with ${children.length} children is not display:flex`);
    }
    for (const child of children) {
      if (typeof child === 'string' && child.trim() === '') found.push(`${path}: empty text`);
      visit(child, `${path}>${String(node.type)}`);
    }
  };
  visit(root, 'root');
  return found;
}

function textOf(node: unknown): string {
  if (typeof node === 'string') return node;
  if (!isElement(node)) return '';
  return childrenOf(node).map(textOf).join(' ');
}

test('the image is a 1200 by 630 social card', () => {
  assert.equal(OG_WIDTH, 1200);
  assert.equal(OG_HEIGHT, 630);
});

test('every project share image is structurally valid and shows its own details', () => {
  const s = site();
  for (const project of s.projects) {
    const element = ogProjectElement(project, s);
    assert.deepEqual(problems(element), [], project.id);
    const text = textOf(element);
    assert.ok(text.includes(project.name), `${project.id} name`);
    assert.ok(text.includes(project.tagline), `${project.id} tagline`);
  }
});

test('the default share image is structurally valid and honest', () => {
  const s = site();
  const element = ogSiteElement(s);
  assert.deepEqual(problems(element), []);
  const text = textOf(element);
  assert.ok(text.includes(s.positioning.primaryTitle));
  assert.ok(!/senior/i.test(text));
});
