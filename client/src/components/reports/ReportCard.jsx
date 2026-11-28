import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, ArrowUpRight, Camera, Sparkles } from 'lucide-react';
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
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-card/70 shadow-sm backdrop-blur">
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
      <Card className="group flex items-center gap-4 rounded-2xl p-3 transition-all duration-500 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg">
        <Link to={to(report.id)} className="shrink-0">
          <ReportPhoto report={report} className="h-20 w-24 rounded-xl" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link to={to(report.id)} className="line-clamp-1 text-sm font-bold transition-colors group-hover:text-primary">{report.title}</Link>
            <StatusBadge status={report.status} className="shrink-0" />
          </div>
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{truncate(report.description, 100)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{report.upazila || t("Tangail")}</span>
            <span className="inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" />{formatDate(report.createdAt)}</span>
            {photoCount > 0 && <span className="inline-flex items-center gap-1"><Camera className="h-3 w-3" />{photoCount}</span>}
          </div>
        </div>
        <Link to={to(report.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/8 text-primary transition-all group-hover:bg-primary group-hover:text-primary-foreground" aria-label={`View ${report.title}`}>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </Card>
    );
  }

  return (
    <Card className="group relative flex h-full flex-col overflow-hidden border-border/70 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-[0_24px_50px_-28px_rgba(6,78,59,0.5)]">
      <Link to={to(report.id)} className="relative block h-44 shrink-0 overflow-hidden">
        <ReportPhoto report={report} className="h-full w-full" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-deep/25 to-transparent" />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="glass border-white/50 bg-white/85 text-foreground shadow-sm">
            <CategoryIcon name={report.category?.icon} className="mr-1 h-3 w-3" />
            {report.category?.name || t("Category")}
          </Badge>
          {report.isSample && <Badge className="border-0 bg-amber-100 text-amber-900">{t("Sample")}</Badge>}
        </div>
        {photoCount > 1 && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-deep/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            <Camera className="h-3 w-3" /> {photoCount}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={to(report.id)} className="line-clamp-2 text-base font-bold leading-snug transition-colors group-hover:text-primary">
            {report.title}
          </Link>
          <StatusBadge status={report.status} className="shrink-0" />
        </div>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{truncate(report.description, 180)}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary/70" />{report.upazila || t("Tangail")}</span>
          <span className="inline-flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5 text-primary/70" />{formatDate(report.createdAt)}</span>
          {report.verification?.isVerified && <Badge variant="success" className="px-1.5 py-0 text-[10px]">{t("Verified")}</Badge>}
          {report.location?.approximate && <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">{t("Masked")}</Badge>}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border/70 px-5 py-3.5">
        <Link to={to(report.id)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">{t("View details")}<ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
        <Sparkles className="h-3.5 w-3.5 text-primary/30 transition-colors group-hover:text-primary/70" />
      </div>
    </Card>
  );
}
