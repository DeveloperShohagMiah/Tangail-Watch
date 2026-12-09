import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button.jsx';
import { Skeleton } from '@/components/ui/skeleton.jsx';
import { SectionHeading } from '@/components/common/SectionHeading.jsx';
import { Stagger, StaggerItem } from '@/components/common/Reveal.jsx';
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi.js';
import { CategoryIcon, cn } from '@/lib/utils.js';
import { t } from '@/utils/localization.js';

// Soft, distinct accents keep the compact tiles lively without leaving the palette.
const tones = [
  { icon: 'bg-emerald-500/10 text-emerald-700 ring-emerald-500/15 dark:text-emerald-300', hover: 'group-hover:bg-emerald-500 group-hover:text-white' },
  { icon: 'bg-sky-500/10 text-sky-700 ring-sky-500/15 dark:text-sky-300', hover: 'group-hover:bg-sky-500 group-hover:text-white' },
  { icon: 'bg-amber-500/10 text-amber-700 ring-amber-500/15 dark:text-amber-300', hover: 'group-hover:bg-amber-500 group-hover:text-white' },
  { icon: 'bg-violet-500/10 text-violet-700 ring-violet-500/15 dark:text-violet-300', hover: 'group-hover:bg-violet-500 group-hover:text-white' },
  { icon: 'bg-rose-500/10 text-rose-700 ring-rose-500/15 dark:text-rose-300', hover: 'group-hover:bg-rose-500 group-hover:text-white' },
  { icon: 'bg-teal-500/10 text-teal-700 ring-teal-500/15 dark:text-teal-300', hover: 'group-hover:bg-teal-500 group-hover:text-white' },
];

function CategoryTile({ category, index, featured }) {
  const tone = tones[index % tones.length];

  return (
    <StaggerItem className="h-full">
      <Link
        to={`/reports?category=${category.id}`}
        className={cn(
          'group focus-ring relative flex h-full min-h-[9.5rem] flex-col overflow-hidden rounded-2xl border p-4 transition-all duration-500 motion-reduce:transition-none',
          featured
            ? 'border-white/10 bg-deep text-white shadow-[0_18px_40px_-24px_rgba(6,78,59,0.6)] hover:-translate-y-1 hover:border-emerald-300/40'
            : 'border-border/60 bg-card/80 hover:-translate-y-1 hover:border-primary/40 hover:bg-card hover:shadow-[0_18px_40px_-24px_rgba(6,78,59,0.4)]',
        )}
      >
        <span
          aria-hidden
          className={cn(
            'pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full blur-2xl transition-opacity duration-500 motion-reduce:transition-none',
            featured ? 'bg-emerald-400/20 opacity-70 group-hover:opacity-100' : 'bg-primary/10 opacity-0 group-hover:opacity-100',
          )}
        />
        <span
          aria-hidden
          className={cn(
            'absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent',
            featured ? 'via-emerald-300/60' : 'opacity-0 transition-opacity duration-500 group-hover:opacity-100 motion-reduce:transition-none',
          )}
        />

        <span className="relative flex items-start justify-between">
          <span
            className={cn(
              'grid h-10 w-10 place-items-center rounded-xl ring-1 ring-inset transition-colors duration-500 motion-reduce:transition-none',
              featured
                ? 'bg-white/10 text-emerald-300 ring-white/10 group-hover:bg-emerald-400 group-hover:text-deep'
                : cn(tone.icon, tone.hover),
            )}
          >
            <CategoryIcon name={category.icon} className="h-[18px] w-[18px]" />
          </span>
          <ArrowUpRight
            className={cn(
              'h-4 w-4 transition-all duration-500 motion-reduce:transition-none',
              featured
                ? 'text-white/50 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white'
                : 'text-muted-foreground/40 opacity-0 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100 group-hover:text-primary',
            )}
          />
        </span>

        <span className="relative mt-auto pt-4">
          <span className={cn('block text-sm font-semibold leading-snug tracking-tight', featured ? 'text-white' : 'text-foreground')}>
            {t(category.name)}
          </span>
          <span className={cn('mt-1 block line-clamp-2 text-xs leading-snug', featured ? 'text-white/60' : 'text-muted-foreground')}>
            {t(category.description || 'View reports in this category')}
          </span>
        </span>
      </Link>
    </StaggerItem>
  );
}

export function CategoriesSection() {
  const { data, isLoading } = useGetCategoriesQuery();
  const categories = (data?.data || []).filter((category) => !category.parentCategory).slice(0, 6);

  return (
    <section className="container-page py-16 lg:py-24">
      <div className="premium-surface relative isolate overflow-hidden rounded-[1.75rem] border border-border/60 bg-card/50 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
        <div aria-hidden className="gradient-mesh pointer-events-none absolute inset-0 -z-10 opacity-[0.06]" />

        <SectionHeading
          eyebrow={t('What you can report')}
          title={<>{t('Every issue has a')} <span className="text-gradient">{t('place')}</span></>}
          description={t('Choose the category that best fits your issue so the right people can find it.')}
          action={
            <Button asChild variant="outline" size="sm" className="group h-10 rounded-full">
              <Link to="/reports">
                {t('See all categories')}
                <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 motion-reduce:transition-none" />
              </Link>
            </Button>
          }
        />

        {isLoading ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[9.5rem] rounded-2xl" />)}
          </div>
        ) : categories.length ? (
          <Stagger className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" stagger={0.06}>
            {categories.map((category, index) => (
              <CategoryTile key={category.id} category={category} index={index} featured={index === 0} />
            ))}
          </Stagger>
        ) : null}
      </div>
    </section>
  );
}
