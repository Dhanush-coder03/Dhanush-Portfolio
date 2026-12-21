// Node module-customization hooks that let the seed script import the
// frontend's Vite source files (src/data/*, src/utils/derive.js) directly,
// so the local data files stay the single source for the first seed.
//
// Vite-isms handled, only for files inside the frontend src folder:
//   • extensionless imports ('../data/person')  -> tries .js / .jsx / index.js
//   • files are always treated as ES modules    (frontend has no "type": "module")
//   • import.meta.glob(...)                     -> stubbed to {} (no bundler here)
//
// Registered from seed.js with module.register(); the root folder arrives in `data`.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

let rootHref = '';

export async function initialize(data) {
  rootHref = pathToFileURL(data.root).href.replace(/\/?$/, '/');
}

const inFrontend = (url) => Boolean(rootHref) && typeof url === 'string' && url.startsWith(rootHref);

export async function resolve(specifier, context, next) {
  if (inFrontend(context.parentURL) && specifier.startsWith('.')) {
    const base = new URL(specifier, context.parentURL);
    for (const suffix of ['', '.js', '.jsx', '/index.js']) {
      const candidate = new URL(base.href + suffix);
      if (existsSync(fileURLToPath(candidate)) && !candidate.pathname.endsWith('/')) {
        if (suffix === '' && !/\.[cm]?jsx?$/.test(candidate.pathname)) continue;
        return { url: candidate.href, shortCircuit: true };
      }
    }
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (inFrontend(url) && /\.jsx?$/.test(url)) {
    const source = await readFile(fileURLToPath(url), 'utf8');
    return {
      format: 'module',
      source: source.replaceAll('import.meta.glob(', '((..._ignored) => ({}))('),
      shortCircuit: true,
    };
  }
  return next(url, context);
}
