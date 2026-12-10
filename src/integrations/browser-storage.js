export function readBrowserValue(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeBrowserValue(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeBrowserValue(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Account confirmation still works if browser storage is unavailable.
  }
}

export function readBrowserJSON(key) {
  try {
    return JSON.parse(readBrowserValue(key));
  } catch {
    return null;
  }
}

export function writeBrowserJSON(key, value) {
  return writeBrowserValue(key, JSON.stringify(value));
}
