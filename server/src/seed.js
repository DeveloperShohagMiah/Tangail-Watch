import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB, disconnectDB } from './config/db.js';
import Category from './models/Category.js';

/** Real reference taxonomy for Tangail Watch. No users or reports are created. */
const categoryData = [
  { name: 'Road & Transport', slug: 'road-transport', icon: 'route', description: 'Roads, traffic, bridges and public transport.' },
  { name: 'Drainage & Water', slug: 'drainage-water', icon: 'droplets', description: 'Drainage, flooding, water supply and waterlogging.' },
  { name: 'Environment', slug: 'environment', icon: 'leaf', description: 'Pollution, green spaces and environmental concerns.' },
  { name: 'Public Infrastructure', slug: 'public-infrastructure', icon: 'building', description: 'Public buildings, footpaths, street lighting and utilities.' },
  { name: 'Public Safety', slug: 'public-safety', icon: 'shield-alert', description: 'Hazards and unsafe conditions in public places.' },
  { name: 'Public Property', slug: 'public-property', icon: 'landmark', description: 'Damage to or misuse of public property.' },
  { name: 'Suspected Violations', slug: 'suspected-violations', icon: 'eye', description: 'Unverified allegations that require careful, private review.' },
  { name: 'Sanitation', slug: 'sanitation', icon: 'trash', description: 'Waste collection, cleanliness and sanitation facilities.' },
  { name: 'Electricity & Power', slug: 'electricity-power', icon: 'zap', description: 'Load shedding, faulty wiring, poles and power supply issues.' },
  { name: 'Health & Hygiene', slug: 'health-hygiene', icon: 'heart-pulse', description: 'Public health risks, clinics, pharmacies and hygiene concerns.' },
  { name: 'Education Facilities', slug: 'education', icon: 'graduation-cap', description: 'Schools, colleges and educational infrastructure.' },
  { name: 'Markets & Consumer', slug: 'markets-consumer', icon: 'store', description: 'Markets, pricing, weights and consumer safety.' },
  { name: 'Water Bodies & Rivers', slug: 'water-bodies', icon: 'waves', description: 'Rivers, ponds, erosion and encroachment of water bodies.' },
  { name: 'Animals & Strays', slug: 'animals', icon: 'paw-print', description: 'Stray animals and animal-related public nuisances.' },
  { name: 'Noise & Air Pollution', slug: 'noise-air', icon: 'wind', description: 'Excessive noise, smoke, dust and air pollution.' },
  { name: 'Parks & Public Spaces', slug: 'parks-recreation', icon: 'trees', description: 'Parks, playgrounds and encroachment of public spaces.' },
  { name: 'Cemeteries & Religious Sites', slug: 'cemeteries-religious', icon: 'church', description: 'Graveyards, mosques, temples and religious facilities.' },
  { name: 'Accessibility', slug: 'accessibility', icon: 'accessibility', description: 'Missing ramps, blocked paths and disabled access.' },
  { name: 'Weather & Disaster', slug: 'weather-disaster', icon: 'cloud-rain', description: 'Storm damage, flooding, embankments and disaster risks.' },
  { name: 'Telecom & Internet', slug: 'telecom', icon: 'wifi', description: 'Telecom cables, towers and internet outages.' },
  { name: 'Other', slug: 'other', icon: 'circle-help', description: 'Community issues that do not fit another category.' },
];

