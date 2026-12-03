import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_INFO,
  dirOf,
  hasLocale,
  localeFromPath,
  localePath,
  publicLocales,
  stripLocale,
} from './config';
import { routeFor } from './routing';

test('the five languages are set up, with English as the default', () => {
  assert.deepEqual([...LOCALES], ['en', 'ar', 'tr', 'am', 'om']);
  assert.equal(DEFAULT_LOCALE, 'en');
  for (const code of LOCALES) {
    assert.ok(LOCALE_INFO[code].native.length > 0 && LOCALE_INFO[code].og.includes('_'), code);
  }
});

test('only Arabic is right to left', () => {
  assert.equal(dirOf('ar'), 'rtl');
  for (const code of LOCALES.filter((c) => c !== 'ar')) assert.equal(dirOf(code), 'ltr', code);
});

test('hasLocale accepts supported languages only', () => {
  assert.ok(hasLocale('om') && hasLocale('en'));
  for (const bad of ['fr', 'EN', '', 'en-US', undefined, null, 3]) assert.equal(hasLocale(bad), false, String(bad));
});

test('English addresses have no prefix and the others do', () => {
  assert.equal(localePath('en', '/work'), '/work');
  assert.equal(localePath('en', '/'), '/');
  assert.equal(localePath('ar', '/work'), '/ar/work');
  assert.equal(localePath('ar', '/'), '/ar');
  assert.equal(localePath('tr', '/work/lumen'), '/tr/work/lumen');
  assert.equal(localePath('am', '/contact#form'), '/am/contact#form');
  assert.equal(localePath('om', '/ask?x=1'), '/om/ask?x=1');
});

test('links that leave the site or stay on the page are not prefixed', () => {
  for (const href of ['https://github.com/x', 'mailto:a@b.c', '#top', '//cdn.example.com/a', 'tel:+1']) {
    assert.equal(localePath('ar', href), href);
  }
});

test('stripLocale and localeFromPath read the prefix', () => {
  assert.equal(stripLocale('/ar/work'), '/work');
  assert.equal(stripLocale('/ar'), '/');
  assert.equal(stripLocale('/ar/'), '/');
  assert.equal(stripLocale('/en/work/lumen'), '/work/lumen');
  assert.equal(stripLocale('/work'), '/work');
  assert.equal(stripLocale('/'), '/');
  assert.equal(stripLocale('/arabic'), '/arabic', 'a longer word is not a prefix');
  assert.equal(localeFromPath('/tr/about'), 'tr');
  assert.equal(localeFromPath('/about'), null);
  assert.equal(localeFromPath('/'), null);
  assert.equal(localeFromPath('/amazing'), null);
});

test('localePath and stripLocale undo each other for every language and page', () => {
  for (const code of LOCALES) {
    for (const page of ['/', '/work', '/work/lumen', '/contact']) {
      const there = localePath(code, page);
      const back = stripLocale(there);
      assert.equal(back, page, `${code} ${page} -> ${there} -> ${back}`);
    }
  }
});

test('production shows English only until all languages are switched on', () => {
  assert.deepEqual([...publicLocales(undefined)], ['en']);
  assert.deepEqual([...publicLocales('')], ['en']);
  assert.deepEqual([...publicLocales('yes')], ['en']);
  assert.deepEqual([...publicLocales('all')], [...LOCALES]);
});

test('the proxy rewrites English, redirects /en, and leaves other languages alone', () => {
  assert.deepEqual(routeFor('/'), { action: 'rewrite', pathname: '/en' });
  assert.deepEqual(routeFor('/work'), { action: 'rewrite', pathname: '/en/work' });
  assert.deepEqual(routeFor('/work/lumen'), { action: 'rewrite', pathname: '/en/work/lumen' });
  assert.deepEqual(routeFor('/does/not/exist'), { action: 'rewrite', pathname: '/en/does/not/exist' });
  assert.deepEqual(routeFor('/en'), { action: 'redirect', pathname: '/' });
  assert.deepEqual(routeFor('/en/work'), { action: 'redirect', pathname: '/work' });
  assert.deepEqual(routeFor('/ar'), { action: 'next' });
  assert.deepEqual(routeFor('/ar/work'), { action: 'next' });
  assert.deepEqual(routeFor('/om/work/lumen/opengraph-image'), { action: 'next' });
  assert.deepEqual(routeFor('/en/opengraph-image'), { action: 'next' });
  assert.deepEqual(routeFor('/en/work/lumen/opengraph-image'), { action: 'next' });
  assert.deepEqual(routeFor('/opengraph-image'), { action: 'rewrite', pathname: '/en/opengraph-image' });
});
