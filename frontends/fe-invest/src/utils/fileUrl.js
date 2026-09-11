import { getApiBase } from '../api/client';

function encodePathSegments(path) {
  return path
    .split('/')
    .map((segment) => {
      if (!segment) return segment;
      try {
        return encodeURIComponent(decodeURIComponent(segment));
      } catch {
        return encodeURIComponent(segment);
      }
    })
    .join('/');
}

/**
 * Turn a stored file path or API path into a browser-loadable URL.
 * Prefers same-origin paths in dev (Vite proxies /api and /uploads).
 */
export function resolveFileUrl(uri) {
  if (!uri || typeof uri !== 'string') return '';
  let path = uri.trim();
  if (!path) return '';

  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('blob:')) {
    return path;
  }

  if (path.startsWith('/uploads/')) {
    path = `/api/portail/file/${path.slice('/uploads/'.length)}`;
  } else if (!path.startsWith('/api/portail/file/') && !path.startsWith('/api/')) {
    path = `/api/portail/file/${path.replace(/^\//, '')}`;
  }

  path = encodePathSegments(path);

  if (import.meta.env.DEV) {
    return path;
  }

  const base = getApiBase().replace(/\/$/, '');
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function mediaUrl(uri) {
  return resolveFileUrl(uri);
}
