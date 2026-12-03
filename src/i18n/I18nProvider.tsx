'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { dirOf, localePath, type Locale } from './config';
import { en, type Messages } from './messages/en';
import { clientMessages, type ClientMessages } from './messages/shared';

interface I18nValue {
  lang: Locale;
  dir: 'ltr' | 'rtl';
  messages: ClientMessages;
  /** Adds the language prefix to a site address: path('/work') is '/ar/work' in Arabic. */
  path: (href: string) => string;
}

function build(lang: Locale, messages: ClientMessages): I18nValue {
  return { lang, dir: dirOf(lang), messages, path: (href) => localePath(lang, href) };
}

const Context = createContext<I18nValue>(build('en', clientMessages(en as Messages)));

export function I18nProvider({
  lang,
  messages,
  children,
}: {
  lang: Locale;
  messages: ClientMessages;
  children: ReactNode;
}) {
  const value = useMemo(() => build(lang, messages), [lang, messages]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(Context);
}
