export function mountAccountDialog({ progress, courseLabel, enabled }) {
  const dialog = document.querySelector('#account-dialog');
  const accountButton = document.querySelector('#open-account');
  const form = document.querySelector('#account-form');
  const signout = document.querySelector('#sign-out');
  const status = document.querySelector('#account-status');
  const feedback = document.querySelector('#account-feedback');
  const carry = document.querySelector('#carry-progress');
  const carryChoice = document.querySelector('#carry-choice');
  const identifier = document.querySelector('#account-email, #account-username');
  const password = document.querySelector('#account-password');
  const resend = document.querySelector('#resend-confirmation');
  const submit = document.querySelector('#account-submit');
  const reveal = document.querySelector('#show-password');
  const title = document.querySelector('#account-title');
  const back = document.querySelector('#back-to-sign-in');
  const toggle = document.querySelector('#account-switch');
  const files = dialog.querySelector('.progress-files');
  const isEmail = identifier.type === 'email';
  let mode = 'signin';
  let busy = false;

  document.querySelector('#account-course').textContent = courseLabel;
  if (!isEmail) identifier.maxLength = 32;

  const screens = {
    signin: ['Welcome back!', 'Sign in to pick up where your child left off.', 'Sign in'],
    signup: ['Create an account', 'Set up a grown-up account to save your child’s progress.', 'Create account'],
    recover: ['Reset password', 'Enter your email to get a password reset link.', 'Send reset link'],
    'new-password': ['New password', 'Choose a new password for your account.', 'Save new password'],
    confirm: ['Check your email', 'Open the confirmation link in your inbox, then sign in. Check your spam folder if you can’t find it.'],
    'reset-sent': ['Check your email', 'If an account exists for this email, open the reset link in this browser to choose a new password.'],
  };

  function update() {
    const { account, onlineSession, pending, storageAvailable, hasGuestProgress, hasProgress } = progress.snapshot();
    const signedIn = !!account && mode !== 'new-password';
    const regular = mode === 'signin' || mode === 'signup';
    form.hidden = !enabled || signedIn;
    signout.hidden = !enabled || !signedIn;
    document.querySelector('#session-actions').hidden = signout.hidden;
    document.querySelector('#sync-progress').hidden = !signedIn || (onlineSession && !pending);
    carryChoice.hidden = !hasGuestProgress || !regular;
    accountButton.textContent = enabled ? (account ? 'Account' : 'Sign in') : 'Progress';
    files.hidden = !form.hidden && !regular;
    document.querySelector('#account-file-help').hidden = enabled;
    title.textContent = signedIn ? 'Your account' : enabled ? screens[mode][0] : 'Your progress';
    status.textContent = signedIn
      ? `Signed in as ${account.username}. ${pending ? 'Progress is waiting to sync.' : onlineSession ? 'Progress is synced.' : 'Showing progress saved on this browser.'}`
      : enabled ? screens[mode][1] : 'Progress in this preview is saved in this browser.';
    if (!form.hidden && regular && dialog.dataset.source) {
      const reviews = dialog.dataset.source === 'reviews';
      document.querySelector('#account-course').textContent = courseLabel + (reviews ? ' · Unit reviews' : ' · All units');
      if (mode === 'signin') {
        title.textContent = reviews ? 'Sign in for reviews' : 'Sign in to learn';
        status.textContent = reviews ? 'Sign in to see which reviews your child can take and check their best scores.'
          : 'Sign in to open all units and save your child’s progress.';
      }
    } else document.querySelector('#account-course').textContent = courseLabel;
    if (!form.hidden && (mode === 'confirm' || mode === 'reset-sent')) {
      const address = document.createElement('strong');
      address.textContent = identifier.value.trim();
      status.prepend(address, document.createElement('br'));
    }
    if (!storageAvailable) status.textContent += ' This browser could not save a local copy.';
    document.querySelector('#export-progress').disabled = !hasProgress;
  }

  function showPassword(visible) {
    password.type = visible ? 'text' : 'password';
    reveal.textContent = visible ? 'Hide' : 'Show';
    reveal.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  }

  function changeMode(next) {
    mode = next;
    const signup = mode === 'signup';
    const newPassword = mode === 'new-password';
    const notice = mode === 'confirm' || mode === 'reset-sent';
    const needsEmail = !newPassword && !notice;
    const needsPassword = mode !== 'recover' && !notice;
    submit.hidden = notice;
    submit.textContent = screens[mode][2] ?? '';
    toggle.textContent = signup ? 'I already have an account' : 'Create a grown-up account';
    toggle.hidden = !['signin', 'signup'].includes(mode);
    document.querySelector('#forgot-password').hidden = !isEmail || mode !== 'signin';
    back.hidden = mode !== 'recover' && !notice;
    resend.hidden = mode !== 'confirm';
    document.querySelector('#identifier-field').hidden = !needsEmail;
    identifier.disabled = !needsEmail;
    document.querySelector('#password-field').hidden = !needsPassword;
    password.disabled = !needsPassword;
    document.querySelector('#account-password-note').hidden = !signup && !newPassword;
    if (signup || newPassword) password.setAttribute('aria-describedby', 'account-password-note');
    else password.removeAttribute('aria-describedby');
    password.autocomplete = signup || newPassword ? 'new-password' : 'current-password';
    password.minLength = signup || newPassword ? 12 : 1;
    password.value = '';
    showPassword(false);
    feedback.textContent = '';
    files.open = false;
    update();
    dialog.scrollTop = 0;
    if (notice && dialog.open) title.focus();
  }

  function setBusy(value) {
    busy = value;
    form.setAttribute('aria-busy', String(value));
    for (const button of form.querySelectorAll('button')) button.disabled = value;
    identifier.readOnly = password.readOnly = value;
    carry.disabled = value;
  }

  reveal.addEventListener('click', () => showPassword(password.type === 'password'));
  dialog.addEventListener('close', () => {
    password.value = '';
    showPassword(false);
  });

  function errorMessage(error) {
    switch (error.code) {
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

  function show(next = 'signin', source) {
    dialog.dataset.source = source?.name ?? '';
    if (source) dialog.addEventListener('close', source.reopen, { once: true });
    carry.checked = progress.snapshot().hasGuestPreview;
    if (!busy && mode !== 'new-password') changeMode(next);
    if (!dialog.open) dialog.showModal();
  }

  accountButton.addEventListener('click', () => show());
  toggle.addEventListener('click', () => {
    changeMode(mode === 'signin' ? 'signup' : 'signin');
    identifier.focus();
  });
  document.querySelector('#forgot-password')?.addEventListener('click', () => {
    changeMode('recover');
    identifier.focus();
  });
  back.addEventListener('click', () => {
    changeMode('signin');
    identifier.focus();
  });
  resend.addEventListener('click', async () => {
    if (busy || mode !== 'confirm') return;
    setBusy(true);
    feedback.textContent = 'Sending…';
    try {
      await progress.authenticate('resend-confirmation', { email: identifier.value.trim() });
      feedback.textContent = 'If this address needs confirmation and can receive mail, a link is on its way.';
    } catch (error) {
      feedback.textContent = errorMessage(error);
    } finally {
      setBusy(false);
    }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || submit.hidden) return;
    const accountMode = mode;
    const value = identifier.value.trim();
    const credentials = {};
    if (!identifier.disabled) credentials[isEmail ? 'email' : 'username'] = value;
    if (!password.disabled) credentials.password = password.value;
    setBusy(true);
    feedback.textContent = '';
    submit.textContent = 'Please wait…';
    try {
      const result = await progress.authenticate(accountMode, credentials, !carryChoice.hidden && carry.checked);
      if (result.confirmationRequired) return changeMode('confirm');
      if (accountMode === 'recover') return changeMode('reset-sent');
      form.reset();
      changeMode('signin');
      dialog.close();
      if (!dialog.dataset.source) document.querySelector('#activity-title')?.focus();
    } catch (error) {
      if (accountMode === 'signin' && error.code === 'email_not_confirmed') return changeMode('confirm');
      feedback.textContent = errorMessage(error);
      feedback.scrollIntoView({ block: 'nearest' });
    } finally {
      password.value = '';
      showPassword(false);
      submit.textContent = screens[mode][2] ?? '';
      setBusy(false);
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
  changeMode('signin');

  return {
    show,
    recoverPassword() {
      changeMode('new-password');
      if (!dialog.open) dialog.showModal();
      password.focus();
    },
  };
}
