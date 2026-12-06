export async function localAccountApi(endpoint, data) {
  const options = { cache: 'no-store', credentials: 'same-origin' };
  if (data !== undefined) Object.assign(options, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const response = await fetch('./api/' + endpoint, options);
  if (!(response.headers.get('Content-Type') || '').includes('application/json')) {
    throw new Error('Accounts need the Number Explorers server.');
  }
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error || 'Please try again.');
    error.status = response.status;
    throw error;
  }
  return result;
}
