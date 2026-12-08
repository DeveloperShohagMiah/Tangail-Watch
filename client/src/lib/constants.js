export const STATUSES = [
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under review' },
  { value: 'verified', label: 'Verified' },
  { value: 'forwarded', label: 'Forwarded' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'rejected', label: 'Rejected' },
];

export const PUBLIC_STATUS_OPTIONS = STATUSES.filter((status) =>
  ['under_review', 'verified', 'forwarded', 'in_progress', 'resolved'].includes(status.value),
);

export const PRIORITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export const UPZILAS = [
  'Tangail Sadar',
  'Basail',
  'Bhuapur',
  'Delduar',
  'Dhanbari',
  'Ghatail',
  'Gopalpur',
  'Kalihati',
  'Madhupur',
  'Mirzapur',
  'Nagarpur',
  'Sakhipur',
];

export const CATEGORY_ICON_OPTIONS = [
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

export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const TANGAIL_CENTER = [24.2513, 89.9138];
