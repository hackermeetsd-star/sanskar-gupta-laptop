import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SavedScheme, Scheme, SchemeTranslationContent } from '../types';
import { LANGUAGES } from '../i18n';
import {
  INDIAN_STATES_CG,
  INDIAN_STATES_HI,
  SCHEME_CATEGORIES_CG,
  SCHEME_CATEGORIES_HI,
  SCHEME_ENUM_CG,
  SCHEME_ENUM_HI,
  SCHEME_UI_LABELS,
} from '../data/schemeUiTranslations';
import { DOC_CATEGORY_TRANSLATIONS, DOC_UI_LABELS } from '../data/docUiTranslations';
import { DOCUMENT_CATEGORIES } from '../data/documentsSeed';
import { SCHEME_CATEGORIES } from '../data/schemeCategories';
import { INDIAN_STATES_AND_UTS } from '../data/indianStatesDistricts';

const SCHEME_CACHE_KEY = 'schemesetu_scheme_tr_v1';
const TEXT_CACHE_KEY = 'schemesetu_text_tr_v1';

type SchemeCacheMap = Record<string, Record<string, SchemeTranslationContent>>;
type TextCacheMap = Record<string, Record<string, string>>;

interface SchemeTranslationContextValue {
  language: string;
  st: (key: string) => string;
  dtDoc: (key: string) => string;
  tCategory: (cat?: string) => string;
  tDocCategory: (cat?: string) => string;
  tState: (state?: string) => string;
  tEnum: (val?: string) => string;
  tDynamic: (text?: string) => string;
  getTranslatedScheme: (scheme: Scheme) => Scheme;
  getTranslatedSavedScheme: (saved: SavedScheme) => SavedScheme;
  isSchemeFullyTranslated: (scheme: Scheme) => boolean;
  ensureSchemeFullTranslation: (scheme: Scheme, forceRetry?: boolean) => Promise<{ ok: boolean; error?: string }>;
  ensureSchemesCardTranslations: (schemes: Scheme[], forceRetry?: boolean) => Promise<void>;
  translateDynamicTexts: (texts: string[], forceRetry?: boolean) => Promise<boolean>;
  batchTranslating: boolean;
  batchError: string;
  translatingSchemeIds: Record<string, boolean>;
  schemeUnavailableErrors: Record<string, string>;
}

