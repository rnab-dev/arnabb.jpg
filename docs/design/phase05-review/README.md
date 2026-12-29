# Phase 05 visual review

Run `npm run dev` from the repository root, then open `/work`, `/work/observations`, `/archive`, and `/photo/structure-2055` at `http://localhost:3000`.

The screenshots show the complete desktop and mobile pages. The archive supports search and filters; photograph pages support adjacent navigation and fullscreen inspection.

The local MongoDB Atlas connection was unavailable during capture, so these screenshots use the existing published static photo fallback (18 photographs). Live database content should be reviewed when the connection is restored. The production build compiled and passed TypeScript, then failed while prerendering the existing `/journal` route after repeated database timeouts.
