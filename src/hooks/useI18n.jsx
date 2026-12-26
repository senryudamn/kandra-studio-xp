import { createContext, useContext, useEffect, useMemo } from 'react';
import {
  DEFAULT_LANGUAGE,
  formatCalendarMonthTitle,
  formatDateByLocale,
  formatTimeByLocale,
  getLanguageMeta,
  getWeekdayShortNames,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  t as translateKey,
  tr as translatePhrase
} from '../modules/i18n.js';

const I18nContext = createContext({
  lang: DEFAULT_LANGUAGE,
  locale: 'id-ID',
  languages: SUPPORTED_LANGUAGES,
  meta: getLanguageMeta(DEFAULT_LANGUAGE),
  setLang: () => {},
  t: (key, vars) => translateKey(DEFAULT_LANGUAGE, key, vars),
  tr: (text, vars) => translatePhrase(DEFAULT_LANGUAGE, text, vars),
  formatDate: (date, opts) => formatDateByLocale(DEFAULT_LANGUAGE, date, opts),
  formatTime: (date) => formatTimeByLocale(DEFAULT_LANGUAGE, date),
  formatMonthTitle: (year, month) => formatCalendarMonthTitle(DEFAULT_LANGUAGE, year, month),
  weekdayNames: getWeekdayShortNames(DEFAULT_LANGUAGE)
});

export function I18nProvider({ language = DEFAULT_LANGUAGE, onChangeLanguage, children }) {
  const lang = normalizeLanguage(language);
  const meta = useMemo(() => getLanguageMeta(lang), [lang]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      locale: meta.locale,
      languages: SUPPORTED_LANGUAGES,
      meta,
      setLang: (nextLang) => onChangeLanguage?.(normalizeLanguage(nextLang)),
      t: (key, vars) => translateKey(lang, key, vars),
      tr: (text, vars) => translatePhrase(lang, text, vars),
      formatDate: (date, opts) => formatDateByLocale(lang, date, opts),
      formatTime: (date) => formatTimeByLocale(lang, date),
      formatMonthTitle: (year, month) => formatCalendarMonthTitle(lang, year, month),
      weekdayNames: getWeekdayShortNames(lang)
    }),
    [lang, meta, onChangeLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
