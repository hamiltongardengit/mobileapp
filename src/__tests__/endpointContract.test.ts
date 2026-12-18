/**
 * Verifies every route in `apiRoutes` against the route declarations in HamiltonServer-v2.
 * Uses `HG_API_PATH` or falls back to the local HamiltonServer-v2 checkout if present.
 */
import fs from 'fs';
import path from 'path';
import { allRoutes, apiRoutes } from '@/services/api/routes';

const DEFAULT_API = 'C:\\website\\hamiltongardenweb\\HamiltonServer-v2';
const API = process.env.HG_API_PATH || (fs.existsSync(DEFAULT_API) ? DEFAULT_API : undefined);

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.routes\.ts$/.test(e.name)) out.push(p);
  }
  return out;
}

interface Declared { method: string; regex: RegExp; raw: string }

function collectDeclared(apiRoot: string): Declared[] {
  const src = path.join(apiRoot, 'src');
  const app = fs.readFileSync(path.join(src, 'app.ts'), 'utf8');

  // identifier -> module file
  const imports = new Map<string, string>();
  for (const m of app.matchAll(/import\s+(\w+)\s+from\s+'(\.\/modules\/[^']+?)(?:\.js)?'/g)) {
    imports.set(m[1]!, path.resolve(src, `${m[2]}.ts`));
  }
  // module file -> mount prefixes (supports middleware arguments before router)
  const mounts = new Map<string, string[]>();
  for (const m of app.matchAll(/app\.use\(\s*'([^']*)'\s*,([^;]+?)\);/g)) {
    for (const token of m[2]!.split(/[\s,()]+/).map((s) => s.trim()).filter(Boolean)) {
      const file = imports.get(token);
      if (file) mounts.set(file, [...(mounts.get(file) ?? []), m[1]!]);
    }
  }

  const declared: Declared[] = [];
  const pushRoute = (method: string, prefix: string, routePath: string) => {
    const full = `${prefix}${routePath}`.replace(/\/{2,}/g, '/');
    const pattern = full.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/:[A-Za-z_]\w*/g, '[^/]+');
    declared.push({ method: method.toUpperCase(), regex: new RegExp(`^${pattern}/?$`), raw: `${method.toUpperCase()} ${full}` });
  };

  for (const file of walk(path.join(src, 'modules'))) {
    const prefixes = mounts.get(path.resolve(file));
    if (!prefixes) continue;
    const text = fs.readFileSync(file, 'utf8');

    // Single string: router.get('/path', ...)
    for (const m of text.matchAll(/router\.(get|post|put|patch|delete)\(\s*['"`]([^'"`]+)['"`]/g)) {
      for (const prefix of prefixes) pushRoute(m[1]!, prefix, m[2]!);
    }

    // Array of paths: router.put(['/a', '/b'], ...)
    for (const m of text.matchAll(/router\.(get|post|put|patch|delete)\(\s*\[([^\]]+)\]/g)) {
      for (const item of m[2]!.matchAll(/['"`]([^'"`]+)['"`]/g)) {
        for (const prefix of prefixes) pushRoute(m[1]!, prefix, item[1]!);
      }
    }
  }
  return declared;
}

(API ? describe : describe.skip)('mobile routes exist on HamiltonServer-v2', () => {
  const declared = collectDeclared(API as string);

  it('found a plausible number of declared routes', () => {
    expect(declared.length).toBeGreaterThan(50);
  });

  it.each(allRoutes().map((r) => [`${r.method} ${r.path}`, r] as const))('%s is declared by HamiltonServer-v2', (_label, r) => {
    const url = `/api/v1/${r.path}`;
    const hit = declared.find((d) => d.method === r.method && d.regex.test(url));
    expect(hit?.raw ?? `NOT FOUND: ${r.method} ${url}`).not.toMatch(/^NOT FOUND/);
  });
});

describe('route registry', () => {
  it('encodes path segments so ids cannot alter the URL', () => {
    expect(apiRoutes.destinations.detail('a/b?x=1').path).toBe('destinations/a%2Fb%3Fx%3D1');
    expect(apiRoutes.conversations.detail('../admin').path).toBe('conversations/..%2Fadmin');
  });
  it('contains no duplicate method+path pairs', () => {
    const keys = allRoutes().map((r) => `${r.method} ${r.path}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it('uses relative paths only (no host, no leading slash)', () => {
    for (const r of allRoutes()) expect(r.path).not.toMatch(/^(\/|https?:)/);
  });
  it('marks public auth endpoints public and member endpoints member', () => {
    expect(apiRoutes.auth.login.auth).toBe('public');
    expect(apiRoutes.auth.verifyOtp.auth).toBe('public');
    expect(apiRoutes.member.profile.auth).toBe('member');
  });
});
