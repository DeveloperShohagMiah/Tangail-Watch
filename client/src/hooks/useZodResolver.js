import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLanguage } from './useLanguage.js';

/** Rebuild a Zod resolver whenever the active language changes. */
export function useZodResolver(schemaFactory) {
  const { language } = useLanguage();
  return useMemo(() => zodResolver(schemaFactory()), [schemaFactory, language]);
}
