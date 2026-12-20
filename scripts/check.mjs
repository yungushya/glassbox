const out = (text) => process.stdout.write(`${text}\n`);

import { spawn } from 'node:child_process';

const TASKS = [
  { name: 'lint', args: ['lint'] },
  { name: 'typecheck', args: ['typecheck'] },
  { name: 'test', args: ['test'] }
];

const run = ({ name, args }) =>
  new Promise((resolve) => {
    const started = Date.now();
    const chunks = [];
    const child = spawn('pnpm', args, { shell: true });

    child.stdout.on('data', (data) => chunks.push(data));
    child.stderr.on('data', (data) => chunks.push(data));
    child.on('close', (code) =>
      resolve({
        name,
        code: code ?? 1,
        seconds: (Date.now() - started) / 1000,
        output: Buffer.concat(chunks).toString()
      })
    );
  });

const started = Date.now();
const results = await Promise.all(TASKS.map(run));

for (const result of results) {
  if (result.code === 0) continue;

  out(`\n--- ${result.name} output ---`);
  out(result.output.split('\n').slice(-40).join('\n'));
}

out('\ncheck summary');

for (const result of results) {
  out(
    `${result.code === 0 ? 'ok  ' : 'FAIL'} ${result.name} ${result.seconds.toFixed(1)}s`
  );
}

out(`total ${((Date.now() - started) / 1000).toFixed(1)}s`);

process.exit(results.some((result) => result.code !== 0) ? 1 : 0);