const subcategoryData = {
  'road-transport': [
    { name: 'Potholes', slug: 'potholes', icon: 'route' },
    { name: 'Traffic signals', slug: 'traffic-signals', icon: 'route' },
  ],
  'drainage-water': [
    { name: 'Blocked drains', slug: 'blocked-drains', icon: 'droplets' },
    { name: 'Water supply', slug: 'water-supply', icon: 'droplets' },
  ],
  sanitation: [
    { name: 'Waste collection', slug: 'waste-collection', icon: 'trash' },
    { name: 'Public toilets', slug: 'public-toilets', icon: 'trash' },
  ],
  'electricity-power': [
    { name: 'Load shedding', slug: 'load-shedding', icon: 'zap' },
    { name: 'Faulty wiring/poles', slug: 'faulty-wiring', icon: 'zap' },
    { name: 'Streetlights out', slug: 'streetlights-out', icon: 'lightbulb' },
  ],
  'health-hygiene': [
    { name: 'Mosquito breeding', slug: 'mosquito-breeding', icon: 'bug' },
    { name: 'Clinic services', slug: 'clinic-services', icon: 'cross' },
  ],
  education: [
    { name: 'School infrastructure', slug: 'school-infrastructure', icon: 'graduation-cap' },
    { name: 'Teacher absence', slug: 'teacher-absence', icon: 'graduation-cap' },
  ],
  'markets-consumer': [
    { name: 'Overcharging', slug: 'overcharging', icon: 'receipt' },
    { name: 'Food safety', slug: 'food-safety', icon: 'utensils' },
    { name: 'Weight fraud', slug: 'weight-fraud', icon: 'receipt' },
  ],
  'water-bodies': [
    { name: 'Riverbank erosion', slug: 'riverbank-erosion', icon: 'waves' },
    { name: 'Pond encroachment', slug: 'pond-encroachment', icon: 'waves' },
  ],
  animals: [
    { name: 'Stray animals', slug: 'stray-animals', icon: 'paw-print' },
    { name: 'Cattle on roads', slug: 'cattle-on-roads', icon: 'paw-print' },
  ],
  'noise-air': [
    { name: 'Loudspeakers', slug: 'loudspeakers', icon: 'volume-2' },
    { name: 'Brick kiln smoke', slug: 'brick-kiln-smoke', icon: 'factory' },
    { name: 'Dust & smoke', slug: 'dust-smoke', icon: 'wind' },
  ],
  'parks-recreation': [
    { name: 'Playgrounds', slug: 'playgrounds', icon: 'trees' },
    { name: 'Land encroachment', slug: 'land-encroachment', icon: 'trees' },
  ],
  'cemeteries-religious': [
    { name: 'Graveyard maintenance', slug: 'graveyard-maintenance', icon: 'church' },
    { name: 'Religious facility issues', slug: 'religious-facility-issues', icon: 'church' },
  ],
  accessibility: [
    { name: 'Missing ramps', slug: 'missing-ramps', icon: 'accessibility' },
    { name: 'Blocked pathways', slug: 'blocked-pathways', icon: 'accessibility' },
  ],
  'weather-disaster': [
    { name: 'Embankment breach', slug: 'embankment-breach', icon: 'waves' },
    { name: 'Storm damage', slug: 'storm-damage', icon: 'cloud-lightning' },
  ],
  telecom: [
    { name: 'Damaged cables', slug: 'damaged-cables', icon: 'wifi' },
    { name: 'Network outage', slug: 'network-outage', icon: 'wifi' },
  ],
};

/**
 * Idempotently upsert the real reference categories and subcategories.
 * Existing records are updated; no data is deleted and no demo content is created.
 */
export async function seedReferenceData() {
  let categoryCount = 0;
  let subcategoryCount = 0;

  const parents = new Map();
  for (const [index, category] of categoryData.entries()) {
    const doc = await Category.findOneAndUpdate(
      { slug: category.slug },
      {
        $set: {
          ...category,
          parentCategory: null,
          isActive: true,
          sortOrder: index,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    parents.set(category.slug, doc._id);
    categoryCount += 1;
  }

  for (const [parentSlug, children] of Object.entries(subcategoryData)) {
    for (const child of children) {
      await Category.findOneAndUpdate(
        { slug: child.slug },
        {
          $set: {
            ...child,
            parentCategory: parents.get(parentSlug),
            isActive: true,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      subcategoryCount += 1;
    }
  }

  console.info(`[seed] ${categoryCount} categories and ${subcategoryCount} subcategories are up to date.`);
  return { categoryCount, subcategoryCount };
}

async function main() {
  await connectDB();
  try {
    await seedReferenceData();
  } finally {
    await disconnectDB();
  }
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error('[seed] Failed:', error);
    process.exitCode = 1;
  });
}
