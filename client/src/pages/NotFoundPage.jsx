import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass, ArrowLeft, Search } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { useLanguage } from '@/hooks/useLanguage.js';

export default function NotFoundPage() {
  const { t } = useLanguage();
  return (
    <div className="relative isolate flex min-h-[70svh] flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <div className="gradient-mesh pointer-events-none absolute inset-0 -z-20 opacity-70" />
      <div className="grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-50" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-80 w-80 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-primary/20 blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, scale: 0.8, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="glass mb-7 grid h-20 w-20 place-items-center rounded-3xl text-primary shadow-xl"
      >
        <Compass className="h-9 w-9 animate-float" />
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="text-gradient text-7xl font-black leading-none tracking-tighter sm:text-8xl"
      >
        404
      </motion.p>
      <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">{t('This page could not be found')}</h1>
      <p className="mt-3 max-w-md text-pretty text-sm leading-relaxed text-muted-foreground">
        {t('The link may be broken or the page may have moved. Let’s get you back on track.')}
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Button asChild className="rounded-full"><Link to="/"><ArrowLeft className="h-4 w-4" />{t('Back home')}</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link to="/reports"><Search className="h-4 w-4" />{t("Browse reports")}</Link></Button>
      </div>
    </div>
  );
}
