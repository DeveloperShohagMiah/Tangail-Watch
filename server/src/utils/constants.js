export const ROLES = ['citizen', 'moderator', 'admin'];

export const STATUSES = [
  'submitted',
  'under_review',
  'verified',
  'forwarded',
  'in_progress',
  'resolved',
  'rejected',
];

export const PUBLIC_STATUSES = STATUSES.filter((status) => status !== 'submitted');

export const VISIBILITY = ['public', 'restricted', 'private'];

export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

export const DISTRICTS = ['Tangail'];

export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const CATEGORY_ICONS = [
  'route',
  'droplets',
  'leaf',
  'building',
  'shield-alert',
  'landmark',
  'eye',
  'trash',
  'circle-help',
  'zap',
  'heart-pulse',
  'graduation-cap',
  'store',
  'waves',
  'paw-print',
  'wind',
  'trees',
  'church',
  'accessibility',
  'cloud-rain',
  'wifi',
  'lightbulb',
  'bug',
  'cross',
  'receipt',
  'utensils',
  'volume-2',
  'factory',
  'cloud-lightning',
];
