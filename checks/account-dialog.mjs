import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// The local account server uses usernames. Exercise the email-only screens
// against the same dialog with a simulated progress service, without sending mail.
export async function checkAccountDialog(browser, url) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(5000);
    const html = await readFile('src/index.html', 'utf8');
    await page.route('**/account-check', route => route.fulfill({
      contentType: 'text/html', body: html.replace('<script type="module" src="./app.js"></script>', ''),
    }));
    await page.route('**/account-dialog.js', route => route.fulfill({
      contentType: 'text/javascript', path: 'src/features/account/dialog.js',
    }));
    await page.goto(new URL('/account-check', url).href);
    await page.evaluate(async () => {
      const { mountAccountDialog } = await import('/account-dialog.js');
      window.requests = [];
      window.accountTest = mountAccountDialog({
        courseLabel: 'Grade 1 Maths', enabled: true,
        progress: {
          snapshot: () => ({ storageAvailable: true, hasGuestProgress: true, hasGuestPreview: true }),
          subscribe() {}, restoreAndSync() {},
          async authenticate(mode, credentials, carry) {
            window.requests.push([mode, Object.keys(credentials), carry]);
            if (mode === 'signin') throw { code: 'email_not_confirmed' };
            return { confirmationRequired: mode === 'signup' };
          },
        },
      });
    });
    const click = id => page.locator('#' + id).click();
    const visible = id => page.locator('#' + id).isVisible();
    const password = page.locator('#account-password');
    await click('open-account');
    assert.equal(await visible('resend-confirmation'), false);
    await page.fill('#account-email', 'parent@example.test');
    await password.fill('temporary sample');
    await click('show-password');
    assert.equal(await password.getAttribute('type'), 'text');
    await click('account-switch');
    assert.equal(await password.inputValue(), '');
    assert.equal(await password.getAttribute('type'), 'password');
    assert.equal(await visible('account-password-note'), true);
    assert.equal(await visible('forgot-password'), false);
    await password.fill('temporary sample');
    await click('account-submit');
    assert.equal(await visible('resend-confirmation'), true);
    assert.equal(await visible('account-password'), false);
    await click('resend-confirmation');
    await click('back-to-sign-in');
    assert.equal(await visible('resend-confirmation'), false);
    await password.fill('temporary sample');
    await click('account-submit');
    assert.equal(await visible('resend-confirmation'), true);
    await click('back-to-sign-in');
    await click('forgot-password');
    assert.equal(await visible('account-password'), false);
    await click('account-submit');
    assert.equal(await visible('resend-confirmation'), false);
    assert.equal(await visible('back-to-sign-in'), true);
    await page.evaluate(() => window.accountTest.recoverPassword());
    assert.equal(await visible('account-email'), false);
    await password.fill('another temporary sample');
    await click('account-submit');
    assert.equal(await visible('account-dialog'), false);
    assert.deepEqual(await page.evaluate(() => window.requests), [
      ['signup', ['email', 'password'], true],
      ['resend-confirmation', ['email'], undefined],
      ['signin', ['email', 'password'], true],
      ['recover', ['email'], false],
      ['new-password', ['password'], false],
    ]);
  } finally {
    await context.close();
  }
}
