import { common } from './common.js';
import { auth } from './auth.js';
import { home } from './home.js';
import { reports } from './reports.js';
import { dashboard } from './dashboard.js';
import { admin } from './admin.js';
import { about } from './about.js';
import { forms } from './forms.js';
import { misc } from './misc.js';
import { extra } from './extra.js';
import { upazilas } from './upazilas.js';

/**
 * Flat, keyed-by-source-string dictionary. Later modules override earlier
 * ones, so the most specific translation wins. Missing keys fall back to the
 * original English source in `t()`.
 */
export const dictionaries = {
  ...common,
  ...misc,
  ...auth,
  ...home,
  ...reports,
  ...dashboard,
  ...admin,
  ...about,
  ...forms,
  ...extra,
  ...upazilas,
};

export const translationKeyCount = Object.keys(dictionaries).length;
