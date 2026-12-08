const API = 'http://localhost:5000/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const CITIZEN_EMAIL = process.env.CITIZEN_EMAIL;
const CITIZEN_PASSWORD = process.env.CITIZEN_PASSWORD;

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || !CITIZEN_EMAIL || !CITIZEN_PASSWORD) {
  console.error('Set ADMIN_EMAIL, ADMIN_PASSWORD, CITIZEN_EMAIL and CITIZEN_PASSWORD to real accounts before running api-check.');
  process.exit(1);
}

let results = [];

function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition) });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
}

async function request(path, { method = 'GET', body, cookie, json = true } = {}) {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body && json) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${API}${path}`, { method, headers, body: body ? (json ? JSON.stringify(body) : body) : undefined });
  const setCookie = response.headers.get('set-cookie');
  const text = await response.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: response.status, data, cookie: setCookie ? setCookie.split(';')[0] : null };
}

async function login(email, password) {
  const response = await request('/auth/login', { method: 'POST', body: { email, password } });
  if (response.status !== 200) throw new Error(`login failed: ${JSON.stringify(response.data)}`);
  return response.cookie;
}

try {
  // Authentication
  const badLogin = await request('/auth/login', { method: 'POST', body: { email: ADMIN_EMAIL, password: 'wrong-password' } });
  check('invalid login rejected', badLogin.status === 401, `status ${badLogin.status}`);

  const citizen = await login(CITIZEN_EMAIL, CITIZEN_PASSWORD);
  const admin = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
  check('citizen login', Boolean(citizen));
  check('admin login', Boolean(admin));

  const duplicate = await request('/auth/register', { method: 'POST', body: { name: 'Dup', email: CITIZEN_EMAIL, password: 'Test@12345', confirmPassword: 'Test@12345' } });
  check('duplicate email rejected', duplicate.status === 409, `status ${duplicate.status}`);

  const forbidden = await request('/admin/users', { cookie: citizen });
  check('citizen cannot access admin API', forbidden.status === 403, `status ${forbidden.status}`);

  // Submission validation: sensitive + public visibility
  const sensitiveInvalid = await request('/reports', {
    method: 'POST', cookie: citizen,
    body: { title: 'Sensitive allegation validation check', description: 'This is an unverified allegation used to check sensitive report validation rules.', category: (await request('/categories')).data.data.find((c) => c.slug === 'suspected-violations').id, upazila: 'Tangail Sadar', dateObserved: new Date().toISOString(), priority: 'medium', visibility: 'public', isSensitive: true },
  });
  check('sensitive report cannot be public', sensitiveInvalid.status === 400, `status ${sensitiveInvalid.status}`);

  const category = (await request('/categories')).data.data.find((c) => c.slug === 'road-transport');
  const created = await request('/reports', {
    method: 'POST', cookie: citizen,
    body: { title: 'API test: fallen tree blocking a footpath', description: 'A fallen tree is blocking a public footpath and needs review by moderators.', category: category.id, upazila: 'Tangail Sadar', unionOrWard: 'Ward 3', locality: 'Test area', latitude: 24.25, longitude: 89.91, dateObserved: new Date().toISOString(), priority: 'high', visibility: 'public', isSensitive: false },
  });
  check('report created', created.status === 201, `status ${created.status}`);
  const reportId = created.data?.data?.report?.id;
  check('new report not approved', created.data?.data?.report?.isApproved === false);
  check('new report not public in owner view', created.data?.data?.report?.visibility === 'public' && created.data?.data?.report?.isApproved === false);

  const anonymousDetail = await request(`/reports/${reportId}`);
  check('unapproved report hidden from public', anonymousDetail.status === 404, `status ${anonymousDetail.status}`);

  // Approve
  const approved = await request(`/admin/reports/${reportId}/approve`, { method: 'PATCH', cookie: admin, body: {} });
  check('admin approval works', approved.status === 200 && approved.data.data.report.isApproved === true, `status ${approved.status}`);

  const publicFeed = await request('/reports?limit=100');
  check('approved report appears in public feed', publicFeed.data.data.some((report) => report.id === reportId));

  const notes = approved.data.data.report.statusHistory || [];
  check('status history recorded', notes.length > 0 && notes[notes.length - 1].to === 'under_review');

  const notifications = await request('/notifications', { cookie: citizen });
  check('reporter notified on approval', notifications.data.data.notifications.some((item) => item.relatedReport === reportId), `count ${notifications.data.data.notifications.length}`);

  // Sensitive restricted report
  const sensitive = await request('/reports', {
    method: 'POST', cookie: citizen,
    body: { title: 'API test: restricted sensitive concern', description: 'A sensitive community concern submitted for private moderator review only in this test.', category: (await request('/categories')).data.data.find((c) => c.slug === 'suspected-violations').id, upazila: 'Tangail Sadar', latitude: 24.251, longitude: 89.912, dateObserved: new Date().toISOString(), visibility: 'restricted', isSensitive: true },
  });
  check('sensitive restricted report created', sensitive.status === 201, `status ${sensitive.status}`);
  const sensitiveId = sensitive.data?.data?.report?.id;
  const sensitivePublic = await request(`/reports/${sensitiveId}`);
  check('restricted report hidden publicly', sensitivePublic.status === 404, `status ${sensitivePublic.status}`);

  const abuse = await request(`/reports/${reportId}/abuse`, { method: 'POST', cookie: citizen, body: { reason: 'This test report should be reviewed by moderators.' } });
  check('abuse report accepted', abuse.status === 201 || abuse.status === 200, `status ${abuse.status}`);

  const me = await request('/auth/me', { cookie: admin });
  check('me returns safe user', me.data.data.user.role === 'admin' && me.data.data.user.password === undefined);

  const logout = await request('/auth/logout', { method: 'POST', cookie: admin });
  check('logout works', logout.status === 200);
} catch (error) {
  check('api script completed', false, error.message);
}

const failed = results.filter((result) => !result.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
if (failed.length) process.exitCode = 1;
