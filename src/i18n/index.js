import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getStoredString, storeString } from '@/src/utils/storage';
import en from './en';

const STORAGE_KEY = 'petup_language';
const HEBREW = /[\u0590-\u05ff]/;

// Module state so t() and styles work outside React; the layout remounts the screens when it changes.
let language = 'he';

export const isHebrew = () => language === 'he';

/** Before a choice is saved: Hebrew in Israel or on a Hebrew phone, English everywhere else. */
function defaultLanguage() {
  try {
    const { locale, timeZone } = Intl.DateTimeFormat().resolvedOptions();
    const inIsrael = ['Asia/Jerusalem', 'Asia/Tel_Aviv', 'Israel'].includes(timeZone);
    return inIsrael || /^(he|iw)\b/.test(locale) ? 'he' : 'en';
  } catch {
    return 'he';
  }
}

const normalize = (text) => text.replace(/[\u200e\u200f]/g, '').replace(/\s+/g, ' ').trim();

function lookup(key) {
  if (en[key]) return en[key];
  // Dog tags are shown without their check mark.
  const tag = en[`✔ ${key}`];
  if (tag) return tag.replace('✔ ', '');
  const age = key.match(/^(\d+) (שנים|חודשים)$/);
  if (age) return `${age[1]} ${age[2] === 'שנים' ? 'years' : 'months'}`;
  if (key.includes(', ')) {
    const parts = key.split(', ').map((part) => en[part]);
    if (parts.every(Boolean)) return parts.join(', ');
  }
  const traits = key.match(/^תכונות: (.+)$/);
  if (traits) return `Traits: ${lookup(traits[1]) ?? traits[1]}`;
  return null;
}

/** Translates Hebrew UI text. Text without a translation, such as what users wrote, is returned as is. */
export function t(text, params) {
  if (typeof text !== 'string') return text;
  let result = text;
  if (language === 'en' && HEBREW.test(text)) {
    const translated = lookup(normalize(text));
    if (translated != null) {
      result = text.match(/^\s*/)[0].replace(/ +/g, ' ') + translated + text.match(/\s*$/)[0].replace(/ +/g, ' ');
    } else if (text.includes('\n')) {
      result = text.split('\n').map((line) => t(line)).join('\n');
    }
  }
  if (params) {
    result = result.replace(/\{(\w+)\}/g, (match, name) => String(params[name] ?? match));
  }
  return result;
}

const LanguageContext = createContext({ language: 'he', setLanguage: () => {} });

export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }) {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    getStoredString(STORAGE_KEY)
      .catch(() => null)
      .then((stored) => {
        language = stored === 'en' || stored === 'he' ? stored : defaultLanguage();
        setCurrent(language);
      });
  }, []);

  const setLanguage = useCallback((next) => {
    language = next;
    setCurrent(next);
    void storeString(STORAGE_KEY, next);
  }, []);

  const value = useMemo(() => ({ language: current, setLanguage }), [current, setLanguage]);

  if (!current) return null;
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
