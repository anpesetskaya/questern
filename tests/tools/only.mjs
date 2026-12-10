// Запуск одного теста из layout по части названия: node tests/tools/only.mjs "висячих"
import { spawnSync } from 'node:child_process';
const r = spawnSync(process.execPath, ['--test', '--test-reporter=spec', '--test-name-pattern', process.argv[2], 'tests/layout.test.mjs'], { encoding: 'utf8' });
const lines = (r.stdout + r.stderr).split('\n').filter((l) => /^\s*(✔|✖)|^\s+\+\s+'/.test(l));
console.log([...new Set(lines)].join('\n'));
