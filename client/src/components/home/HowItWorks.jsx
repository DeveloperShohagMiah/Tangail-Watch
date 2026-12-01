import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useReducedMotion, useScroll } from 'framer-motion';
import { Activity, ArrowRight, Camera, CheckCircle2, ClipboardCheck, Eye, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { cn } from '@/lib/utils.js';
import { t } from '@/utils/localization.js';

const getSteps = () => [
  { icon: Eye, title: t('Spot an issue'), description: t('Notice a problem in your neighbourhood — a damaged road, blocked drain, or safety concern.') },
  { icon: Camera, title: t('Submit a report'), description: t('Add photos, a description and a location. Sensitive issues can be submitted privately.') },
  { icon: ClipboardCheck, title: t('Moderators review'), description: t('Our team checks each submission before it becomes visible to the community.') },
  { icon: Activity, title: t('Track progress'), description: t('Follow status changes from verification through to resolution on your dashboard.') },
  { icon: CheckCircle2, title: t('See the result'), description: t('Approved reports and resolution updates stay visible so the community stays informed.') },
];

const pad = (value) => String(value).padStart(2, '0');

/**
 * One stop on the journey. The line below the node fills as the row scrolls
 * through the viewport, and the node lights up once it passes the middle.
 */
function StepRow({ step, index, last, reduceMotion }) {
  const rowRef = useRef(null);
  const reached = useInView(rowRef, { once: true, margin: '0px 0px -40% 0px' });
  const { scrollYProgress } = useScroll({ target: rowRef, offset: ['start 60%', 'end 60%'] });
  const on = reduceMotion || reached;

  return (
    <li ref={rowRef} className="relative pb-14 pl-20 last:pb-0">
      {!last && (
        <span aria-hidden className="absolute left-6 top-6 h-full w-px -translate-x-1/2 bg-border">
          <motion.span style={{ scaleY: reduceMotion ? 1 : scrollYProgress }} className="absolute inset-0 origin-top bg-primary" />
        </span>
      )}

      <span
        aria-hidden
        className={cn(
          'absolute left-0 top-0 z-10 grid h-12 w-12 place-items-center rounded-full border text-xs font-semibold tabular-nums ring-8 ring-background transition-colors duration-500 motion-reduce:transition-none',
          on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground',
        )}
      >
        {pad(index + 1)}
      </span>

      <div className={cn('transition-opacity duration-500 motion-reduce:transition-none', on ? 'opacity-100' : 'opacity-45')}>
        <div className="flex min-h-12 items-center justify-between gap-4">
          <h3 className="text-balance text-2xl font-medium tracking-[-0.025em] sm:text-3xl">{step.title}</h3>
          <span className="hidden h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary sm:grid">
            <step.icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
          </span>
        </div>
        <p className="mt-3 max-w-md text-pretty text-base leading-relaxed text-muted-foreground">{step.description}</p>
      </div>
    </li>
  );
}

export function HowItWorks() {
  const reduceMotion = useReducedMotion();
  const steps = getSteps();

  return (
    <section className="py-28 lg:py-40">
      <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-20">
        {/* Story: stays in view while the journey scrolls past */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
          <p className="text-sm font-medium text-primary">{t('How it works')}</p>
          <h2 className="mt-5 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
            {t('From observation to')} {t('impact')}
          </h2>
          <p className="mt-6 max-w-md text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t('From first observation to community update, every step is visible.')}
          </p>

          <div className="mt-10 flex items-start gap-4 border-t border-border/60 pt-8">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="text-sm font-semibold">{t('Moderated every step of the way')}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t('Every report is checked before it appears publicly.')}</p>
            </div>
          </div>

          <Button asChild size="lg" className="group mt-8 h-14 rounded-full py-0 pl-7 pr-2 text-[15px] font-semibold">
            <Link to="/report-issue">
              {t('Start your first report')}
              <span className="ml-3 grid h-10 w-10 place-items-center rounded-full bg-white/15 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none">
                <ArrowRight className="h-4 w-4" aria-hidden />
              </span>
            </Link>
          </Button>
        </div>

        {/* Journey */}
        <ol className="lg:col-span-7">
          {steps.map((step, index) => (
            <StepRow key={step.title} step={step} index={index} last={index === steps.length - 1} reduceMotion={reduceMotion} />
          ))}
        </ol>
      </div>
    </section>
  );
}