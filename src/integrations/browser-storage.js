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
