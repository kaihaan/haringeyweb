# Haringey Baháʼí Community Website

A modern, static-first community website for the Haringey Baháʼí Community, built with Astro, TypeScript, React, and Tailwind CSS. This is Phase 1 (Fullstack POC) demonstrating the complete site layout with dummy content, ready for backend integration.

## Features

### Current Implementation (Phase 1 - POC)

- **Complete Site Layout**: All main pages with dummy content
- **Responsive Design**: Mobile-first design using Tailwind CSS
- **Component Library**: Reusable, well-documented components
- **Dynamic Routing**: Individual pages for events and prayers
- **Search Functionality**: Client-side search across all content
- **TypeScript**: Type-safe codebase throughout
- **Performance Optimized**: Static-first with fast page loads

### Pages Implemented

- **Home**: Welcome page with featured content and upcoming events
- **About**: Information about the Baháʼí Faith and its principles
- **Community Life**: Overview of core activities (study circles, devotionals, etc.)
- **Study & Deepening**: Study materials, Ruhi books, and sacred writings
- **Devotional Resources**: Prayers library with filtering
- **Events**: Event calendar with upcoming community events
- **News**: Blog/news articles
- **Contact**: Contact form and information
- **Search**: Site-wide search functionality

### Components

- `Hero`: Page headers with title, subtitle, and CTA
- `Calendar`: Event calendar with upcoming events list
- `EventCard`: Event display with date, time, location
- `PrayerCard`: Prayer display with author and tags
- `ResourceDownload`: Downloadable resources (PDFs, audio, video)
- `SearchBar`: Search input with results navigation
- `LocaleSwitcher`: Language selector (ready for i18n)
- `ContentBlock`: Markdown content renderer

## Project Structure

```
/
├── Brief/                  # Project brief and requirements
├── public/                 # Static assets
├── src/
│   ├── components/        # Reusable Astro and React components
│   │   ├── Calendar.astro
│   │   ├── ContentBlock.astro
│   │   ├── EventCard.astro
│   │   ├── Hero.astro
│   │   ├── LocaleSwitcher.tsx
│   │   ├── PrayerCard.astro
│   │   ├── ResourceDownload.astro
│   │   └── SearchBar.tsx
│   ├── content/           # Site content (see Content below)
│   │   ├── events/       # One JSON file per event
│   │   ├── prayers/      # One Markdown file per prayer
│   │   └── resources/    # One JSON file per resource
│   ├── content.config.ts  # Content schemas with Zod validation
│   ├── lib/               # Content loading, recurrence and calendar helpers
│   ├── layouts/           # Page layouts
│   │   └── BaseLayout.astro
│   ├── pages/             # Route pages
│   │   ├── about.astro
│   │   ├── community.astro
│   │   ├── contact.astro
│   │   ├── devotional.astro
│   │   ├── devotional/prayers/
│   │   │   ├── [id].astro      # Dynamic prayer pages
│   │   │   └── index.astro     # Prayer listing
│   │   ├── events.astro
│   │   ├── events/[id].astro   # Dynamic event pages
│   │   ├── index.astro
│   │   ├── news.astro
│   │   ├── search.astro
│   │   └── study.astro
│   └── styles/
│       └── global.css     # Global Tailwind styles
├── astro.config.mjs       # Astro configuration
├── CONTENT_STRUCTURE.md   # Content collections documentation
├── package.json
├── tailwind.config.js     # Tailwind configuration
└── tsconfig.json          # TypeScript configuration
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm run dev
   ```

   The site will be available at `http://localhost:4321/`

3. **Build for production**:
   ```bash
   npm run build
   ```

   The static site will be generated in `./dist/`

4. **Preview production build**:
   ```bash
   npm run preview
   ```

## Commands

| Command | Action |
|---------|--------|
| `npm install` | Install dependencies |
| `npm run dev` | Start dev server at `localhost:4321` |
| `npm run build` | Build production site to `./dist/` |
| `npm run preview` | Preview production build locally |
| `npm run astro ...` | Run Astro CLI commands |
| `npm run test:e2e:deployed` | Smoke-test the live site |

## Technology Stack

- **Framework**: [Astro](https://astro.build/) - Static-first framework
- **UI Library**: [React](https://react.dev/) - For interactive components
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS
- **Language**: [TypeScript](https://www.typescriptlang.org/) - Type safety
- **Content**: Files in `src/content/`, validated with Astro content collections
- **Hosting**: [Vercel](https://vercel.com/) - Frontend hosting with automatic deployments
- **Version Control**: Git

## Content

All content is kept as files in this repository under `src/content/`. There is no CMS and no database, and the site needs no environment variables to build.

| Content | Folder | Format |
|---------|--------|--------|
| Events | `src/content/events/` | One JSON file per event |
| Prayers | `src/content/prayers/` | One Markdown file per prayer; the prayer text is the body |
| Resources | `src/content/resources/` | One JSON file per resource |

To add or change content, add or edit a file and merge it to `main`; Vercel rebuilds the site. Each file is checked against the schemas in `src/content.config.ts` during the build, so a malformed file fails the build instead of publishing a broken page.

- Event times are written in UTC with a trailing `Z` (for example `2026-07-09T11:00:00Z`) and are always shown in UK time.
- Everything in `src/content/` is public. Do not add members-only material.

## Next Steps (Phase 3)

Future enhancements:

1. **Community authoring**
   - A simple service that lets community members add and edit events

2. **Additional Features**
   - Integrate Pagefind for site-wide search
   - Add multilingual support (i18n)
   - Configure Formspree for contact form
   - Set up analytics (Plausible/Fathom)

3. **Content Migration**
   - Import all existing prayers from markdown files
   - Migrate events and resources
   - Add role-based permissions (Editor, Reviewer, Admin)

## Contributing

This project follows the implementation plan outlined in `/Brief/Brief.md`.

## License

Copyright © 2025 Haringey Baháʼí Community. All rights reserved.

## Support

For questions or support, please contact: kaihaan@gmail.com
