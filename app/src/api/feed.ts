import { api } from './client';
import { FeedItem, FeedCategory, EventItem } from '../types';

type RawFeed = { id: string; category: FeedCategory; title: string; snippet: string; body?: string; publishedAt: string };
type RawEvent = { id: string; title: string; venue: string; startsAt: string; endsAt: string | null };

function fmtDate(iso: string): string {
  const d = new Date(iso.includes('T') ? iso : iso.replace(' ', 'T') + 'Z');
  if (isNaN(d.getTime())) return iso;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${d.getFullYear()}`;
}

function toFeedItem(r: RawFeed): FeedItem {
  return {
    id: r.id,
    category: r.category,
    title: r.title,
    snippet: r.snippet,
    body: r.body || '',
    date: fmtDate(r.publishedAt),
  };
}

const TR_MONTHS = ['OCA','ŞUB','MAR','NİS','MAY','HAZ','TEM','AĞU','EYL','EKİ','KAS','ARA'];

function toEventItem(r: RawEvent): EventItem {
  const d = new Date(r.startsAt);
  const day = isNaN(d.getTime()) ? '?' : String(d.getDate());
  const month = isNaN(d.getTime()) ? '' : TR_MONTHS[d.getMonth()];
  const time = isNaN(d.getTime()) ? '' : `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  return { id: r.id, title: r.title, venue: r.venue, time, day, month };
}

export async function listFeed(category?: FeedCategory | 'Tümü', pageSize = 50): Promise<FeedItem[]> {
  const q = new URLSearchParams({ pageSize: String(pageSize) });
  if (category && category !== 'Tümü') q.set('category', category);
  const res = await api.get<{ items: RawFeed[] }>(`/feed-items?${q.toString()}`);
  return res.items.map(toFeedItem);
}

export async function getFeed(id: string): Promise<FeedItem> {
  const r = await api.get<RawFeed>(`/feed-items/${id}`);
  return toFeedItem(r);
}

export async function listEvents(opts: { upcoming?: boolean; limit?: number } = {}): Promise<EventItem[]> {
  const q = new URLSearchParams();
  if (opts.upcoming) q.set('upcoming', 'true');
  if (opts.limit) q.set('limit', String(opts.limit));
  const res = await api.get<{ items: RawEvent[] }>(`/events?${q.toString()}`);
  return res.items.map(toEventItem);
}
