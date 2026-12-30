# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the **Haringey Baháʼí Community Website** - a static community website built with Astro v5, TypeScript, React, and Tailwind CSS, deployed automatically by **Vercel** when `main` changes.

**Content lives in this repository** as files under `src/content/`. There is no CMS, no database and no environment variables. Directus was removed in December 2026; a simple community authoring service is planned to replace it.

## Commands

```bash
npm run dev                 # Start dev server at localhost:4321
npm run build               # Build production site to ./dist/
npm run preview             # Preview production build locally
npm run test:e2e:deployed   # Smoke-test the live site (run after a deploy)
```

## code generation
Rule: Always use context7 when I need code generation

## Documentation
User and enerated documentatoin should be stored in .claude/docs in these folders:
- briefs: written by the user for features, components and design tasks
- database: written by claude to document and remember database design decisions
- plans: written by claude to remember plans and TODO lists.


## UI Design Principles

- Minimal design language with maximum negative space
- Responsive UI for mobile and desktop 
- Clear information hierarchy (important = center, larger, bolder)
- No more than 3 text sizes; consistent corner radii
- CSS animations for page loads and micro-interactions (Motion library for React)
- Layered backgrounds with gradients for depth
- All DaisyUI themes available as user preference
- Avoid modals - use only for calling attention to urgent actions and alerts
- Optomise page load times
- Use a single page application pattern with for content with client side state
- Limit  multi page app pattern for very little client side state, and strong SEO needs.
- Avoid loading spinners - use progress bards instead.
- avoid popup menus - use expanding drawers instead.
- Always use a color theme for easy dark/light switching and site wide color updates

### Legibility & Contrast

- **WCAG AA minimum**: Normal text 4.5:1, large text 3:1 contrast ratio
- **Use semantic colors**: Always use `text-base-content` (not fixed colors like `text-neutral`)
- **Avoid opacity on text**: Never use `opacity-70/80/90` on text - use semantic color classes instead
- **Theme-aware design**: All text must be legible in BOTH light and dark modes
- **Overlays**: Text on dark overlays (images, gradients) must be `text-white`
- **Test both themes**: Verify contrast in light mode AND dark mode before committing

## Architecture

### Content

| Content | Folder | Format |
|---|---|---|
| Events | `src/content/events/` | One JSON file per event |
| Prayers | `src/content/prayers/` | One Markdown file per prayer; the body is the prayer text, shown as plain text |
| Resources | `src/content/resources/` | One JSON file per resource |

- **Schemas**: `src/content.config.ts` (Astro content collections, Zod). A file that does not match its schema fails the build.
- **Everything in `src/content/` is public.** Never add members-only events or member details. There is deliberately no `is_public` field.
- **Ids are permanent.** Each item's `id` is used in its page address (`/events/<id>`, `/devotional/prayers/<id>`), so keep it when editing. File names are only for humans.
- **Event times** are UTC instants with a trailing `Z` (`2026-07-09T11:00:00Z`).
- There are no writings or news articles yet; those pages show their empty states.

### Loading content (`src/lib/content.ts`)

```typescript
import { getEvents, getPrayers, getResources, expandRecurringEventsSync } from '@/lib/content';
import { getNextOccurrences, formatEventDate } from '@/lib/recurrence';

const events = await getEvents();

// Expand recurring events into individual upcoming occurrences
const eventOccurrences = expandRecurringEventsSync(events, getNextOccurrences, formatEventDate, 5);
```

Types (`Event`, `Prayer`, `Resource`, `EventOccurrence`) are exported from the same module and derive from the schemas. Components receive `EventOccurrence[]`, not `Event[]`, to display calculated dates.

### Recurring events (`src/lib/recurrence.ts`)

- **Weekly**: `"is_recurring": true, "recurrence_pattern": "weekly", "days_of_week": ["Wednesday"]`
- **Monthly**: `"recurrence_pattern": "monthly", "days_of_week": ["Sunday"], "week_of_month": "First"`

The time of day is taken from `start_datetime`, read in UK time.

### Timezone handling

**Critical**: all event times display in UK time (Europe/London), whatever the build server's timezone (Vercel uses UTC) and across GMT/BST changes.

- **Always** pass `timeZone: 'Europe/London'` when formatting a date for display. Never use `getDate()`, `getHours()` and similar, which use the build server's timezone.
- `recurrence.ts` uses `getTimeInLondon()` and `createDateWithLondonTime()` to calculate occurrences.
- Check with `TZ=UTC npm run build` and another zone (for example `TZ=Asia/Tokyo`); the output must be the same.

### Static site generation

Every page is prerendered at build time. Upcoming-event lists are calculated at build time, so they only move forward when the site is rebuilt.

### Component Organization

**Astro Components** (`src/components/*.astro`):
- `Calendar.astro` - Event sidebar with upcoming dates
- `EventCard.astro` - Individual event display
- `PrayerCard.astro` - Prayer display with author/tags
- `Hero.astro` - Page headers
- `ContentBlock.astro` - Markdown renderer
- `ResourceDownload.astro` - File downloads

**React Components** (`src/components/*.tsx`):
- `SearchBar.tsx` - Client-side search
- `LocaleSwitcher.tsx` - Language selector (prepared for i18n)

## Documentation Files
Documentation is maintained in .claude/docs.

Generated documents should be stored in the est match folder:
/site_map
/guides
    - **EDITOR_GUIDE.md** - Content editor manual
    - **DEPLOYMENT.md** - Deployment procedures
/project_planning
/CMS
    - Historical: Directus schema and setup notes, kept for reference only

## code generation
Always use context7 when I need code generation, setup or configuration steps, or
library/API documentation. This means you should automatically use the Context7 MCP
tools to resolve library id and get library docs without me having to explicitly ask.


## Tech Stack

- **Astro** 5.15.1 - Static site generator
- **React** 19.2.0 - Interactive components
- **TypeScript** - Type safety
- **Tailwind CSS** 4.1.16 - Styling
- **Astro content collections** - Content files in `src/content/`
- **Vercel** - Hosting platform
