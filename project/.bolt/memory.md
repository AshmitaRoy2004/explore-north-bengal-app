# Project memory

## Product intent & audience

- **Explore North Bengal — Smart Local Travel Planner**: interactive travel-planning web app for North Bengal — destination guides, AI trip planner, route mapping, budget calculators.
- Audience: travelers planning trips to North Bengal (Darjeeling hills, Dooars, hidden gems, weekend getaways) looking for practical, budget-aware planning tools.
- Target users likely Indian domestic tourists; content references districts, Dooars, seasons, sample expenses in Indian context.

## Brand personality & voice

- Honest and transparent: the "AI" planner is a labelled rules engine, never claims a live AI connection; unverified figures are labelled "sample estimate"; demo weather is explicitly marked "demo / not live data".
- Practical, encouraging, locally knowledgeable — the Travel Assistant answers only from the destination database.

## Visual design & UX direction

- All pages built, type-check and production build pass; homepage design preserved unchanged (glassmorphism/claymorphism identity is a hard constraint). Pages: Home (Himalayan hero + glass search panel, 9 sections), Explore (26 destinations, search, district filter, 10 experience filters, hidden-gems toggle, favourite hearts, clickable cards → detail pages), Destination pages (overview, getting-there, seasonal guide, attractions, stays, food, expenses, nearby, OpenStreetMap embed, live weather via Open-Meteo), AI Trip Planner, Route Planner, Budget Calculator, My Trips, floating Travel Assistant chat.
- Route Planner: Leaflet map, numbered pins, up to 6 stops, OSRM real road routing with honest distance-estimate fallback, sample fuel cost.
- Trip Planner result includes a "suggested visiting sequence" strip (start point → numbered stops) so the plan reads as a driving order.
- Weather: live Open-Meteo with a clearly-labelled demo panel fallback (typical conditions, "not live data" marking, retry button).
- Budget Calculator: 8 editable categories, 3 travel styles, live per-person/per-day totals.
- My Trips: expandable/downloadable/deletable saved itineraries + favourites, persisted in localStorage.
- Watch for: icon import correctness (lucide-react), React hook ordering, non-existent Tailwind size classes — recurring bug patterns fixed during the build.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind CSS, lucide-react icons only; `@/` path alias for imports (per `.bolt/prompt`).
- Maps/routing: Leaflet + OpenStreetMap tiles + OSRM; weather: Open-Meteo. No API keys required so far.
- Rules engine for itinerary generation instead of a real AI backend — deliberate honesty choice.
- All costs are labelled sample estimates; no invented verified prices, hours, or schedules.
- Homepage visual identity must not be redesigned; improvements happen in-place on the existing codebase.

## Open questions & assumptions

- No user accounts/backend — all persistence is browser storage; multi-device sync is unaddressed.
- Destination database (26 destinations, 12 hidden gems) is hardcoded; update cadence and data sourcing for weather/costs are unclear.
- Whether the user wants real AI integration, maps/geocoding upgrades, or mobile app targets later is unknown.