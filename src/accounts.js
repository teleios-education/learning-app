import { accountsConfigured, createAccountApi } from './supabase-api.js';

export function createProgress(lessonIds, quizLimits) {
  const prefix = 'number-explorers:';
  const guestKey = prefix + 'guest-lessons';
  const guestScoreKey = prefix + 'guest-quiz-scores';
  const identityKey = prefix + 'active-account';
  const webApp = accountsConfigured && (location.protocol === 'https:' || location.protocol === 'http:');
  const validIds = values => Array.isArray(values)
    ? [...new Set(values.filter(id => typeof id === 'string' && /^M\d{2}-L\d{3}$/.test(id)))]
    : [];
  const union = (a, b) => [...new Set([...a, ...b])];
  const validScore = (id, score) => Object.hasOwn(quizLimits, id)
    && Number.isInteger(score) && score >= 0 && score <= quizLimits[id];
  function mergeScores(...sources) {
    const best = {};
    for (const scores of sources) {
      for (const [id, score] of Object.entries(scores ?? {})) {
        if (validScore(id, score) && score > (best[id] ?? -1)) best[id] = score;
      }
    }
    return best;
  }

  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function readJSON(key) {
    try { return JSON.parse(read(key)); } catch { return null; }
  }
  function save(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  }

  const oldCount = Number(read(prefix + 'maths-progress') ?? read(prefix + 'm01'));
  let guest = validIds(readJSON(guestKey) ?? lessonIds.slice(0, Number.isInteger(oldCount) ? Math.max(0, Math.min(oldCount, 7)) : 0));
  let account = webApp ? readJSON(identityKey) : null;
  const accountKey = id => prefix + 'account-lessons:' + id;
  const scoreKey = id => id ? prefix + 'account-quiz-scores:' + id : guestScoreKey;
  let guestScores = mergeScores(readJSON(guestScoreKey));
  let scores = account ? mergeScores(readJSON(scoreKey(account.id))) : guestScores;
  let confirmedScores = {};
  let confirmed = [];
  let current = account ? validIds(readJSON(accountKey(account.id))) : guest;
  let notify = () => {};
  let onlineSession = false;
  let requestState = null;
  let saving = null;
  let pending = false;
  let storageAvailable = true;
  let mode = 'signin';

  function count() {
    const firstUnfinished = lessonIds.findIndex(id => !current.includes(id));
    return firstUnfinished < 0 ? lessonIds.length : firstUnfinished;
  }

  function hasPendingProgress() {
    return !!account && (current.some(id => lessonIds.includes(id) && !confirmed.includes(id))
      || Object.entries(scores).some(([id, score]) => score > (confirmedScores[id] ?? -1)));
  }

  function remember() {
    const scoresKey = scoreKey(account?.id);
    scores = mergeScores(readJSON(scoresKey), scores);
    const savedScores = save(scoresKey, scores);
    if (account) {
      const key = accountKey(account.id);
      current = union(current, validIds(readJSON(key)));
      storageAvailable = save(key, current) && savedScores;
      save(identityKey, account);
    } else {
      guest = union(guest, validIds(readJSON(guestKey)));
      current = guest;
      storageAvailable = save(guestKey, guest) && savedScores;
      guestScores = scores;
    }
  }

  function notifyProgress(reset = false) { notify(count(), reset); }

  function applySession(data, reset = false) {
    const previous = account?.id;
    account = data.account;
    onlineSession = true;
    confirmed = validIds(data.completed);
    confirmedScores = mergeScores(data.quizScores);
    if (account) {
      const cached = previous === account.id ? current : validIds(readJSON(accountKey(account.id)));
      current = union(confirmed, cached);
      scores = mergeScores(confirmedScores, previous === account.id ? scores : readJSON(scoreKey(account.id)));
      remember();
    } else {
      save(identityKey, null);
      current = guest;
      guestScores = mergeScores(guestScores, readJSON(guestScoreKey));
      scores = guestScores;
    }
    pending = hasPendingProgress();
    notifyProgress(reset || previous !== account?.id);
    updateUI();
  }

  async function restore() {
    if (!webApp) return;
    if (requestState) return requestState;
    requestState = (async () => {
      try {
        const data = await api('session');
        applySession(data);
      } catch {
        onlineSession = false;
        updateUI();
      } finally {
        requestState = null;
      }
    })();
    return requestState;
  }

  async function sync() {
    if (saving || !account || !pending) return saving;
    const id = account.id;
    saving = (async () => {
      try {
        while (account?.id === id && pending) {
          const result = await api('progress', { accountId: id, completed: current, quizScores: scores });
          if (account?.id !== id) return;
          confirmed = validIds(result.completed);
          confirmedScores = mergeScores(result.quizScores);
          scores = mergeScores(scores, confirmedScores);
          current = union(current, confirmed);
          onlineSession = true;
          remember();
          pending = hasPendingProgress();
          notifyProgress();
        }
      } catch (error) {
        onlineSession = false;
        if (error.status === 401) await restore();
      } finally {
        saving = null;
        updateUI();
      }
    })();
    return saving;
  }

  function complete(lesson) {
    if (!lessonIds.includes(lesson) || current.includes(lesson)) return;
    current = union(current, [lesson]);
    if (account) pending = true;
    else guest = current;
    remember();
    updateUI();
    if (account) void sync();
  }

  function bestQuizScore(id) {
    return scores[id] ?? null;
  }

  function recordQuizScore(id, score) {
    if (!validScore(id, score) || score <= (bestQuizScore(id) ?? -1)) return;
    scores = mergeScores(scores, { [id]: score });
    remember();
    pending = hasPendingProgress();
    notifyProgress();
    updateUI();
    if (pending) void sync();
  }

  const dialog = document.querySelector('#account-dialog');
  const accountButton = document.querySelector('#open-account');
  const form = document.querySelector('#account-form');
  const signout = document.querySelector('#sign-out');
  const status = document.querySelector('#account-status');
  const feedback = document.querySelector('#account-feedback');
  const carry = document.querySelector('#carry-progress');
  const email = document.querySelector('#account-email');
  const password = document.querySelector('#account-password');
  const resend = document.querySelector('#resend-confirmation');
  const api = createAccountApi(() => {
    changeMode('new-password');
    updateUI();
    if (!dialog.open) dialog.showModal();
    password.focus();
  });

  function updateUI() {
    form.hidden = !webApp || (!!account && mode !== 'new-password');
    signout.hidden = !webApp || !account || mode === 'new-password';
    document.querySelector('#sync-progress').hidden = !account || (onlineSession && !pending);
    document.querySelector('#carry-choice').hidden = (guest.length === 0 && !Object.keys(guestScores).length) || !['signup', 'signin'].includes(mode);
    accountButton.textContent = webApp ? (account ? 'Account' : 'Sign in') : 'Progress';
    document.querySelector('#account-file-help').hidden = webApp;
    status.textContent = mode === 'new-password' ? 'Choose a new password for your account.' : account
      ? `Signed in as ${account.username}. ${pending ? 'Progress is waiting to sync.' : onlineSession ? 'Progress is synced.' : 'Showing progress saved on this browser.'}`
      : webApp ? 'Create a grown-up account or sign in to keep completed activities across devices.'
        : 'Progress in this preview is saved in this browser.';
    if (!storageAvailable) status.textContent += ' This browser could not save a local copy.';
    document.querySelector('#export-progress').disabled = current.length === 0 && !Object.keys(scores).length;
  }

  function changeMode(next) {
    mode = next;
    const signup = mode === 'signup';
    const reset = mode === 'recover';
    const newPassword = mode === 'new-password';
    const submitLabels = {
      signup: 'Create account', signin: 'Sign in', recover: 'Send reset link', 'new-password': 'Save new password',
    };
    document.querySelector('#account-submit').textContent = submitLabels[mode];
    document.querySelector('#account-switch').textContent = signup ? 'I already have an account' : 'Create a grown-up account';
    document.querySelector('#account-switch').hidden = reset || newPassword;
    document.querySelector('#forgot-password').hidden = mode !== 'signin';
    resend.hidden = mode !== 'signin';
    document.querySelector('#back-to-sign-in').hidden = !reset;
    document.querySelector('#account-password-note').hidden = !signup && !newPassword;
    document.querySelector('label[for="account-email"]').hidden = newPassword;
    document.querySelector('label[for="account-password"]').hidden = reset;
    email.hidden = newPassword;
    email.required = !newPassword;
    password.hidden = reset;
    password.required = !reset;
    password.autocomplete = signup || newPassword ? 'new-password' : 'current-password';
    password.minLength = signup || newPassword ? 12 : 1;
    password.value = '';
    carry.checked = false;
    feedback.textContent = '';
    updateUI();
  }

  function wire(onChange) {
    notify = onChange;
    updateUI();
    accountButton.addEventListener('click', () => {
      if (mode !== 'new-password') changeMode('signin');
      dialog.showModal();
    });
    document.querySelector('#account-switch').addEventListener('click', () => {
      changeMode(mode === 'signin' ? 'signup' : 'signin');
      email.focus();
    });
    document.querySelector('#forgot-password').addEventListener('click', () => {
      changeMode('recover');
      email.focus();
    });
    document.querySelector('#back-to-sign-in').addEventListener('click', () => {
      changeMode('signin');
      email.focus();
    });
    resend.addEventListener('click', async () => {
      if (!email.reportValidity()) return;
      resend.disabled = true;
      feedback.textContent = '';
      try {
        await api('resend-confirmation', { email: email.value.trim() });
        feedback.textContent = 'If this address needs confirmation and can receive mail, a link is on its way. Check your inbox and spam folder.';
      } catch (error) {
        feedback.textContent = accountErrorMessage(error);
      } finally {
        resend.disabled = false;
      }
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = document.querySelector('#account-submit');
      submit.disabled = true;
      feedback.textContent = '';
      try {
        await requestState;
        const requestMode = mode;
        const result = await api(requestMode, {
          email: email.value.trim(), password: password.value,
          completed: carry.checked ? guest : [],
          quizScores: carry.checked ? guestScores : {},
        });
        if (result.confirmationRequired) {
          changeMode('signin');
          feedback.textContent = 'Check your inbox or spam folder for the confirmation link. Open it in this browser, then sign in if asked.';
          return;
        }
        if (requestMode === 'recover') {
          feedback.textContent = 'If an account exists for that email, a reset link is on its way. Open the link in this browser.';
          return;
        }
        form.reset();
        changeMode('signin');
        applySession(result, true);
        if (pending) void sync();
        dialog.close();
        document.querySelector('#activity-title')?.focus();
      } catch (error) {
        feedback.textContent = accountErrorMessage(error);
      } finally {
        password.value = '';
        submit.disabled = false;
      }
    });
    signout.addEventListener('click', async () => {
      if (!account) return;
      const id = account.id;
      signout.disabled = true;
      feedback.textContent = '';
      try {
        await saving;
        if (account?.id !== id) return;
        await api('signout', { accountId: id, completed: current, quizScores: scores });
        applySession({ account: null, completed: [] }, true);
        changeMode('signin');
        feedback.textContent = 'Signed out.';
      } catch (error) {
        if (error.status === 401) await restore();
        feedback.textContent = error.status === 401
          ? 'Your session expired. Sign in again to sync any progress saved on this device.'
          : 'Connect to the account server before signing out so your progress can be saved.';
      } finally {
        signout.disabled = false;
      }
    });
    document.querySelector('#sync-progress').addEventListener('click', async () => {
      await restore();
      await sync();
    });
    document.querySelector('#export-progress').addEventListener('click', () => {
      const file = new Blob([JSON.stringify({ format: 'number-explorers-progress', completed: current, quizScores: scores }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Number-Explorers-Progress.json';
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
        const payload = JSON.parse(await file.text());
        if (payload?.format !== 'number-explorers-progress' || !Array.isArray(payload.completed)) throw new Error('Wrong file');
        const imported = validIds(payload.completed).filter(id => lessonIds.includes(id));
        current = union(current, imported);
        const importedScores = mergeScores(payload.quizScores);
        scores = mergeScores(scores, importedScores);
        if (!account) guest = current;
        remember();
        pending = hasPendingProgress();
        if (pending) void sync();
        notifyProgress(true);
        updateUI();
        feedback.textContent = imported.length || Object.keys(importedScores).length ? 'Progress imported.' : 'This file has no recognised progress.';
      } catch {
        feedback.textContent = 'Choose a progress file exported from Number Explorers.';
      }
    });
    window.addEventListener('online', async () => {
      await restore();
      await sync();
    });
    window.addEventListener('storage', event => {
      const key = account ? accountKey(account.id) : guestKey;
      const scoresKey = scoreKey(account?.id);
      if (!event.newValue || (event.key !== key && event.key !== scoresKey)) return;
      if (event.key === scoresKey) {
        const incoming = mergeScores(readJSON(scoresKey));
        if (!Object.entries(incoming).some(([id, score]) => score > (scores[id] ?? -1))) return;
        scores = mergeScores(scores, incoming);
      } else {
        const incoming = validIds(readJSON(key));
        if (incoming.every(id => current.includes(id))) return;
        current = union(current, incoming);
      }
      if (!account) guest = current;
      remember();
      notifyProgress();
      pending = hasPendingProgress();
      if (pending) void sync();
      updateUI();
    });
    void restore().then(sync);
  }

  function accountErrorMessage(error) {
    if (error.code === 'email_not_confirmed') {
      return 'Open the confirmation link we sent to your email, then sign in. If you can’t find it, choose Resend confirmation email.';
    }
    if (error.code === 'email_address_not_authorized') {
      return 'The email service for this pilot can only send to project team members. Try your project team email or contact the app owner.';
    }
    if (error.code === 'over_email_send_rate_limit' || error.status === 429) {
      return 'The email service is limiting requests. Check for an earlier email or try again later.';
    }
    return error.status ? error.message : 'Could not reach the account server. Try again when connected.';
  }

  return { count, complete, wire, bestQuizScore, recordQuizScore, isComplete: lessonId => current.includes(lessonId) };
}
