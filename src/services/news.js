import { getJSON } from './http.js';

const BASE = 'https://api.gdeltproject.org/api/v2/doc/doc';
const WINDOWS = new Set(['24h', '7d', '30d']);

export async function searchNews(topic, timespan = '7d', limit = 5) {
  const query = String(topic || '').trim().slice(0, 120);
  if (!query) return [];
  const params = new URLSearchParams({
    query,
    mode: 'ArtList',
    format: 'json',
    maxrecords: String(Math.min(10, Math.max(1, limit))),
    timespan: WINDOWS.has(timespan) ? timespan : '7d',
    sort: 'DateDesc'
  });
  const data = await getJSON(BASE + '?' + params, { maxBytes: 1_000_000 });
  return (Array.isArray(data.articles) ? data.articles : [])
    .filter((a) => a.title && a.url && /^https?:\/\//i.test(a.url))
    .slice(0, limit)
    .map((a) => ({
      title: String(a.title).slice(0, 240),
      url: a.url,
      domain: String(a.domain || new URL(a.url).hostname).slice(0, 100),
      date: a.seendate || a.datetime || ''
    }));
}
