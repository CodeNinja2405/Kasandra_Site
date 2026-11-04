# Kasandra · The Character Journey
By Unbroken Stuios.

A six-chapter scroll story follows the same fox from a monochrome pocket screen through a colour console, desktop, everyday apps, cinematic scenery, and a final reveal with the original rabbit and panda artwork. The sequence can be scrubbed, reversed, played, paused, or navigated by chapter.

The interactive workbench below the story uses the earlier hand-built SVG illustration to explain separation and rigging. The production ledger retains the supplied November 3, 2026 status. The animation is a presentation of the project vision. Image generation, receipts, gallery persistence, and spend enforcement require the separate backend described in OUTLINE.md.

## Run and package
Serve public with any static HTTP server. No installation or build is required. The standalone HTML embeds every asset and also works offline. Generate it with `python3 scripts/bundle.py <output.html>`. The only runtime assets are the three original project images, the stylesheet, and the script. There are no tracking scripts, web fonts, or external runtime dependencies.

## Accessibility and animation
Native scrolling drives one deterministic timeline. There is no wheel interception. The story has keyboard chapter controls, a range input, a skip link, and explicit playback controls. With reduced motion enabled, each chapter shows a composed still and the wave animation is disabled. Playback pauses on manual input, tab hiding, or leaving the rig viewport.

## Cloudflare Pages
Use a private GitHub repository, an empty build command, and public as the output directory. The supplied wrangler.toml also targets public. Configure owner-only Cloudflare Access for the custom domain and Pages production and preview hostnames before deploying private content. The separate .openai/hosting.json belongs to the private Sites review deployment.

## Original character assets
The final reveal uses the user's existing artwork without redrawing it.
- assets/fox.png — Cheerful Chibi Red Fox.png
- assets/rabbit.png — Waving chibi rabbit mascot.png
- assets/panda.png — Cheerful Panda Travel Mascot.png

The pixel variants are rendered in the browser from the same fox image. The cinematic chapter uses an illustrated landscape and parallax presentation. The chronology is a creative journey through visual styles.
