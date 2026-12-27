import { cpSync, existsSync, readFileSync, mkdirSync, lstatSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
const { values } = parseArgs({ options: { dest: { type: 'string' } } });
const base = resolve(values.dest || join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'skills'));
const skill = 'illustration-pv',
  target = join(base, skill);
const from = fileURLToPath(new URL('./illustration-pv/', import.meta.url));
if (!readFileSync(join(from, 'SKILL.md'), 'utf8').includes('name: ' + skill))
  throw Error('Unexpected skill source.');
const sub = relative(from, target);
if (!isAbsolute(sub) && !sub.startsWith('..'))
  throw Error('Choose a skills directory outside the source.');
if (existsSync(target)) throw Error(target + ' exists. No changes made.');
mkdirSync(base, { recursive: true });
mkdirSync(target);
cpSync(from, target, {
  recursive: true,
  force: false,
  errorOnExist: true,
  filter: (p) =>
    !['node_modules', '.git', 'public', 'out', '.env'].includes(basename(p)) &&
    !lstatSync(p).isSymbolicLink(),
});
console.log('Installed ' + target);
