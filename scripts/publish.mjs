import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
function git(...args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
}

const head = git('rev-parse', 'HEAD');
if (git('status', '--porcelain') || git('branch', '--show-current') !== 'main' ||
    git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0] !== head) {
  throw new Error('Publish from a clean main branch after pushing its source to origin.');
}
const previous = git('ls-remote', 'origin', 'refs/heads/gh-pages').split(/\s/)[0];
if (previous) git('fetch', 'origin', 'gh-pages');

// Always rebuild into a clean allowlisted directory before staging the public files.
await import('./build.mjs');
if (git('status', '--porcelain')) throw new Error('Rebuild changed tracked files. Review and commit them first.');
const temporary = await mkdtemp(resolve(tmpdir(), 'hub-release-'));
try {
  const directory = resolve(root, 'docs');
  const env = { ...process.env, GIT_DIR: git('rev-parse', '--absolute-git-dir'),
    GIT_WORK_TREE: directory, GIT_INDEX_FILE: resolve(temporary, 'index') };
  const staged = (...args) => execFileSync('git', args, { cwd: directory, env, encoding: 'utf8' }).trim();
  staged('read-tree', '--empty');
  staged('add', '--force', '--', '.');
  const tree = staged('write-tree');
  if (previous && git('rev-parse', previous + '^{tree}') === tree) {
    console.log('The published tree already matches this build.');
  } else {
    const parent = previous ? ['-p', previous] : [];
    const commit = git('commit-tree', tree, ...parent, '-m', 'Publish Liczę i czytam from ' + head);
    git('push', 'origin', commit + ':refs/heads/gh-pages');
    console.log('Published static tree ' + commit);
  }
} finally {
  await rm(temporary, { recursive: true, force: true });
}
