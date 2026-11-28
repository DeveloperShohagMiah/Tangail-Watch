import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import { config } from './config/env.js';
import User from './models/User.js';
import Category from './models/Category.js';
import Report from './models/Report.js';
import Notification from './models/Notification.js';

const categoryData = [
  { name: 'Road & Transport', slug: 'road-transport', icon: 'route', description: 'Roads, traffic, bridges and public transport.' },
  { name: 'Drainage & Water', slug: 'drainage-water', icon: 'droplets', description: 'Drainage, flooding, water supply and waterlogging.' },
  { name: 'Environment', slug: 'environment', icon: 'leaf', description: 'Pollution, green spaces and environmental concerns.' },
  { name: 'Public Infrastructure', slug: 'public-infrastructure', icon: 'building', description: 'Public buildings, footpaths, street lighting and utilities.' },
  { name: 'Public Safety', slug: 'public-safety', icon: 'shield-alert', description: 'Hazards and unsafe conditions in public places.' },
  { name: 'Public Property', slug: 'public-property', icon: 'landmark', description: 'Damage to or misuse of public property.' },
  { name: 'Suspected Violations', slug: 'suspected-violations', icon: 'eye', description: 'Unverified allegations that require careful, private review.' },
  { name: 'Sanitation', slug: 'sanitation', icon: 'trash', description: 'Waste collection, cleanliness and sanitation facilities.' },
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
};

const sampleReports = [
  {
    title: '[SAMPLE] Large pothole near the central bus stand',
    description:
      'This is a fictional sample report used to demonstrate Tangail Watch. It does not describe a real incident. A deep pothole makes the road difficult to cross during rain and may be hazardous for riders.',
    categorySlug: 'road-transport',
    subcategorySlug: 'potholes',
    upazila: 'Tangail Sadar',
    unionOrWard: 'Ward 4',
    locality: 'Near Central Bus Stand',
    coordinates: [89.9135, 24.2541],
    status: 'in_progress',
    priority: 'high',
  },
  {
    title: '[SAMPLE] Blocked drainage channel after heavy rain',
    description:
      'This is a fictional sample report used to demonstrate Tangail Watch. Imaginary blocked drainage causes water to collect on a residential street after rainfall.',
    categorySlug: 'drainage-water',
    subcategorySlug: 'blocked-drains',
    upazila: 'Tangail Sadar',
    unionOrWard: 'Ward 7',
    locality: 'College Road area',
    coordinates: [89.9212, 24.2598],
    status: 'verified',
    priority: 'medium',
  },
  {
    title: '[SAMPLE] Street lights not working on a public footpath',
    description:
      'This is a fictional sample report used to demonstrate Tangail Watch. Several street lights are depicted as non-functional, reducing visibility for pedestrians at night.',
    categorySlug: 'public-infrastructure',
    upazila: 'Tangail Sadar',
    unionOrWard: 'Ward 2',
    locality: 'Station Road',
    coordinates: [89.9068, 24.2447],
    status: 'resolved',
    priority: 'medium',
  },
  {
    title: '[SAMPLE] Waste collection point needs cleaning',
    description:
      'This is a fictional sample report used to demonstrate Tangail Watch. A sample waste collection point is shown as overflowing to illustrate the sanitation category.',
    categorySlug: 'sanitation',
    subcategorySlug: 'waste-collection',
    upazila: 'Tangail Sadar',
    unionOrWard: 'Ward 9',
    locality: 'Market area',
    coordinates: [89.9187, 24.2493],
    status: 'forwarded',
    priority: 'low',
  },
];

/** Seed categories, demo users and clearly-labelled sample reports. */
export async function seedDatabase({ reset = true } = {}) {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Report.deleteMany({}),
      Notification.deleteMany({}),
    ]);
  }

  const adminEmail = (config.admin.email || 'admin@tangailwatch.local').toLowerCase();
  const adminPassword = config.admin.password || (config.isProduction ? null : 'Admin@12345');
  if (!adminPassword) throw new Error('ADMIN_PASSWORD must be set when seeding in production.');
  if (!config.admin.email && !config.isProduction) {
    console.warn('[seed] ADMIN_EMAIL/ADMIN_PASSWORD not set — using local development credentials only.');
  }

  const adminHash = await bcrypt.hash(adminPassword, 12);
  const citizenHash = await bcrypt.hash('Citizen@12345', 12);

  const admin = await User.findOneAndUpdate(
    { email: adminEmail },
    {
      $set: {
        name: 'Tangail Watch Admin',
        password: adminHash,
        role: 'admin',
        isVerified: true,
        isSuspended: false,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const demoCitizen = await User.findOneAndUpdate(
    { email: 'citizen@tangailwatch.local' },
    {
      $set: {
        name: 'Demo Citizen',
        password: citizenHash,
        role: 'citizen',
        locality: 'Tangail Sadar',
        upazila: 'Tangail Sadar',
        isVerified: true,
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const categoryDocs = await Category.insertMany(
    categoryData.map((category, index) => ({ ...category, isActive: true, sortOrder: index })),
  );
  const bySlug = Object.fromEntries(categoryDocs.map((category) => [category.slug, category]));

  const subDocs = [];
  for (const [parentSlug, children] of Object.entries(subcategoryData)) {
    for (const child of children) {
      subDocs.push({ ...child, parentCategory: bySlug[parentSlug]._id, isActive: true });
    }
  }
  await Category.insertMany(subDocs);
  const allCategories = await Category.find({}).lean();
  const subBySlug = Object.fromEntries(allCategories.map((category) => [category.slug, category]));

  let reportCount = 0;
  for (const sample of sampleReports) {
    const report = new Report({
      title: sample.title,
      description: sample.description,
      category: bySlug[sample.categorySlug]._id,
      subcategory: sample.subcategorySlug ? subBySlug[sample.subcategorySlug]._id : null,
      district: 'Tangail',
      upazila: sample.upazila,
      unionOrWard: sample.unionOrWard,
      locality: sample.locality,
      location: { type: 'Point', coordinates: sample.coordinates },
      dateObserved: new Date(),
      priority: sample.priority,
      status: sample.status,
      isApproved: true,
      approvedBy: admin._id,
      approvedAt: new Date(),
      visibility: 'public',
      isSample: true,
      verification: {
        isVerified: ['verified', 'forwarded', 'in_progress', 'resolved'].includes(sample.status),
        verifiedBy: admin._id,
        verifiedAt: new Date(),
        note: 'Sample data for demonstration only.',
      },
      resolution:
        sample.status === 'resolved'
          ? { note: 'Sample resolution note — fictional demonstration data.', resolvedBy: admin._id, resolvedAt: new Date() }
          : { note: '', resolvedBy: null, resolvedAt: null },
      submittedBy: demoCitizen._id,
    });
    report.statusHistory.push({
      from: 'submitted',
      to: sample.status,
      changedBy: admin._id,
      message: 'Sample data — approved for demonstration purposes. Not a real incident.',
      changedAt: new Date(),
    });
    await report.save();
    reportCount += 1;
  }

  console.info(`[seed] ${categoryDocs.length} categories, ${subDocs.length} subcategories, ${reportCount} clearly-labelled sample reports.`);
  console.info('[seed] Sample reports are fictional and labelled [SAMPLE].');
  return { admin, demoCitizen, reportCount };
}

async function main() {
  await connectDB();
  try {
    await seedDatabase();
    console.info(`[seed] Ready. Admin login: ${config.admin.email || 'admin@tangailwatch.local'}`);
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
