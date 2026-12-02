// In-flight GET count, for the page-loading overlay.
let pending = 0;
const listeners = new Set();
const track = (d) => { pending += d; listeners.forEach((fn) => fn()); };
export const getPending = () => pending;
export const subscribePending = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    ...options,
  });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson ? await res.json() : null;
  if (!res.ok) {
    throw new Error(data?.error || `request failed (${res.status})`);
  }
  return data;
}

export const http = {
  get: (path) => { track(1); return request(path).finally(() => track(-1)); },
  post: (path, body) => request(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: (path, body) => request(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: (path, body) => request(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  delete: (path) => request(path, { method: 'DELETE' }),
};
