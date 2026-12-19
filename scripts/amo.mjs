// Publishes the Firefox version on addons.mozilla.org (AMO) as a listed (public) add-on.
//
//   node scripts/amo.mjs                submit the version in manifest.json if AMO does not
//                                       have it yet, wait for approval, download the signed .xpi
//   node scripts/amo.mjs --no-submit    never submit, only look up and download
//   node scripts/amo.mjs --wait <min>   how long to wait for approval (default 15)
//   node scripts/amo.mjs --out <dir>    where to save the .xpi (default web-ext-artifacts)
//
// Needs WEB_EXT_API_KEY and WEB_EXT_API_SECRET in the environment. If approval takes longer
// than the wait, it ends normally without a file: the version stays in AMO's review queue.
import { spawnSync } from 'node:child_process';
import { createHmac, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('..', import.meta.url));
const { values: options } = parseArgs({
  options: {
    'no-submit': { type: 'boolean', default: false },
    wait: { type: 'string', default: '15' },
    out: { type: 'string', default: join(root, 'web-ext-artifacts') },
  },
});
const waitMinutes = Number(options.wait);
if (!(waitMinutes >= 0)) fail('--wait needs a number of minutes.');

const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));
const { version } = manifest;
const { id } = manifest.browser_specific_settings.gecko;
const versionUrl = `https://addons.mozilla.org/api/v5/addons/addon/${encodeURIComponent(id)}/versions/v${version}/`;

// Pasted secrets often end with a space or newline, which breaks the signature.
const key = (process.env.WEB_EXT_API_KEY ?? '').trim();
const secret = (process.env.WEB_EXT_API_SECRET ?? '').trim();
if (!key || !secret) fail('WEB_EXT_API_KEY and WEB_EXT_API_SECRET are not set.');

function fail(message) {
  console.error(message);
  process.exit(1);
}

function authHeader() {
  const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const body = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode({ iss: key, jti: randomUUID(), iat: now, exp: now + 60 })}`;
  return `JWT ${body}.${createHmac('sha256', secret).update(body).digest('base64url')}`;
}

async function request(url) {
  return fetch(url, { headers: { Authorization: authHeader() } });
}

/** The version's details on AMO, or null when AMO does not have this version. */
async function findVersion() {
  const response = await request(versionUrl);
  if (response.status === 404) return null;
  if (!response.ok) fail(`AMO answered ${response.status}: ${await response.text()}`);
  return response.json();
}

let details = await findVersion();

if (!details) {
  if (options['no-submit']) {
    console.log(`Version ${version} is not on AMO.`);
    process.exit(0);
  }
  console.log(`Submitting version ${version} to AMO...`);
  // The channel, the timeout and the ignored files come from web-ext-config.mjs.
  const { status } = spawnSync(process.execPath, [join(root, 'node_modules/web-ext/bin/web-ext.js'), 'sign'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, WEB_EXT_API_KEY: key, WEB_EXT_API_SECRET: secret },
  });
  if (status !== 0) fail('The submission failed.');
  details = await findVersion();
}

if (details && details.channel !== 'listed') {
  fail(`Version ${version} is on AMO as an unlisted version. Raise the version in manifest.json.`);
}

const deadline = Date.now() + waitMinutes * 60_000;
while (details?.file.status !== 'public' && Date.now() < deadline) {
  if (details?.file.status === 'disabled') fail(`Version ${version} was rejected or disabled on AMO.`);
  console.log(`Waiting for approval (${details?.file.status ?? 'not found yet'})...`);
  await new Promise((resolve) => setTimeout(resolve, 20_000));
  details = await findVersion();
}

if (details?.file.status !== 'public') {
  console.log(`Version ${version} is not approved yet; no file was downloaded.`);
  process.exit(0);
}

const download = await request(details.file.url);
if (!download.ok) fail(`Downloading the signed file failed: ${download.status}`);
mkdirSync(options.out, { recursive: true });
const target = join(options.out, `video-resume-firefox-${version}.xpi`);
writeFileSync(target, Buffer.from(await download.arrayBuffer()));
console.log(`Saved ${target}`);
