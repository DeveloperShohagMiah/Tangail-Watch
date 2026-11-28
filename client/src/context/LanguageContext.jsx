import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  getLanguage,
  setLanguage as setLanguageUtil,
  subscribeLanguage,
  t,
  localeTag,
  formatLocalDate,
  formatLocalDateTime,
  formatLocalNumber,
} from '@/utils/localization.js';

const LanguageContext = React.createContext(null);

export function LanguageProvider({ children }) {
  const [language, setCurrentLanguage] = React.useState(getLanguage);
  const [isSwitching, setIsSwitching] = React.useState(false);
  const timers = React.useRef([]);

  React.useEffect(() => {
    document.documentElement.lang = language === 'bn' ? 'bn' : 'en';
    document.documentElement.dataset.language = language;
    return subscribeLanguage(setCurrentLanguage);
  }, [language]);

  React.useEffect(() => {
    document.documentElement.dataset.langSwitching = isSwitching ? 'true' : 'false';
  }, [isSwitching]);

  React.useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  // Fade a soft veil in, swap the copy while it is opaque, then fade it away.
  const changeLanguage = React.useCallback(
    (next) => {
      const target = next === 'en' ? 'en' : 'bn';
      if (target === language || isSwitching) return;

      setIsSwitching(true);
      timers.current.push(
        window.setTimeout(() => {
          setLanguageUtil(target);
          timers.current.push(window.setTimeout(() => setIsSwitching(false), 90));
        }, 190),
      );
    },
    [language, isSwitching],
  );

  const value = React.useMemo(
    () => ({
      language,
      setLanguage: changeLanguage,
      t,
      locale: localeTag(),
      formatDate: formatLocalDate,
      formatDateTime: formatLocalDateTime,
      formatNumber: formatLocalNumber,
    }),
    [language, changeLanguage],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {isSwitching && (
          <motion.div
            key="language-veil"
            className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.19, ease: 'easeOut' }}
            aria-hidden="true"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 8 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="glass inline-flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs font-bold text-primary shadow-xl"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              {language === 'bn' ? 'EN' : 'বাং'}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </LanguageContext.Provider>
  );
}

export { LanguageContext };
