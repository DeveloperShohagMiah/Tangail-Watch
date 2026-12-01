import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, ArrowUpRight, Camera } from 'lucide-react';
import { Card } from '@/components/ui/card.jsx';
import { Badge } from '@/components/ui/badge.jsx';
import { StatusBadge } from '@/components/common/StatusBadge.jsx';
import { CategoryIcon, cn, formatDate, truncate } from '@/lib/utils.js';

import { t } from '@/utils/localization.js';

function ReportPhoto({ report, className }) {
  const photo = report.images?.[0]?.url;
  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      {photo ? (
        <img src={photo} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
      ) : (
        <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/10 via-secondary to-primary/5">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-card/70 shadow-sm ring-1 ring-primary/10 backdrop-blur transition-transform duration-500 group-hover:scale-110">
            <CategoryIcon name={report.category?.icon} className="h-7 w-7 text-primary/50" />
          </div>
        </div>
      )}
    </div>
  );
}

export function ReportCard({ report, to = (id) => `/reports/${id}`, compact = false }) {
  if (!report) return null;
  const photoCount = report.images?.length || 0;

  if (compact) {
    return (
      <Card className="group relative flex items-center gap-4 overflow-hidden rounded-[1.25rem] border-border/60 p-3.5 shadow-sm transition-all duration-500 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-[0_16px_36px_-24px_rgba(6,78,59,0.6)]">
        <span className="absolute inset-y-3 left-0 w-[3px] rounded-r-full bg-gradient-to-b from-primary/80 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <Link to={to(report.id)} className="shrink-0">
          <ReportPhoto report={report} className="h-20 w-24 rounded-md ring-1 ring-border/60" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={to(report.id)} className="line-clamp-1 text-sm font-bold transition-colors group-hover:text-primary">{report.title}</Link>
            <StatusBadge status={report.status} className="shrink-0 text-[10px]" />
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{truncate(report.description, 100)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5"><MapPin className="h-3 w-3 text-primary/70" />{report.upazila || t("Tangail")}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5"><CalendarDays className="h-3 w-3 text-primary/70" />{formatDate(report.createdAt)}</span>
            {photoCount > 0 && <span className="inline-flex items-center gap-1"><Camera className="h-3 w-3" />{photoCount}</span>}
          </div>
        </div>
        <Link
          to={to(report.id)}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground"
          aria-label={`View ${report.title}`}
        >
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </Card>
    );
  }

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] border-border/60 shadow-sm transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_28px_60px_-30px_rgba(6,78,59,0.6)]">
      <div className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px bg-gradient-to-r from-transparent via-primary/45 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

      <Link to={to(report.id)} className="relative block h-48 shrink-0 overflow-hidden">
        <ReportPhoto report={report} className="h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/50 via-deep/5 to-transparent" />
        <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="glass border-white/50 bg-white/90 text-foreground shadow-sm">
            <CategoryIcon name={report.category?.icon} className="mr-1 h-3 w-3" />
            {t(report.category?.name || 'Category')}
          </Badge>
          {report.isSample && <Badge className="border-0 bg-amber-100 text-amber-900">{t("Sample")}</Badge>}
        </div>
        {photoCount > 1 && (
          <span className="absolute bottom-4 right-4 inline-flex items-center gap-1 rounded-full border border-white/20 bg-deep/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <Camera className="h-3 w-3" /> {photoCount}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <Link to={to(report.id)} className="line-clamp-2 text-[17px] font-bold leading-snug tracking-tight transition-colors group-hover:text-primary">
            {report.title}
          </Link>
          <StatusBadge status={report.status} className="shrink-0 rounded-full text-[10px]" />
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{truncate(report.description, 180)}</p>

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            <MapPin className="h-3 w-3 text-primary/70" />{report.upazila || t("Tangail")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
            <CalendarDays className="h-3 w-3 text-primary/70" />{formatDate(report.createdAt)}
          </span>
          {report.verification?.isVerified && <Badge variant="success" className="px-1.5 py-0 text-[10px]">{t("Verified")}</Badge>}
          {report.location?.approximate && <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">{t("Masked")}</Badge>}
        </div>
      </div>

      <Link
        to={to(report.id)}
        className="flex items-center justify-between border-t border-border/60 px-5 py-3.5 transition-colors duration-300 hover:bg-primary/[0.03]"
      >
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">{t("View details")}</span>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </Link>
    </Card>
  );
}
