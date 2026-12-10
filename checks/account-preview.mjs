import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { promisify } from 'node:util';

export function testCredentials() {
  const id = randomUUID();
  return { username: `learner-${id.slice(0, 12)}`, password: id };
}

export async function seedTestLearner(page, course = 'grade-1-maths', completed = []) {
  const origin = new URL(page.url()).origin;
  const credentials = testCredentials();
  const response = await page.request.post(`${origin}/api/signup?course=${course}`, {
    headers: { Origin: origin },
    data: { ...credentials, completed },
  });
  assert.equal(response.status(), 201, 'Fixture signup must use the disposable preview account server');
  await page.reload();
  await page.locator('#account-status').filter({ hasText: credentials.username }).waitFor({ state: 'attached' });
  return credentials;
}

export async function serveAccountPreview() {
  const folder = await mkdtemp(join(tmpdir(), 'teleios-browser-'));
  let preview;
  async function close() {
    if (preview && preview.exitCode === null && preview.signalCode === null) {
      const exited = once(preview, 'exit');
      preview.kill();
      await exited;
    }
    await rm(folder, { recursive: true, force: true });
  }
  try {
    await promisify(execFile)(process.execPath, ['scripts/build-preview.mjs', folder]);
    preview = spawn('python3', [join(folder, 'server.py'), '--port', '0', '--database', join(folder, 'accounts.sqlite3')], {
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let errors = '';
    preview.stderr.on('data', chunk => { errors = (errors + chunk).slice(-2000); });
    const output = createInterface({ input: preview.stdout });
    const url = await new Promise((resolve, reject) => {
      preview.once('error', reject);
      preview.once('exit', () => reject(new Error(`The account preview stopped. ${errors}`)));
      output.on('line', line => {
        if (line.startsWith('Teleios Learning: ')) resolve(line.slice('Teleios Learning: '.length));
      });
    });
    return { url, close };
  } catch (error) {
    await close();
    throw error;
  }
}
