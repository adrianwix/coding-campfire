#!/usr/bin/env node
// Runs one project's Node server:  npm run api -- <project-name> [--watch]
// The server starts with the project's folder as cwd, so its .env and relative paths work as before.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const projectsDir = path.join(root, 'src', 'projects');
const args = process.argv.slice(2);
const watch = args.includes('--watch');
const name = args.find(a => !a.startsWith('-'));

/** name -> { dir, entry } for every project that has a Node server. */
function findServers() {
  const found = new Map();
  for (const section of readdirSync(projectsDir)) {
    const sectionDir = path.join(projectsDir, section);
    for (const project of readdirSync(sectionDir, { withFileTypes: true })) {
      if (!project.isDirectory()) continue;
      const dir = path.join(sectionDir, project.name);
      const entry = ['src/server.ts', 'src/server/index.ts'].find(e => existsSync(path.join(dir, e)));
      if (entry) found.set(project.name, { dir, entry });
    }
  }
  return found;
}

const servers = findServers();
const server = name && servers.get(name);
if (!server) {
  console.error(name ? `No server named "${name}".` : 'Usage: npm run api -- <project-name> [--watch]');
  console.error('Available:\n  ' + [...servers.keys()].join('\n  '));
  process.exit(1);
}

// Personal Library serves a browser client bundled with esbuild.
if (name === 'personal-library') {
  const esbuild = await import('esbuild');
  await esbuild.build({
    entryPoints: [path.join(server.dir, 'src/client/client.ts')],
    bundle: true,
    minify: !watch,
    format: 'iife',
    target: 'es2022',
    outfile: path.join(server.dir, 'public/dist/client.js'),
  });
}

const tsx = path.join(root, 'node_modules', '.bin', 'tsx');
const child = spawn(tsx, [...(watch ? ['watch'] : []), server.entry], { cwd: server.dir, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', code => process.exit(code ?? 0));
