import { useEffect, useState } from 'react';
import {
  BUSINESS,
  CONSULTATION_SERVICES,
  PRICING_PACKAGES,
  SERVICES,
  WHY_CHOOSE,
} from '../data/siteData';
import publishedReviews from '../data/publishedReviews.json';
import { loadSiteSettings } from '../lib/sanityClient';

const DEFAULT_SETTINGS = {
  business: BUSINESS,
  services: SERVICES,
  pricing: PRICING_PACKAGES,
  consultationServices: CONSULTATION_SERVICES,
  whyChoose: WHY_CHOOSE,
  testimonials: publishedReviews,
};

let cachedSettings = DEFAULT_SETTINGS;
let inflightPromise = null;
let lastRefresh = 0;
const listeners = new Set();

function mergeSettings(raw) {
  if (!raw || typeof raw !== 'object') return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    business: {
      ...BUSINESS,
      ...(raw.business || {}),
      social: {
        ...BUSINESS.social,
        ...(raw.business?.social || {}),
      },
      logo: {
        ...BUSINESS.logo,
        ...(raw.business?.logo || {}),
      },
    },
  };
}

function notifyListeners(next) {
  cachedSettings = next;
  for (const listener of listeners) {
    listener(next);
  }
}

export async function refreshStudioSettings() {
  if (typeof window === 'undefined') return cachedSettings;
  if (!inflightPromise) {
    inflightPromise = loadSiteSettings()
      .then((raw) => {
        if (raw) {
          const merged = mergeSettings(raw);
          lastRefresh = Date.now();
          notifyListeners(merged);
          return merged;
        }
        return cachedSettings;
      })
      .finally(() => {
        inflightPromise = null;
      });
  }
  return inflightPromise;
}

export function useStudioSettings() {
  const [settings, setSettings] = useState(cachedSettings);

  useEffect(() => {
    listeners.add(setSettings);
    setSettings(cachedSettings);
    if (Date.now() - lastRefresh > 60000) refreshStudioSettings();
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  return settings;
}
