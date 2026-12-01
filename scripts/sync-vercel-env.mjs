#!/usr/bin/env node
/**
 * Copies this app's secrets from Doppler to Vercel, so Doppler stays the
 * single source of truth.
 *
 *   Doppler prd -> Vercel Production
 *   Doppler stg -> Vercel Preview (staging and pull-request deploys)
 *
 * Usage (from the repo root, with the Vercel project linked):
 *   node scripts/sync-vercel-env.mjs              # everything except email
 *   node scripts/sync-vercel-env.mjs --with-mail  # also the MAIL_* SMTP settings
 *
 * Email is opt-in so credentials are only pushed once they have been tested;
 * a wrong password would otherwise turn every enquiry into a failed send.
 *
 * Values are piped straight from `doppler secrets get` into `vercel env add`
 * and never printed. Only the keys listed below are synced; anything Vercel
 * manages itself (BLOB_READ_WRITE_TOKEN) is left alone.
 */
import { spawnSync } from 'node:child_process';

const PROJECT = 'watchdog-media-website';

const SHARED = [
  'DATABASE_URI',
  'PAYLOAD_SECRET',
  'PAYLOAD_ADMIN_PASSWORD_SMAHLANGU',
  'PAYLOAD_ADMIN_PASSWORD_KHUMALO',
  'PAYLOAD_ADMIN_PASSWORD_PLEBONA',
];
const MAIL = ['MAIL_HOST', 'MAIL_PORT', 'MAIL_SECURE', 'MAIL_USER', 'MAIL_PASSWORD', 'MAIL_FROM_NAME', 'MAIL_FROM_EMAIL', 'MAIL_TO'];
const PRODUCTION_ONLY = ['NEXT_PUBLIC_UMAMI_WEBSITE_ID', 'NEXT_PUBLIC_UMAMI_SRC'];

const TARGETS = [
  { config: 'prd', vercelEnv: 'production', keys: [...SHARED, ...MAIL, ...PRODUCTION_ONLY] },
  { config: 'stg', vercelEnv: 'preview', keys: [...SHARED, ...MAIL] },
];

const run = (cmd, args, input) =>
  spawnSync(cmd, args, { input, encoding: 'utf8', shell: process.platform === 'win32' });

const withMail = process.argv.includes('--with-mail');

// Mail is all-or-nothing: syncing half a mail config would make the app try
// (and fail) to send. It is only synced once the whole set exists in Doppler.
const REQUIRED_MAIL = ['MAIL_HOST', 'MAIL_USER', 'MAIL_PASSWORD', 'MAIL_FROM_EMAIL'];

for (const { config, vercelEnv, keys } of TARGETS) {
  const names = JSON.parse(
    run('doppler', ['secrets', '--project', PROJECT, '--config', config, '--only-names', '--json']).stdout || '{}',
  );
  const present = new Set(Object.keys(names));
  const mailReady = withMail && REQUIRED_MAIL.every((k) => present.has(k));

  for (const key of keys) {
    if (!present.has(key)) continue;
    if (MAIL.includes(key) && !mailReady) continue;
    const value = run('doppler', ['secrets', 'get', key, '--plain', '--project', PROJECT, '--config', config]).stdout;
    if (!value) continue;
    const res = run('vercel', ['env', 'add', key, vercelEnv, '--force'], value);
    console.log(`${res.status === 0 ? 'synced ' : 'FAILED '} ${config} -> ${vercelEnv}: ${key}`);
    if (res.status !== 0) process.exitCode = 1;
  }
  if (!mailReady) {
    console.log(
      withMail
        ? `skipped mail for ${vercelEnv}: Doppler ${config} has no complete MAIL_* set`
        : `skipped mail for ${vercelEnv} (pass --with-mail to include it)`,
    );
  }
}
