import {
  readBrowserValue as read, readBrowserJSON as readJSON, writeBrowserJSON as save,
} from '../../integrations/browser-storage.js';

const originalMathsLessons = [
  'M01-L001', 'M01-L002', 'M01-L003', 'M02-L004', 'M02-L005', 'M02-L006', 'M02-L007',
];

export function createProgress(lessonIds, { api = null, courseId = 'grade-1-maths' } = {}) {
  const prefix = courseId === 'grade-1-maths' ? 'number-explorers:' : `number-explorers:${courseId}:`;
  const guestKey = prefix + 'guest-lessons';
  const identityKey = prefix + 'active-account';
  const webApp = Boolean(api);
  const validIds = values => Array.isArray(values)
    ? [...new Set(values.filter(id => typeof id === 'string' && /^[A-Z]\d{2}-L\d{3}$/.test(id)))]
    : [];
  const union = (a, b) => [...new Set([...a, ...b])];
  const oldCount = courseId === 'grade-1-maths'
    ? Number(read(prefix + 'maths-progress') ?? read(prefix + 'm01')) : 0;
  const legacyLessons = originalMathsLessons.slice(0, Number.isInteger(oldCount) ? Math.max(0, oldCount) : 0);
  let guest = validIds(readJSON(guestKey) ?? legacyLessons.filter(id => lessonIds.includes(id)));
  let account = webApp ? readJSON(identityKey) : null;
  const accountKey = id => prefix + 'account-lessons:' + id;
  let confirmed = [];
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
    return !!account && current.some(id => lessonIds.includes(id) && !confirmed.includes(id));
  }

  function remember() {
    if (account) {
      const key = accountKey(account.id);
      current = union(current, validIds(readJSON(key)));
      storageAvailable = save(key, current);
      save(identityKey, account);
    } else {
      guest = union(guest, validIds(readJSON(guestKey)));
      current = guest;
      storageAvailable = save(guestKey, guest);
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
      hasGuestProgress: guest.length > 0,
      hasProgress: current.length > 0,
    };
  }

  function applySession(data, reset = false) {
    const previous = account?.id;
    account = data.account;
    onlineSession = true;
    confirmed = validIds(data.completed);
    if (account) {
      const cached = previous === account.id ? current : validIds(readJSON(accountKey(account.id)));
      current = union(confirmed, cached);
      remember();
    } else {
      save(identityKey, null);
      current = guest;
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
          const result = await api('progress', { accountId: id, completed: current });
          if (account?.id !== id) return;
          confirmed = validIds(result.completed);
          current = union(current, confirmed);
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

  const exportProgress = () => ({ format: 'number-explorers-progress', completed: current });

  function importProgress(payload) {
    if (payload?.format !== 'number-explorers-progress' || !Array.isArray(payload.completed)) throw new Error('Wrong file');
    const imported = validIds(payload.completed).filter(id => lessonIds.includes(id));
    current = union(current, imported);
    if (!account) guest = current;
    remember();
    pending = hasPendingProgress();
    if (pending) void sync();
    publish(true);
    return imported.length > 0;
  }

  async function authenticate(mode, credentials, carry = false) {
    await requestState;
    const result = await api(mode, {
      ...credentials,
      completed: carry ? guest : [],
    });
    if ('account' in result && !result.confirmationRequired) {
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
      await api('signout', { accountId: id, completed: current });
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
    subscribe, start, snapshot, authenticate, signOut, restoreAndSync, exportProgress, importProgress,
  };
}
