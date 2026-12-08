import * as React from 'react';
import { clsx } from 'clsx';
import { t, formatLocalDate } from '@/utils/localization.js';
import { twMerge } from 'tailwind-merge';
import {
  Route,
  Droplets,
  Leaf,
  Building2,
  ShieldAlert,
  Landmark,
  Eye,
  Trash2,
  CircleHelp,
  Zap,
  HeartPulse,
  GraduationCap,
  Store,
  Waves,
  PawPrint,
  Wind,
  Trees,
  Church,
  Accessibility,
  CloudRain,
  Wifi,
  Lightbulb,
  Bug,
  Cross,
  Receipt,
  Utensils,
  Volume2,
  Factory,
  CloudLightning,
} from 'lucide-react';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const categoryIcons = {
  route: Route,
  droplets: Droplets,
  leaf: Leaf,
  building: Building2,
  'shield-alert': ShieldAlert,
  landmark: Landmark,
  eye: Eye,
  trash: Trash2,
  'circle-help': CircleHelp,
  zap: Zap,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  store: Store,
  waves: Waves,
  'paw-print': PawPrint,
  wind: Wind,
  trees: Trees,
  church: Church,
  accessibility: Accessibility,
  'cloud-rain': CloudRain,
  wifi: Wifi,
  lightbulb: Lightbulb,
  bug: Bug,
  cross: Cross,
  receipt: Receipt,
  utensils: Utensils,
  'volume-2': Volume2,
  factory: Factory,
  'cloud-lightning': CloudLightning,
};

export function CategoryIcon({ name = 'circle-help', className }) {
  const Icon = categoryIcons[name] || CircleHelp;
  return React.createElement(Icon, { className, 'aria-hidden': true });
}

export function formatDate(value, options = {}) {
  return formatLocalDate(value, options);
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function timeAgo(value) {
  if (!value) return '—';
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
}

export function truncate(text, length = 140) {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length).trimEnd()}…` : text;
}

/** Build a URL-safe slug from a title/name (keeps letters from any script). */
export function slugify(value = '') {
  return value
    .normalize('NFKD')
    .toLowerCase()
    .trim()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function errorMessage(error) {
  const message =
    error?.data?.message ||
    error?.data?.details?.[0]?.message ||
    error?.error ||
    'Something went wrong. Please try again.';
  return t(message);
}

export function buildFormData(values) {
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    if (key === 'images') {
      (value || []).forEach((file) => formData.append('images', file));
      return;
    }
    if (typeof value === 'object' && !(value instanceof File) && !(value instanceof Date)) {
      formData.append(key, JSON.stringify(value));
      return;
    }
    formData.append(key, value instanceof Date ? value.toISOString() : value);
  });
  return formData;
}

export function statusTone(status) {
  return {
    submitted: 'secondary',
    under_review: 'warning',
    verified: 'info',
    forwarded: 'info',
    in_progress: 'warning',
    resolved: 'success',
    rejected: 'destructive',
  }[status] || 'secondary';
}

export function statusLabel(status) {
  return t({
    submitted: 'Submitted',
    under_review: 'Under review',
    verified: 'Verified',
    forwarded: 'Forwarded',
    in_progress: 'In progress',
    resolved: 'Resolved',
    rejected: 'Rejected',
  }[status] || status);
}
