import { useEffect, useState } from 'react';
import {
  BUSINESS,
  CONSULTATION_SERVICES,
  PRICING_PACKAGES,
  SERVICES,
  TESTIMONIALS,
  WHY_CHOOSE,
} from '../data/siteData';
import { loadSiteSettings } from '../lib/sanityClient';

const DEFAULT_SETTINGS = {
  business: BUSINESS,
  services: SERVICES,
  pricing: PRICING_PACKAGES,
  consultationServices: CONSULTATION_SERVICES,
  whyChoose: WHY_CHOOSE,
  testimonials: TESTIMONIALS,
};

let cachedSettings = DEFAULT_SETTINGS;
let inflightPromise = null;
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
    refreshStudioSettings();
    return () => {
      listeners.delete(setSettings);
    };
  }, []);

  return settings;
}
