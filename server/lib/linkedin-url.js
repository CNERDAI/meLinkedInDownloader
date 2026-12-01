const postHosts = new Set(['linkedin.com', 'www.linkedin.com', 'm.linkedin.com']);
const shortHosts = new Set(['lnkd.in', 'www.lnkd.in']);

function parseLinkedInUrl(value) {
  if (typeof value !== 'string' || value.length > 2048) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    return postHosts.has(url.hostname) || shortHosts.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

export function directLinkedInUrl(value) {
  const url = parseLinkedInUrl(value);
  if (!url || !postHosts.has(url.hostname)) return null;
  const path = url.pathname.replace(/\/$/u, '');
  if (/^\/feed\/update\/urn:li:activity:[0-9]{1,24}$/u.test(path)) {
    return `https://www.linkedin.com${path}/`;
  }
  const post = path.match(/^\/posts\/[\w.%~-]+-([0-9]{1,24})-([\w-]{4})$/u);
  if (post) return `https://www.linkedin.com${path}`;
  return null;
}

export async function resolveLinkedInUrl(value, request = fetch) {
  let url = parseLinkedInUrl(value);
  for (let redirects = 0; url && redirects <= 4; redirects++) {
    const direct = directLinkedInUrl(url.href);
    if (direct) return direct;
    if (!shortHosts.has(url.hostname) || !/^\/(?:p\/)?[\w-]+\/?$/u.test(url.pathname) || redirects === 4) break;
    const response = await request(`${url.origin}${url.pathname}`, {
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    await response.body?.cancel();
    const location = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !location) break;
    url = parseLinkedInUrl(new URL(location, url).href);
  }
  return null;
}
