/**
 * Site content
 *
 * Reads the content files under src/content/ (see src/content.config.ts for
 * their schemas) and returns them as plain objects for pages and components.
 *
 * Usage:
 * import { getEvents, getPrayers, getResources } from '@/lib/content';
 *
 * const events = await getEvents();
 */

import { getCollection, type CollectionEntry } from 'astro:content';

export type Event = CollectionEntry<'events'>['data'];

/** A prayer. `text` is the body of its Markdown file. */
export type Prayer = CollectionEntry<'prayers'>['data'] & { text: string };

export type Resource = CollectionEntry<'resources'>['data'];

/**
 * A longer piece of sacred writing. There are none yet, so there is no
 * collection for them; pages that list writings start from an empty list.
 */
export interface Writing {
  id: string;
  title: string;
  short_title: string;
  author: string;
  category: string;
  excerpt: string;
  text?: string;
  tags?: string[];
  language: string;
  external_link?: string;
}

/**
 * Expanded event occurrence with calculated date
 * Used for displaying individual occurrences of recurring events
 */
export interface EventOccurrence {
  event: Event;
  occurrence_date: Date;
  display_date: string;
}

// Collections come back in no guaranteed order, so each list is sorted by id
// to keep page output stable from one build to the next.

/** All events. Every event in src/content/events is public. */
export async function getEvents(): Promise<Event[]> {
  const entries = await getCollection('events');
  return entries.map((e) => e.data).sort((a, b) => a.id.localeCompare(b.id));
}

/** All prayers. */
export async function getPrayers(): Promise<Prayer[]> {
  const entries = await getCollection('prayers');
  return entries
    .map((e) => ({ ...e.data, text: (e.body ?? '').trim() }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

/** All resources. */
export async function getResources(): Promise<Resource[]> {
  const entries = await getCollection('resources');
  return entries.map((e) => e.data).sort((a, b) => a.id - b.id);
}

/**
 * Generate a snippet from prayer text for use as a display title
 * Takes the first few words (up to maxWords) from the prayer text
 *
 * @param text - The full prayer text
 * @param maxWords - Maximum number of words to include (default: 8)
 * @returns Snippet ending with "..." if truncated
 */
export function getPrayerSnippet(text: string, maxWords: number = 8): string {
  if (!text) return '';

  // Remove markdown formatting and extra whitespace
  const cleanText = text
    .replace(/[*_~`#]/g, '')  // Remove markdown chars
    .replace(/\s+/g, ' ')      // Normalize whitespace
    .trim();

  const words = cleanText.split(' ');

  if (words.length <= maxWords) {
    return cleanText;
  }

  return words.slice(0, maxWords).join(' ') + '...';
}

/**
 * Expand events into individual upcoming occurrences.
 *
 * Takes the recurrence functions as arguments so this module does not import
 * the recurrence module (which imports types from here).
 *
 * @param events - Events from getEvents()
 * @param getNextOccurrences - The getNextOccurrences function from recurrence module
 * @param formatEventDate - The formatEventDate function from recurrence module
 * @param occurrenceCount - Number of occurrences per recurring event (default 5)
 * @returns Array of event occurrences, sorted by date
 */
export function expandRecurringEventsSync(
  events: Event[],
  getNextOccurrences: (event: Event, count: number, fromDate: Date) => Date[],
  formatEventDate: (date: Date) => string,
  occurrenceCount: number = 5
): EventOccurrence[] {
  const occurrences: EventOccurrence[] = [];
  const now = new Date();

  for (const event of events) {
    if (event.is_recurring) {
      const dates = getNextOccurrences(event, occurrenceCount, now);

      for (const date of dates) {
        occurrences.push({
          event,
          occurrence_date: date,
          display_date: formatEventDate(date)
        });
      }
    } else {
      // For non-recurring events, just add if it's in the future
      const eventDate = new Date(event.start_datetime);
      if (eventDate > now) {
        occurrences.push({
          event,
          occurrence_date: eventDate,
          display_date: eventDate.toLocaleString('en-GB', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
          })
        });
      }
    }
  }

  // Sort by occurrence date
  return occurrences.sort((a, b) => a.occurrence_date.getTime() - b.occurrence_date.getTime());
}
