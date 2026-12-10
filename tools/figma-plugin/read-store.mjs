// Where a read design is written, and the endpoint that writes it.
//
// A design read from a Figma file is often internal. This repository is public, so the
// one thing this module must never do is put such a dump somewhere `git add .` can find
// it. The output directory therefore defaults to the system temp directory, and every
// write first checks that the directory is not inside this repository's working tree
// (resolving symlinks, so a link into the repo does not get around it) and not inside
// any other git working tree either.
//
// Separate from `server.mjs` because that file starts listening when imported.

import { existsSync } from 'node:fs';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));

/** The largest body `/read` accepts. A real frame is well under a megabyte. */
export const MAX_BYTES = 5 * 1024 * 1024;

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
// A plugin UI runs on a null origin. A web page elsewhere has its own origin, and is
// the thing a localhost writer has to keep out.
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;
const FIGMA_ORIGINS = new Set(['null', 'https://www.figma.com', 'https://figma.com']);

export class OutputRefused extends Error {}

/** The directory holding `.git` (a directory, or a file in a linked worktree), or null. */
export function findRepoRoot(from = HERE) {
  for (let dir = resolve(from); ; dir = dirname(dir)) {
    if (existsSync(join(dir, '.git'))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/** `--out` beats `FIGMA_READ_DIR` beats `<tmp>/figma-read`. Always absolute. */
export function resolveOutputDir({ flag, env = process.env, tmp = tmpdir() } = {}) {
  return resolve(flag || env.FIGMA_READ_DIR || join(tmp, 'figma-read'));
}

function isInside(child, parent) {
  const rel = relative(parent, child);
  return rel === '' || (rel !== '..' && !rel.startsWith('..' + sep) && !isAbsolute(rel));
}

/** `realpath` for a path that may not exist yet: the existing part is resolved. */
async function realpathLoose(path) {
  const rest = [];
  let current = resolve(path);
  for (;;) {
    try {
      return join(await realpath(current), ...rest);
    } catch (error) {
      if (error.code !== 'ENOENT' && error.code !== 'ENOTDIR') throw error;
      const up = dirname(current);
      if (up === current) throw error;
      rest.unshift(basename(current));
      current = up;
    }
  }
}

/** Throws `OutputRefused` unless `dir` is outside every git working tree. Creates nothing. */
export async function assertOutsideRepository(dir, repoRoot = findRepoRoot()) {
  const real = await realpathLoose(dir);
  if (repoRoot && isInside(real, await realpath(repoRoot))) {
    throw new OutputRefused(
      'refusing to write inside the repository: designs read from a file may be internal',
    );
  }
  for (let up = real; ; up = dirname(up)) {
    if (existsSync(join(up, '.git'))) {
      throw new OutputRefused('refusing to write inside a git working tree');
    }
    if (dirname(up) === up) return;
  }
}

/** A node name as a file name: ASCII, no separators, never empty. */
export function safeName(name) {
  const cleaned = String(name ?? '')
    .normalize('NFKD')
    .replace(/[^A-Za-z0-9._-]+/g, '-')
    .replace(/^[-.]+|[-.]+$/g, '')
    .slice(0, 60);
  return cleaned || 'read';
}

function stamp(date) {
  return date.toISOString().replace(/[-:]/g, '').replace('.', '');
}

/** Write one dump. Refuses before creating anything when `dir` is inside a repository. */
export async function writeRead(dir, payload, { now = new Date(), repoRoot } = {}) {
  await assertOutsideRepository(dir, repoRoot);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const text = JSON.stringify(payload, null, 2) + '\n';
  const base = `${safeName(payload?.roots?.[0]?.name)}-${stamp(now)}`;
  for (let n = 0; ; n++) {
    const file = join(dir, `${base}${n === 0 ? '' : '-' + n}.json`);
    try {
      await writeFile(file, text, { flag: 'wx', mode: 0o600 });
      return { file, bytes: Buffer.byteLength(text) };
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
    }
  }
}

/** Collects the body, but keeps nothing past `limit`: the rest is drained so a 413 can be sent. */
async function readLimited(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size <= limit) chunks.push(chunk);
  }
  return size > limit ? null : Buffer.concat(chunks).toString('utf8');
}

/**
 * POST /read. `reply(status, object)` sends the answer, so this works under any server.
 *
 * Localhost only, three ways: the peer address, the Host header (a DNS-rebinding page
 * reaches us with its own), and the Origin. JSON only, which also makes a cross-origin
 * browser send a preflight first.
 */
export async function handleRead(req, reply, { dir, limit = MAX_BYTES, repoRoot, now } = {}) {
  if (!LOOPBACK.has(req.socket?.remoteAddress)) return reply(403, { error: 'localhost only' });
  if (!LOCAL_HOST.test(req.headers.host || '')) return reply(403, { error: 'unexpected host' });
  const origin = req.headers.origin;
  if (origin !== undefined && !FIGMA_ORIGINS.has(origin) && !LOCAL_ORIGIN.test(origin)) {
    return reply(403, { error: 'unexpected origin' });
  }
  if (req.method !== 'POST') return reply(405, { error: 'POST only' });
  if (!/^application\/json\b/i.test(req.headers['content-type'] || '')) {
    return reply(415, { error: 'application/json only' });
  }
  const declared = Number(req.headers['content-length']);
  if (declared > limit) {
    req.resume();
    return reply(413, { error: 'payload too large', limit });
  }

  const text = await readLimited(req, limit);
  if (text === null) return reply(413, { error: 'payload too large', limit });

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return reply(400, { error: 'not JSON' });
  }
  if (!payload || !Array.isArray(payload.roots) || payload.roots.length === 0) {
    return reply(400, { error: 'expected { roots: [...] }' });
  }

  try {
    const { file, bytes } = await writeRead(dir, payload, { repoRoot, now: now?.() });
    const by = Object.entries(payload.truncation || {})
      .filter(([, cut]) => cut)
      .map(([key]) => key);
    return reply(200, {
      ok: true,
      file,
      bytes,
      nodes: payload.nodeCount ?? null,
      truncated: Boolean(payload.truncated),
      truncatedBy: by,
    });
  } catch (error) {
    if (error instanceof OutputRefused) return reply(403, { error: error.message });
    return reply(500, { error: String(error && error.message) });
  }
}
