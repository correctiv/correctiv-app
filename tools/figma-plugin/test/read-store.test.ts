// The write side of reading: where a dump may land, and how much the endpoint takes.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import {
  MAX_BYTES,
  OutputRefused,
  assertOutsideRepository,
  findRepoRoot,
  handleRead,
  resolveOutputDir,
  safeName,
  writeRead,
} from '../read-store.mjs';

const scratch = mkdtempSync(join(tmpdir(), 'read-store-test-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

const repo = findRepoRoot() as string;

function request(over: Record<string, unknown> = {}, body = '{"roots":[{"name":"Sample"}]}') {
  const headers = {
    host: 'localhost:8787',
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(body)),
    ...(over.headers as object),
  };
  const req: any = (async function* () {
    yield Buffer.from(body);
  })();
  req.method = (over.method as string) ?? 'POST';
  req.headers = headers;
  req.socket = { remoteAddress: (over.remote as string) ?? '127.0.0.1' };
  req.resume = () => {};
  return req;
}

async function post(req: unknown, opts: Record<string, unknown> = {}) {
  let answer: { status: number; body: any } | undefined;
  await handleRead(req as never, (status, body) => (answer = { status, body }), {
    dir: join(scratch, 'out'),
    ...opts,
  });
  return answer!;
}

describe('output directory', () => {
  it('defaults to a figma-read folder in the temp directory', () => {
    expect(resolveOutputDir({ env: {}, tmp: '/tmp' })).toBe('/tmp/figma-read');
  });

  it('prefers the flag over the environment', () => {
    expect(resolveOutputDir({ flag: '/a', env: { FIGMA_READ_DIR: '/b' } })).toBe('/a');
    expect(resolveOutputDir({ env: { FIGMA_READ_DIR: '/b' } })).toBe('/b');
  });
});

describe('the repository guard', () => {
  it('finds this repository', () => {
    expect(repo).toBeTruthy();
    expect(existsSync(join(repo, '.git'))).toBe(true);
  });

  it('refuses a directory inside the repository, and creates nothing', async () => {
    const inside = join(repo, 'tools', 'figma-plugin', '.never-created-read-dump');
    await expect(assertOutsideRepository(inside)).rejects.toBeInstanceOf(OutputRefused);
    await expect(writeRead(inside, { roots: [{ name: 'x' }] })).rejects.toBeInstanceOf(
      OutputRefused,
    );
    expect(existsSync(inside)).toBe(false);
  });

  it('refuses the repository root itself', async () => {
    await expect(assertOutsideRepository(repo)).rejects.toBeInstanceOf(OutputRefused);
  });

  it('sees through a symlink into the repository', async () => {
    const link = join(scratch, 'link');
    symlinkSync(join(repo, 'tools'), link);
    await expect(assertOutsideRepository(join(link, 'dump'))).rejects.toBeInstanceOf(OutputRefused);
  });

  it('refuses any other git working tree too', async () => {
    const other = join(scratch, 'other-repo');
    mkdirSync(other);
    // A git hook exports GIT_DIR, which would make `git init` write elsewhere.
    const env = Object.fromEntries(
      Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')),
    );
    execFileSync('git', ['init', '-q', other], { env });
    await expect(assertOutsideRepository(join(other, 'dump'))).rejects.toBeInstanceOf(
      OutputRefused,
    );
  });

  it('allows a plain directory outside every repository', async () => {
    await expect(assertOutsideRepository(join(scratch, 'fine'))).resolves.toBeUndefined();
  });
});

describe('file names', () => {
  it('sanitises a node name', () => {
    expect(safeName('../../etc/passwd')).toBe('etc-passwd');
    expect(safeName('Sample card / Größe')).toBe('Sample-card-Gro-e');
    expect(safeName('')).toBe('read');
    expect(safeName('///')).toBe('read');
  });

  it('writes name plus timestamp, and never overwrites', async () => {
    const dir = join(scratch, 'names');
    const now = new Date('2026-01-02T03:04:05.678Z');
    const one = await writeRead(dir, { roots: [{ name: 'Sample card' }] }, { now });
    const two = await writeRead(dir, { roots: [{ name: 'Sample card' }] }, { now });
    expect(one.file).toMatch(/Sample-card-20260102T030405678Z\.json$/);
    expect(two.file).not.toBe(one.file);
    expect(JSON.parse(readFileSync(one.file, 'utf8')).roots[0].name).toBe('Sample card');
  });
});

describe('POST /read', () => {
  it('writes a valid dump and answers with the file', async () => {
    const { status, body } = await post(request());
    expect(status).toBe(200);
    expect(body.ok).toBe(true);
    expect(existsSync(body.file)).toBe(true);
  });

  it('refuses a body over the limit, by header and by stream', async () => {
    const big = JSON.stringify({ roots: [{ name: 'x', pad: 'y'.repeat(200) }] });
    const declared = await post(request({}, big), { limit: 100 });
    expect(declared.status).toBe(413);
    const lying = await post(request({ headers: { 'content-length': '10' } }, big), { limit: 100 });
    expect(lying.status).toBe(413);
    expect(MAX_BYTES).toBeGreaterThan(0);
  });

  it('refuses a non-loopback peer, a foreign host and a foreign origin', async () => {
    expect((await post(request({ remote: '192.168.1.5' }))).status).toBe(403);
    expect((await post(request({ headers: { host: 'example.com' } }))).status).toBe(403);
    expect((await post(request({ headers: { origin: 'https://example.com' } }))).status).toBe(403);
  });

  it('accepts the null origin a plugin UI sends', async () => {
    expect((await post(request({ headers: { origin: 'null' } }))).status).toBe(200);
  });

  it('refuses a wrong method, content type, bad JSON and a payload without roots', async () => {
    expect((await post(request({ method: 'GET' }))).status).toBe(405);
    expect((await post(request({ headers: { 'content-type': 'text/plain' } }))).status).toBe(415);
    expect((await post(request({}, 'not json'))).status).toBe(400);
    expect((await post(request({}, '{"roots":[]}'))).status).toBe(400);
  });

  it('answers 403 and writes nothing when the directory is inside the repository', async () => {
    const inside = join(repo, 'tools', 'figma-plugin', '.never-created-read-dump');
    const { status, body } = await post(request(), { dir: inside });
    expect(status).toBe(403);
    expect(body.error).toMatch(/repository/);
    expect(existsSync(inside)).toBe(false);
  });
});
