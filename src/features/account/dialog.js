export function mountAccountDialog({ progress, courseLabel, enabled }) {
  const dialog = document.querySelector('#account-dialog');
  const accountButton = document.querySelector('#open-account');
  const form = document.querySelector('#account-form');
  const signout = document.querySelector('#sign-out');
  const status = document.querySelector('#account-status');
  const feedback = document.querySelector('#account-feedback');
  const carry = document.querySelector('#carry-progress');
  const identifier = document.querySelector('#account-email, #account-username');
  const password = document.querySelector('#account-password');
  const resend = document.querySelector('#resend-confirmation');
  const isEmail = identifier.type === 'email';
  let mode = 'signin';
  let pendingConfirmationEmail = null;

  function updateResend() {
    if (resend) {
      resend.hidden = mode !== 'signin' || pendingConfirmationEmail !== identifier.value.trim();
    }
  }

  function update() {
    const { account, onlineSession, pending, storageAvailable, hasGuestProgress, hasProgress } = progress.snapshot();
    form.hidden = !enabled || (!!account && mode !== 'new-password');
    signout.hidden = !enabled || !account || mode === 'new-password';
    document.querySelector('#sync-progress').hidden = !account || (onlineSession && !pending);
    document.querySelector('#carry-choice').hidden = !hasGuestProgress || !['signup', 'signin'].includes(mode);
    accountButton.textContent = enabled ? (account ? 'Account' : 'Sign in') : 'Progress';
    document.querySelector('#account-file-help').hidden = enabled;
    status.textContent = mode === 'new-password' ? 'Choose a new password for your account.' : account
      ? `Signed in as ${account.username}. ${pending ? 'Progress is waiting to sync.' : onlineSession ? 'Progress is synced.' : 'Showing progress saved on this browser.'}`
      : enabled ? 'Create a grown-up account or sign in to keep completed activities across devices.'
        : 'Progress in this preview is saved in this browser.';
    if (!storageAvailable) status.textContent += ' This browser could not save a local copy.';
    document.querySelector('#account-title').textContent = `${courseLabel} progress`;
    document.querySelector('#export-progress').disabled = !hasProgress;
    updateResend();
  }

  function changeMode(next) {
    mode = next;
    const signup = mode === 'signup';
    const reset = mode === 'recover';
    const newPassword = mode === 'new-password';
    if (mode !== 'signin') pendingConfirmationEmail = null;
    const labels = {
      signup: 'Create account', signin: 'Sign in', recover: 'Send reset link', 'new-password': 'Save new password',
    };
    document.querySelector('#account-submit').textContent = labels[mode];
    const toggle = document.querySelector('#account-switch');
    toggle.textContent = signup ? 'I already have an account' : 'Create a grown-up account';
    toggle.hidden = reset || newPassword;
    if (isEmail) {
      document.querySelector('#forgot-password').hidden = mode !== 'signin';
      document.querySelector('#back-to-sign-in').hidden = !reset;
      document.querySelector('label[for="account-email"]').hidden = newPassword;
      document.querySelector('label[for="account-password"]').hidden = reset;
      identifier.hidden = newPassword;
      identifier.required = !newPassword;
      password.hidden = reset;
      password.required = !reset;
    }
    document.querySelector('#account-password-note').hidden = !signup && !newPassword;
    password.autocomplete = signup || newPassword ? 'new-password' : 'current-password';
    password.minLength = signup || newPassword ? 12 : 1;
    password.value = '';
    feedback.textContent = '';
    update();
  }

  function errorMessage(error) {
    switch (error.code) {
      case 'email_not_confirmed':
        return 'Open the confirmation link we sent to your email, then sign in. If you can’t find it, choose Resend confirmation email.';
      case 'email_address_not_authorized':
        return 'The email service for this pilot can only send to project team members. Try your project team email or contact the app owner.';
      case 'over_email_send_rate_limit':
        return 'The email service is limiting requests. Check for an earlier email or try again later.';
      default:
        return error.status === 429 && isEmail
          ? 'The email service is limiting requests. Check for an earlier email or try again later.'
          : error.status ? error.message : 'Could not reach the account server. Try again when connected.';
    }
  }

  function show(next = 'signin') {
    carry.checked = progress.snapshot().hasGuestPreview;
    if (mode !== 'new-password') changeMode(next);
    if (!dialog.open) dialog.showModal();
  }

  accountButton.addEventListener('click', () => show());
  document.querySelector('#account-switch').addEventListener('click', () => {
    changeMode(mode === 'signin' ? 'signup' : 'signin');
    identifier.focus();
  });
  document.querySelector('#forgot-password')?.addEventListener('click', () => {
    changeMode('recover');
    identifier.focus();
  });
  document.querySelector('#back-to-sign-in')?.addEventListener('click', () => {
    changeMode('signin');
    identifier.focus();
  });
  identifier.addEventListener('input', () => {
    if (pendingConfirmationEmail === null || pendingConfirmationEmail === identifier.value.trim()) return;
    pendingConfirmationEmail = null;
    feedback.textContent = '';
    updateResend();
  });
  resend?.addEventListener('click', async () => {
    const email = identifier.value.trim();
    if (mode !== 'signin' || email !== pendingConfirmationEmail || !identifier.reportValidity()) return;
    resend.disabled = true;
    feedback.textContent = '';
    try {
      await progress.authenticate('resend-confirmation', { email });
      feedback.textContent = 'If this address needs confirmation and can receive mail, a link is on its way. Check your inbox and spam folder.';
    } catch (error) {
      feedback.textContent = errorMessage(error);
    } finally {
      resend.disabled = false;
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = document.querySelector('#account-submit');
    const accountMode = mode;
    const value = identifier.value.trim();
    pendingConfirmationEmail = null;
    updateResend();
    submit.disabled = true;
    feedback.textContent = '';
    try {
      const result = await progress.authenticate(accountMode, {
        [isEmail ? 'email' : 'username']: value,
        password: password.value,
      }, carry.checked);
      if (result.confirmationRequired) {
        pendingConfirmationEmail = value;
        changeMode('signin');
        feedback.textContent = 'Check your inbox or spam folder for the confirmation link. Open it in this browser, then sign in if asked.';
        return;
      }
      if (accountMode === 'recover') {
        feedback.textContent = 'If an account exists for that email, a reset link is on its way. Open the link in this browser.';
        return;
      }
      form.reset();
      changeMode('signin');
      dialog.close();
      document.querySelector('#activity-title')?.focus();
    } catch (error) {
      if (accountMode === 'signin' && error.code === 'email_not_confirmed') {
        pendingConfirmationEmail = value;
      }
      feedback.textContent = errorMessage(error);
    } finally {
      updateResend();
      password.value = '';
      submit.disabled = false;
    }
  });
  signout.addEventListener('click', async () => {
    signout.disabled = true;
    feedback.textContent = '';
    try {
      await progress.signOut();
      changeMode('signin');
      feedback.textContent = 'Signed out.';
    } catch (error) {
      feedback.textContent = error.status === 401
        ? 'Your session expired. Sign in again to sync any progress saved on this device.'
        : 'Connect to the account server before signing out so your progress can be saved.';
    } finally {
      signout.disabled = false;
    }
  });
  document.querySelector('#sync-progress').addEventListener('click', progress.restoreAndSync);
  document.querySelector('#export-progress').addEventListener('click', () => {
    const file = new Blob([JSON.stringify(progress.exportProgress(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Teleios-${courseLabel.replaceAll(' ', '-')}-Progress.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  const upload = document.querySelector('#import-progress');
  upload.addEventListener('change', async () => {
    const file = upload.files[0];
    upload.value = '';
    if (!file) return;
    try {
      if (file.size > 16384) throw new Error('File too large');
      const imported = progress.importProgress(JSON.parse(await file.text()));
      feedback.textContent = imported ? 'Progress imported.' : 'This file has no recognised progress.';
    } catch {
      feedback.textContent = `Choose a progress file for ${courseLabel}.`;
    }
  });

  progress.subscribe(update);
  update();

  return {
    show,
    recoverPassword() {
      changeMode('new-password');
      if (!dialog.open) dialog.showModal();
      password.focus();
    },
  };
}
