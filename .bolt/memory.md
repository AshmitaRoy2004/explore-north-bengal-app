# Project memory

## Product intent & audience

- **Explore North Bengal — Smart Local Travel Planner**: interactive travel-planning web app for North Bengal — destination guides, AI trip planner, route mapping, budget calculators.
- Audience: travelers planning trips to North Bengal (Darjeeling hills, Dooars, hidden gems, weekend getaways); likely Indian domestic tourists; content uses Indian context (districts, seasons, INR sample expenses).
- Positioning goal: feel like a premium travel-tech startup, not a generic template.

## Brand personality & voice

- Honest and transparent: "AI" planner is a labelled rules engine; unverified figures labelled "sample estimate"; demo weather explicitly "demo / not live data".
- Practical, encouraging, locally knowledgeable — Travel Assistant answers only from the destination database.

## Visual design & UX direction

- Design language: cinematic travel photography + glassmorphism/claymorphism + elegant typography + subtle 3D and immersive scrolling. Homepage glass/clay identity is a hard constraint — never redesign it from scratch.
- Built pages: Home (hero + glass search, 9 sections), Explore (26 destinations, search, district filter, 10 experience filters, hidden-gems toggle, favourites, detail pages), Destination pages (overview, getting-there, seasons, attractions, stays, food, expenses, nearby, OSM embed, weather), AI Trip Planner, Route Planner, Budget Calculator, My Trips, floating Travel Assistant.
- **Homepage hero (latest)**: full-screen cinematic background video (royalty-free Pexels aerial of misty Himalayas), autoplay/muted/looped, object-fit cover, responsive; dark gradient overlay preserves readability; previous static hero photo retained as poster/fallback; video streams (4K rendition available), playback safeguard on pause.
- Route Planner: Leaflet map, numbered pins, up to 6 stops, OSRM road routing with honest distance fallback.
- Trip Planner: results include "suggested visiting sequence" strip; itineraries visualised day-by-day.
- Weather: live Open-Meteo with clearly-labelled demo fallback panel + retry.
- Budget Calculator: 8 editable categories, 3 travel styles, live per-person/per-day totals.
- My Trips: expandable/downloadable/deletable saved itineraries + favourites, localStorage.
- Recurring bug patterns to watch: lucide-react icon imports, React hook ordering, non-existent Tailwind size classes.

## Decisions, constraints & rationale

- Enhancement-first: never rebuild from scratch; preserve existing routes, data, forms, APIs, components.
- Stack: Vite + React (JSX), Tailwind, lucide-react only; `@/` path alias (per `.bolt/prompt`).
- Maps/routing: Leaflet + OSM + OSRM; weather: Open-Meteo. No API keys so far. No heavy 3D libraries — prefer Leaflet/OSM over fake 3D geography.
- Hero video sourced royalty-free from Pexels; 4K-only rendition streams acceptably; poster image fallback for load failure/perf.
- Rules engine instead of real AI backend — deliberate honesty choice; all costs labelled sample estimates.
- No fake live data or invented route information.

## Open questions & assumptions

- No backend/accounts — localStorage persistence only; multi-device sync unaddressed.
- Destination database (26 destinations, 12 hidden gems) hardcoded; data sourcing/update cadence unclear.
- Hidden-gems editorial content (Dawaipani, Takdah, Bindu, Raimatang, Jhalong, Todey Tangta, Paren, Ahaldara, etc.) needs stories/photos sourcing.
- Whether user wants real AI integration, weather-reactive theming rollout, travel personality quiz, or interactive district map as next steps is unknown.