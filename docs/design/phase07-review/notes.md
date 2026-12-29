# Phase 07 review notes

- Brave screenshots show the current public unavailable-data state. Atlas could not be reached from this environment, so live published stories, Cloudinary image delivery, natural image proportions and cross-route photograph navigation remain unverified in the browser. No fixture stories were shown publicly to conceal this limitation.
- The existing Trail schema stores a day count and freeform diary, but no day/chapter content or per-day photo order. The page preserves the diary and stored photo order; chronological chapters need a future Editorial Studio model.
- Journal Markdown accepts headings, quotations, lists, links and images. Inline images render only when their source matches a published Photo record; raw HTML is rendered as text. The editor's image-plus-italic-caption pattern is supported.
- Existing source fixtures marked `published: true` were written as placeholders. Public Trails and Journal queries now require published database records and distinguish an empty collection from a database outage.
- Brave also requests `/favicon.ico`, which currently returns 404. This is an existing shared-site asset issue outside Phase 07.
