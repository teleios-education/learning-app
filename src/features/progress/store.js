import {
  readBrowserValue as read, readBrowserJSON as readJSON, writeBrowserJSON as save,
} from '../../integrations/browser-storage.js';

const originalMathsLessons = [
  'M01-L001', 'M01-L002', 'M01-L003', 'M02-L004', 'M02-L005', 'M02-L006', 'M02-L007',
];

export function createProgress(lessonIds, { api = null, courseId = 'grade-1-maths', quizIds = [] } = {}) {
  const prefix = courseId === 'grade-1-maths' ? 'number-explorers:' : `number-explorers:${courseId}:`;
  const guestKey = prefix + 'guest-lessons';
  const identityKey = 'number-explorers:active-account';
  const pendingCarryKey = prefix + 'pending-guest-transfer';
  const webApp = Boolean(api);
  const validIds = values => Array.isArray(values)
    ? [...new Set(values.filter(id => typeof id === 'string' && /^(?:G\d+-)?[A-Z]\d{2}-L\d{2,3}$/.test(id)))]
    : [];
  const belongsToCourse = values => values.filter(id => lessonIds.includes(id));
  const union = (a, b) => [...new Set([...a, ...b])];
  const oldCount = courseId === 'grade-1-maths'
    ? Number(read(prefix + 'maths-progress') ?? read(prefix + 'm01')) : 0;
  const legacyLessons = originalMathsLessons.slice(0, Number.isInteger(oldCount) ? Math.max(0, oldCount) : 0);
  let guest = validIds(readJSON(guestKey) ?? legacyLessons.filter(id => lessonIds.includes(id)));
  let account = webApp ? readJSON(identityKey) : null;
  const accountKey = id => prefix + 'account-lessons:' + id;
  const practiceKey = lesson => `${prefix}practice:${account?.id ?? 'guest'}:${lesson}`;
  const scoreKey = id => `${prefix}review-best:${id ?? 'guest'}`;
  const mergeScores = (...sources) => Object.fromEntries(quizIds.flatMap(id => {
    const values = sources.map(source => source?.[id]).filter(n => Number.isInteger(n) && n >= 0 && n <= 10);
    return values.length ? [[id, Math.max(...values)]] : [];
  }));
  const readScores = id => mergeScores(readJSON(scoreKey(id)));
  let confirmed = [];
  let confirmedScores = {};
  let scores = readScores(account?.id);
  let current = account ? validIds(readJSON(accountKey(account.id))) : guest;
  const listeners = new Set();
  let onlineSession = false;
  let requestState = null;
  let saving = null;
  let pending = false;
  let storageAvailable = true;

  function count() {
    const firstUnfinished = lessonIds.findIndex(id => !current.includes(id));
    return firstUnfinished < 0 ? lessonIds.length : firstUnfinished;
  }

  function hasPendingProgress() {
    return !!account && (current.some(id => lessonIds.includes(id) && !confirmed.includes(id))
      || newerScores(scores, confirmedScores));
  }

  const newerScores = (candidate, existing) => Object.entries(candidate).some(([id, value]) => value > (existing[id] ?? -1));

  function remember() {
    if (account) {
      const key = accountKey(account.id);
      current = union(current, validIds(readJSON(key)));
      storageAvailable = save(key, current);
    } else {
      guest = union(guest, validIds(readJSON(guestKey)));
      current = guest;
      storageAvailable = save(guestKey, guest);
    }
    if (quizIds.length) {
      scores = mergeScores(scores, readScores(account?.id));
      storageAvailable = save(scoreKey(account?.id), scores) && storageAvailable;
    }
  }

  function publish(reset = false) {
    for (const listener of listeners) listener(count(), reset);
  }

  function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  function snapshot() {
    return {
      account, onlineSession, pending, storageAvailable,
      hasGuestProgress: guest.length > 0 || Object.keys(readScores()).length > 0,
      hasGuestPreview: guest.includes(lessonIds[0]) && belongsToCourse(guest).length === 1 && !Object.keys(readScores()).length,
      hasProgress: current.length > 0 || Object.keys(scores).length > 0,
    };
  }

  function pendingGuestTransfer(identifier) {
    const transfer = readJSON(pendingCarryKey);
    return identifier && transfer?.identifier === identifier.toLowerCase() ? transfer : null;
  }

  function applySession(data, reset = false) {
    const previous = account?.id;
    account = data.account;
    onlineSession = true;
    confirmed = validIds(data.completed);
    confirmedScores = mergeScores(data.quizScores);
    if (account) {
      const cached = previous === account.id ? current : validIds(readJSON(accountKey(account.id)));
      const transfer = pendingGuestTransfer(account.username);
      current = union(union(confirmed, cached), belongsToCourse(validIds(transfer?.completed)));
      scores = mergeScores(confirmedScores, readScores(account.id), previous === account.id ? scores : null, transfer?.quizScores);
      if (transfer) save(pendingCarryKey, null);
      remember();
      save(identityKey, account);
    } else {
      save(identityKey, null);
      current = guest;
      scores = readScores();
    }
    pending = hasPendingProgress();
    publish(reset || previous !== account?.id);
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
        publish();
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
          const submitted = belongsToCourse(current);
          const submittedScores = scores;
          const result = await api('progress', { accountId: id, completed: submitted, quizScores: submittedScores });
          if (account?.id !== id) return;
          confirmed = validIds(result.completed);
          confirmedScores = mergeScores(result.quizScores);
          if (submitted.some(lesson => !confirmed.includes(lesson)) || newerScores(submittedScores, confirmedScores)) {
            throw new Error('Some activities are still waiting to sync.');
          }
          current = union(current, confirmed);
          scores = mergeScores(scores, confirmedScores);
          onlineSession = true;
          remember();
          pending = hasPendingProgress();
          publish();
        }
      } catch (error) {
        onlineSession = false;
        if (error.status === 401) await restore();
      } finally {
        saving = null;
        publish();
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
    publish();
    if (account) void sync();
  }

  function completeQuiz(id, score) {
    const next = mergeScores(scores, { [id]: score });
    if (!newerScores(next, scores)) return;
    scores = next;
    remember();
    pending = hasPendingProgress();
    publish();
    if (pending) void sync();
  }

  const exportProgress = () => ({ format: 'number-explorers-progress', courseId, completed: belongsToCourse(current),
    ...(quizIds.length ? { quizScores: scores } : {}) });

  function importProgress(payload) {
    if (payload?.format !== 'number-explorers-progress' || !Array.isArray(payload.completed)
      || (payload.courseId && payload.courseId !== courseId)) throw new Error('Wrong file');
    const imported = belongsToCourse(validIds(payload.completed));
    const importedScores = mergeScores(payload.quizScores);
    scores = mergeScores(scores, importedScores);
    current = union(current, imported);
    if (!account) guest = current;
    remember();
    pending = hasPendingProgress();
    if (pending) void sync();
    publish(true);
    return imported.length > 0 || Object.keys(importedScores).length > 0;
  }

  async function authenticate(mode, credentials, carry = false) {
    await requestState;
    const completed = carry ? belongsToCourse(guest) : [];
    const quizScores = carry ? readScores() : {};
    const identifier = (credentials.email ?? credentials.username)?.toLowerCase();
    const result = await api(mode, { ...credentials, completed, quizScores });
    if (mode === 'signup' && result.confirmationRequired && identifier) {
      if (carry) save(pendingCarryKey, { identifier, completed, quizScores });
      else if (pendingGuestTransfer(identifier)) save(pendingCarryKey, null);
    }
    if ('account' in result && !result.confirmationRequired) {
      if (['signin', 'signup'].includes(mode) && pendingGuestTransfer(identifier)) save(pendingCarryKey, null);
      applySession(result, true);
      if (pending) void sync();
    }
    return result;
  }

  async function signOut() {
    if (!account) return;
    const id = account.id;
    await saving;
    if (account?.id !== id) return;
    try {
      await api('signout', { accountId: id, completed: belongsToCourse(current), quizScores: scores });
      applySession({ account: null, completed: [] }, true);
    } catch (error) {
      if (error.status === 401) await restore();
      throw error;
    }
  }

  async function restoreAndSync() {
    await restore();
    await sync();
  }

  function start() {
    window.addEventListener('online', restoreAndSync);
    window.addEventListener('storage', event => {
      if (webApp && event.key === identityKey) {
        const identity = readJSON(identityKey);
        if (identity?.id !== account?.id) {
          account = identity;
          current = account ? validIds(readJSON(accountKey(account.id))) : guest;
          confirmed = [];
          confirmedScores = {};
          scores = readScores(account?.id);
          onlineSession = false;
          pending = hasPendingProgress();
          publish(true);
          void restoreAndSync();
        }
        return;
      }
      if (event.key === scoreKey(account?.id)) {
        const incoming = readScores(account?.id);
        if (!newerScores(incoming, scores)) return;
        scores = mergeScores(scores, incoming);
        pending = hasPendingProgress();
        publish();
        if (pending) void sync();
        return;
      }
      const key = account ? accountKey(account.id) : guestKey;
      if (!event.newValue || event.key !== key) return;
      const incoming = validIds(readJSON(key));
      if (incoming.every(id => current.includes(id))) return;
      current = union(current, incoming);
      if (!account) guest = current;
      remember();
      pending = hasPendingProgress();
      publish();
      if (pending) void sync();
    });
    void restore().then(sync);
  }

  return {
    count, complete, isComplete: lessonId => current.includes(lessonId),
    bestQuizScore: id => scores[id], completeQuiz,
    readPractice: lesson => readJSON(practiceKey(lesson)),
    savePractice: (lesson, value) => save(practiceKey(lesson), value),
    subscribe, start, snapshot, authenticate, signOut, restoreAndSync, exportProgress, importProgress,
  };
}