const SchemeTranslationContext = createContext<SchemeTranslationContextValue | null>(null);

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveSchemeCacheStorage(data: SchemeCacheMap) {
  try {
    const entries = Object.entries(data);
    const trimmed = entries.length > 250 ? Object.fromEntries(entries.slice(-250)) : data;
    localStorage.setItem(SCHEME_CACHE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota issues
  }
}

function saveTextCacheStorage(data: TextCacheMap) {
  try {
    localStorage.setItem(TEXT_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

export const SchemeTranslationProvider: React.FC<{
  language: string;
  children: React.ReactNode;
}> = ({ language, children }) => {
  const [schemeCache, setSchemeCache] = useState<SchemeCacheMap>(() =>
    loadJsonStorage<SchemeCacheMap>(SCHEME_CACHE_KEY, {})
  );
  const [textCache, setTextCache] = useState<TextCacheMap>(() =>
    loadJsonStorage<TextCacheMap>(TEXT_CACHE_KEY, {})
  );
  const [translatingSchemeIds, setTranslatingSchemeIds] = useState<Record<string, boolean>>({});
  const [schemeUnavailableErrors, setSchemeUnavailableErrors] = useState<Record<string, string>>({});
  const [batchTranslatingCount, setBatchTranslatingCount] = useState(0);
  const [batchError, setBatchError] = useState('');

  const schemeCacheRef = useRef(schemeCache);
  schemeCacheRef.current = schemeCache;

  const textCacheRef = useRef(textCache);
  textCacheRef.current = textCache;

  const inFlightFullRef = useRef<Map<string, Promise<{ ok: boolean; error?: string }>>>(new Map());
  const inFlightBatchIdsRef = useRef<Set<string>>(new Set());
  const inFlightTextsRef = useRef<Set<string>>(new Set());
  const uiPackLoadedRef = useRef<Set<string>>(new Set());
  const quotaCooldownUntilRef = useRef<number>(0);

  const getLanguageName = useCallback((code: string) => {
    return LANGUAGES.find(l => l.code === code)?.name || code;
  }, []);

  const mergeTextsIntoCache = useCallback((lang: string, map: Record<string, string>) => {
    if (!map || Object.keys(map).length === 0) return;
    setTextCache(prev => {
      const next: TextCacheMap = {
        ...prev,
        [lang]: { ...(prev[lang] || {}), ...map },
      };
      saveTextCacheStorage(next);
      return next;
    });
  }, []);

  const buildCoreUiTexts = useCallback(
    (targetLang: string): string[] => {
      const items: string[] = [];
      for (const [k, enVal] of Object.entries(SCHEME_UI_LABELS.en)) {
        if (targetLang === 'cg' && SCHEME_UI_LABELS.cg?.[k]) continue;
        items.push(enVal);
      }
      const docLangMap = DOC_UI_LABELS[targetLang];
      for (const [k, enVal] of Object.entries(DOC_UI_LABELS.en)) {
        if (docLangMap?.[k]) continue;
        items.push(enVal);
      }
      if (targetLang !== 'hi' && targetLang !== 'cg') {
        items.push(...SCHEME_CATEGORIES);
        items.push(...INDIAN_STATES_AND_UTS.map(s => s.state));
        items.push(...Object.keys(SCHEME_ENUM_HI));
      }
      if (!DOC_CATEGORY_TRANSLATIONS[targetLang]) {
        items.push(...DOCUMENT_CATEGORIES);
      }
      return items;
    },
    []
  );

  const translateDynamicTexts = useCallback(
    async (texts: string[], forceRetry = false): Promise<boolean> => {
      if (language === 'en' || texts.length === 0) return true;
      if (!forceRetry && quotaCooldownUntilRef.current > Date.now()) return false;
      const existingMap = textCacheRef.current[language] || {};
      const missing = Array.from(
        new Set(
          texts
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
            .map(t => t.trim())
        )
      ).filter(t => {
        if (language === 'hi' && (SCHEME_CATEGORIES_HI[t] || INDIAN_STATES_HI[t] || SCHEME_ENUM_HI[t])) {
          return false;
        }
        if (language === 'cg' && (SCHEME_CATEGORIES_CG[t] || INDIAN_STATES_CG[t] || SCHEME_ENUM_CG[t])) {
          return false;
        }
        if (existingMap[t]) return false;
        const flightKey = `${language}::${t}`;
        if (inFlightTextsRef.current.has(flightKey)) return false;
        return true;
      });

      if (missing.length === 0) return true;

      let allOk = true;
      for (let i = 0; i < missing.length; i += 200) {
        if (!forceRetry && quotaCooldownUntilRef.current > Date.now()) {
          allOk = false;
          break;
        }
        const chunk = missing.slice(i, i + 200);
        chunk.forEach(t => inFlightTextsRef.current.add(`${language}::${t}`));
        try {
          const res = await fetch('/api/schemes/translate-texts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetLanguage: language,
              targetLanguageName: getLanguageName(language),
              texts: chunk,
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (data?.translations) {
            mergeTextsIntoCache(language, data.translations);
          }
          if (!res.ok) {
            allOk = false;
            if (res.status === 429 || res.status === 503) {
              quotaCooldownUntilRef.current = Date.now() + 2 * 60 * 1000;
              setBatchError(data.error || 'Translation quota temporarily reached.');
              break;
            }
          }
        } catch {
          allOk = false;
          break;
        } finally {
          chunk.forEach(t => inFlightTextsRef.current.delete(`${language}::${t}`));
        }
      }
      return allOk;
    },
    [language, getLanguageName, mergeTextsIntoCache]
  );

  // Clear batch error cleanly when language changes and hydrate UI dictionary for non-en/non-hi languages
  useEffect(() => {
    setBatchError('');
    if (language === 'en' || language === 'hi' || uiPackLoadedRef.current.has(language)) {
      return;
    }
    let cancelled = false;
    const coreTexts = buildCoreUiTexts(language);
    translateDynamicTexts(coreTexts).then(ok => {
      if (!cancelled && ok) {
        uiPackLoadedRef.current.add(language);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [language, buildCoreUiTexts, translateDynamicTexts]);

  const tDynamic = useCallback(
    (text?: string): string => {
      if (!text) return '';
      if (language === 'en') return text;
      const trimmed = text.trim();
      if (language === 'hi') {
        if (SCHEME_CATEGORIES_HI[trimmed]) return SCHEME_CATEGORIES_HI[trimmed];
        if (INDIAN_STATES_HI[trimmed]) return INDIAN_STATES_HI[trimmed];
        if (SCHEME_ENUM_HI[trimmed]) return SCHEME_ENUM_HI[trimmed];
      }
      if (language === 'cg') {
        if (SCHEME_CATEGORIES_CG[trimmed]) return SCHEME_CATEGORIES_CG[trimmed];
        if (INDIAN_STATES_CG[trimmed]) return INDIAN_STATES_CG[trimmed];
        if (SCHEME_ENUM_CG[trimmed]) return SCHEME_ENUM_CG[trimmed];
      }
      return textCache[language]?.[trimmed] || text;
    },
    [language, textCache]
  );

  const st = useCallback(
    (key: string): string => {
      const enVal = SCHEME_UI_LABELS.en[key] ?? key;
      if (language === 'en') return enVal;
      if (SCHEME_UI_LABELS[language]?.[key]) {
        return SCHEME_UI_LABELS[language][key];
      }
      return textCache[language]?.[enVal] || enVal;
    },
    [language, textCache]
  );

  const dtDoc = useCallback(
    (key: string): string => {
      const enVal = DOC_UI_LABELS.en[key] ?? key;
      if (language === 'en') return enVal;
      if (DOC_UI_LABELS[language]?.[key]) {
        return DOC_UI_LABELS[language][key];
      }
      return textCache[language]?.[enVal] || enVal;
    },
    [language, textCache]
  );

  const tCategory = useCallback(
    (cat?: string): string => {
      if (!cat) return '';
      if (language === 'en') return cat;
      if (language === 'hi') {
        return SCHEME_CATEGORIES_HI[cat] || textCache[language]?.[cat] || cat;
      }
      if (language === 'cg') {
        return SCHEME_CATEGORIES_CG[cat] || textCache[language]?.[cat] || cat;
      }
      return textCache[language]?.[cat] || cat;
    },
    [language, textCache]
  );

  const tDocCategory = useCallback(
    (cat?: string): string => {
      if (!cat) return '';
      if (language === 'en') return cat;
      if (DOC_CATEGORY_TRANSLATIONS[language]?.[cat]) {
        return DOC_CATEGORY_TRANSLATIONS[language][cat];
      }
      return textCache[language]?.[cat] || cat;
    },
    [language, textCache]
  );

  const tState = useCallback(
    (state?: string): string => {
      if (!state) return '';
      if (language === 'en') return state === 'All' ? 'All India' : state;
      if (language === 'hi') {
        return INDIAN_STATES_HI[state] || textCache[language]?.[state] || state;
      }
      if (language === 'cg') {
        return INDIAN_STATES_CG[state] || textCache[language]?.[state] || state;
      }
      return textCache[language]?.[state] || (state === 'All' ? tDynamic('All India') : state);
    },
    [language, textCache, tDynamic]
  );

  const tEnum = useCallback(
    (val?: string): string => {
      if (!val) return '';
      if (language === 'en') return val;
      if (language === 'hi') {
        return SCHEME_ENUM_HI[val] || textCache[language]?.[val] || val;
      }
      if (language === 'cg') {
        return SCHEME_ENUM_CG[val] || textCache[language]?.[val] || val;
      }
      return textCache[language]?.[val] || val;
    },
    [language, textCache]
  );

  const getCachedLangContent = useCallback(
    (schemeId: string, dbTranslations?: Record<string, SchemeTranslationContent>): SchemeTranslationContent | undefined => {
      if (language === 'en') return undefined;
      const clientTr = schemeCache[schemeId]?.[language];
      const dbTr = dbTranslations?.[language];
      if (!clientTr && !dbTr) return undefined;
      if (clientTr?._level === 'full') return clientTr;
      if (dbTr?._level === 'full') return dbTr;
      return { ...(dbTr || {}), ...(clientTr || {}) };
    },
    [language, schemeCache]
  );

  const isSchemeFullyTranslated = useCallback(
    (scheme: Scheme): boolean => {
      if (language === 'en') return true;
      const tr = getCachedLangContent(scheme.id, scheme.translations);
      return Boolean(tr?._level === 'full' && tr.title && tr.description && tr.benefits);
    },
    [language, getCachedLangContent]
  );

  const getTranslatedScheme = useCallback(
    (scheme: Scheme): Scheme => {
      if (language === 'en') return scheme;
      const tr = getCachedLangContent(scheme.id, scheme.translations);

      const translatedReasons = scheme.evaluation_reasons?.map(r => tDynamic(r));

      return {
        ...scheme,
        title: tr?.title || (language === 'hi' && scheme.name_hi ? scheme.name_hi : scheme.title),
        department: tr?.department || scheme.department,
        type: (tr?.type as any) || tEnum(scheme.type),
        state_applicability: tr?.state_applicability || tState(scheme.state_applicability),
        category: tr?.category || tCategory(scheme.category),
        subcategory: tr?.subcategory || (scheme.subcategory ? tCategory(scheme.subcategory) : undefined),
        description: tr?.description || scheme.description,
        benefits: tr?.benefits || scheme.benefits,
        financial_amount: tr?.financial_amount || scheme.financial_amount,
        eligibility_summary: tr?.eligibility_summary || scheme.eligibility_summary,
        income_limit_text: tr?.income_limit_text || (scheme.income_limit_text ? tEnum(scheme.income_limit_text) : undefined),
        gender_req: tr?.gender_req || tEnum(scheme.gender_req),
        occupation_req: tr?.occupation_req || tEnum(scheme.occupation_req),
        category_req: tr?.category_req || tEnum(scheme.category_req),
        education_req: tr?.education_req || tEnum(scheme.education_req),
        beneficiary_groups: tr?.beneficiary_groups?.length ? tr.beneficiary_groups : scheme.beneficiary_groups,
        documents: tr?.documents?.length ? tr.documents : scheme.documents,
        application_process: tr?.application_process || scheme.application_process,
        offline_process: tr?.application_process || scheme.offline_process,
        application_start_date: tr?.application_start_date || (scheme.application_start_date ? tEnum(scheme.application_start_date) : undefined),
        application_end_date: tr?.application_end_date || (scheme.application_end_date ? tEnum(scheme.application_end_date) : undefined),
        application_status: (tr?.application_status as any) || tEnum(scheme.application_status || 'Open'),
        deadline_alert: tr?.deadline_alert || scheme.deadline_alert,
        faqs: tr?.faqs?.length ? tr.faqs : scheme.faqs,
        evaluation_reasons: translatedReasons,
      };
    },
    [language, getCachedLangContent, tEnum, tState, tCategory, tDynamic]
  );

  const getTranslatedSavedScheme = useCallback(
    (saved: SavedScheme): SavedScheme => {
      if (language === 'en') return saved;
      const tr = getCachedLangContent(saved.scheme_id, saved.translations);
      return {
        ...saved,
        title: tr?.title || (language === 'hi' && saved.name_hi ? saved.name_hi : saved.title),
        department: tr?.department || saved.department,
        type: (tr?.type as any) || tEnum(saved.type),
        state_applicability: tr?.state_applicability || tState(saved.state_applicability),
        category: tr?.category || (saved.category ? tCategory(saved.category) : undefined),
        benefits: tr?.benefits || saved.benefits,
        financial_amount: tr?.financial_amount || saved.financial_amount,
      };
    },
    [language, getCachedLangContent, tEnum, tState, tCategory]
  );

  const ensureSchemeFullTranslation = useCallback(
    async (scheme: Scheme, forceRetry = false): Promise<{ ok: boolean; error?: string }> => {
      if (language === 'en') return { ok: true };

      const existing =
        schemeCacheRef.current[scheme.id]?.[language] || scheme.translations?.[language];
      if (!forceRetry && existing?._level === 'full' && existing.title && existing.description) {
        return { ok: true };
      }

      const flightKey = `full:${scheme.id}:${language}`;
      const existingPromise = inFlightFullRef.current.get(flightKey);
      if (existingPromise) {
        return existingPromise;
      }

      const errKey = `${scheme.id}::${language}`;
      setSchemeUnavailableErrors(prev => {
        if (!prev[errKey]) return prev;
        const copy = { ...prev };
        delete copy[errKey];
        return copy;
      });
      setTranslatingSchemeIds(prev => ({ ...prev, [scheme.id]: true }));

      const promise = (async () => {
        try {
          const res = await fetch(`/api/schemes/${encodeURIComponent(scheme.id)}/translate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              targetLanguage: language,
              targetLanguageName: getLanguageName(language),
            }),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok || !data.translation) {
            const msg = data.error || 'Translation currently unavailable.';
            setSchemeUnavailableErrors(prev => ({ ...prev, [errKey]: msg }));
            return { ok: false, error: msg };
          }

          setSchemeCache(prev => {
            const next: SchemeCacheMap = {
              ...prev,
              [scheme.id]: {
                ...(prev[scheme.id] || {}),
                [language]: data.translation,
              },
            };
            saveSchemeCacheStorage(next);
            return next;
          });

          return { ok: true };
        } catch {
          const msg = 'Unable to connect to translation service. Showing original verified English content.';
          setSchemeUnavailableErrors(prev => ({ ...prev, [errKey]: msg }));
          return { ok: false, error: msg };
        } finally {
          inFlightFullRef.current.delete(flightKey);
          setTranslatingSchemeIds(prev => {
            const copy = { ...prev };
            delete copy[scheme.id];
            return copy;
          });
        }
      })();

      inFlightFullRef.current.set(flightKey, promise);
      return promise;
    },
    [language, getLanguageName]
  );

  const ensureSchemesCardTranslations = useCallback(
    async (schemes: Scheme[], forceRetry = false): Promise<void> => {
      if (language === 'en' || schemes.length === 0) return;

      const missingIds: string[] = [];
      const preSeedFromDb: Record<string, SchemeTranslationContent> = {};

      for (const s of schemes) {
        const dbTr = s.translations?.[language];
        const clientTr = schemeCacheRef.current[s.id]?.[language];

        if (dbTr && dbTr.title && dbTr.description && (!clientTr || (dbTr._level === 'full' && clientTr._level !== 'full'))) {
          preSeedFromDb[s.id] = dbTr;
        }

        const effective = clientTr?._level === 'full' ? clientTr : dbTr?._level === 'full' ? dbTr : clientTr || dbTr;
        const hasCardFields = Boolean(effective?.title && effective?.description && effective?.benefits);
        const flightKey = `${s.id}::${language}`;

        if ((!hasCardFields || forceRetry) && !inFlightBatchIdsRef.current.has(flightKey)) {
          missingIds.push(s.id);
        }
      }

      if (Object.keys(preSeedFromDb).length > 0) {
        setSchemeCache(prev => {
          const next = { ...prev };
          for (const [sid, tr] of Object.entries(preSeedFromDb)) {
            next[sid] = { ...(next[sid] || {}), [language]: tr };
          }
          saveSchemeCacheStorage(next);
          return next;
        });
      }

      if (missingIds.length === 0) return;
      if (forceRetry) {
        quotaCooldownUntilRef.current = 0;
        if (language !== 'hi') {
          const coreTexts = buildCoreUiTexts(language);
          translateDynamicTexts(coreTexts, true).then(ok => {
            if (ok) uiPackLoadedRef.current.add(language);
          });
        }
      } else if (quotaCooldownUntilRef.current > Date.now()) {
        return;
      }

      setBatchError('');
      const chunks: string[][] = [];
      for (let i = 0; i < missingIds.length; i += 24) {
        chunks.push(missingIds.slice(i, i + 24));
      }

      setBatchTranslatingCount(c => c + 1);
      try {
        for (const batchIds of chunks) {
          batchIds.forEach(id => inFlightBatchIdsRef.current.add(`${id}::${language}`));
          try {
            const res = await fetch('/api/schemes/translate-batch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                schemeIds: batchIds,
                targetLanguage: language,
                targetLanguageName: getLanguageName(language),
              }),
            });
            const data = await res.json().catch(() => ({}));
            if (data?.translations && Object.keys(data.translations).length > 0) {
              setSchemeCache(prev => {
                const next = { ...prev };
                for (const [sid, tr] of Object.entries<SchemeTranslationContent>(data.translations)) {
                  const prevLang = next[sid]?.[language];
                  if (prevLang?._level === 'full' && tr._level !== 'full') continue;
                  next[sid] = { ...(next[sid] || {}), [language]: tr };
                }
                saveSchemeCacheStorage(next);
                return next;
              });
            }
            if (!res.ok) {
              setBatchError(data.error || 'Some scheme translations are temporarily unavailable.');
              if (res.status === 429 || res.status === 503) {
                quotaCooldownUntilRef.current = Date.now() + 2 * 60 * 1000;
                break;
              }
            }
          } catch {
            setBatchError('Translation service unavailable — showing original verified English content.');
            break;
          } finally {
            batchIds.forEach(id => inFlightBatchIdsRef.current.delete(`${id}::${language}`));
          }
        }
      } finally {
        setBatchTranslatingCount(c => Math.max(0, c - 1));
      }
    },
    [language, getLanguageName, buildCoreUiTexts, translateDynamicTexts]
  );

  const value = useMemo<SchemeTranslationContextValue>(
    () => ({
      language,
      st,
      dtDoc,
      tCategory,
      tDocCategory,
      tState,
      tEnum,
      tDynamic,
      getTranslatedScheme,
      getTranslatedSavedScheme,
      isSchemeFullyTranslated,
      ensureSchemeFullTranslation,
      ensureSchemesCardTranslations,
      translateDynamicTexts,
      batchTranslating: batchTranslatingCount > 0,
      batchError,
      translatingSchemeIds,
      schemeUnavailableErrors,
    }),
    [
      language,
      st,
      dtDoc,
      tCategory,
      tDocCategory,
      tState,
      tEnum,
      tDynamic,
      getTranslatedScheme,
      getTranslatedSavedScheme,
      isSchemeFullyTranslated,
      ensureSchemeFullTranslation,
      ensureSchemesCardTranslations,
      translateDynamicTexts,
      batchTranslatingCount,
      batchError,
      translatingSchemeIds,
      schemeUnavailableErrors,
    ]
  );

  return (
    <SchemeTranslationContext.Provider value={value}>
      {children}
    </SchemeTranslationContext.Provider>
  );
};

export function useSchemeTranslation() {
  const ctx = useContext(SchemeTranslationContext);
  if (!ctx) {
    throw new Error('useSchemeTranslation must be used within SchemeTranslationProvider');
  }
  return ctx;
}
