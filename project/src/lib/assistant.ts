import { DESTINATIONS } from '../data/destinations';

interface Answer {
  text: string;
  suggestions: string[];
}

const OFFBEAT = DESTINATIONS.filter((d) => d.offbeat);
const DOOARSY = DESTINATIONS.filter((d) => d.tags.includes('Wildlife') || d.tags.includes('Forests'));

function findByName(q: string) {
  const lower = q.toLowerCase();
  return DESTINATIONS.find((d) => lower.includes(d.name.toLowerCase().split(' ')[0]));
}

function budgetAnswer(q: string): Answer {
  const days = Number(q.match(/(\d+)\s*(?:day|days)/)?.[1] ?? 3);
  const travellers = Number(q.match(/(\d+)\s*(?:people|persons|travellers|adults|pax)/)?.[1] ?? 2);
  const perDay = { Budget: 1800, Standard: 3400, Premium: 6300 };
  const total = perDay.Standard * days * travellers;
  return {
    text: `Here's a sample estimate for a ${days}-day Darjeeling-region trip for ${travellers} traveller${travellers > 1 ? 's' : ''} (clearly sample figures, not live prices):\n\n• Budget style: about ₹${(perDay.Budget * days * travellers).toLocaleString('en-IN')} total (₹${perDay.Budget}/person/day)\n• Standard style: about ₹${total.toLocaleString('en-IN')} total (₹${perDay.Standard}/person/day)\n• Premium style: about ₹${(perDay.Premium * days * travellers).toLocaleString('en-IN')} total (₹${perDay.Premium}/person/day)\n\nThat covers stay, food, local transport and sightseeing. Use the Budget Calculator page to fine-tune each category yourself.`,
    suggestions: ['Plan a 3-day budget trip', 'Suggest offbeat destinations', 'What is the best time to visit?'],
  };
}

export function getAssistantAnswer(question: string): Answer {
  const q = question.toLowerCase();

  if (/budget|cost|expensive|price|how much/.test(q)) {
    return budgetAnswer(q);
  }

  if (/offbeat|hidden|quiet|peaceful|less crowded|underrated/.test(q)) {
    const picks = OFFBEAT.slice(0, 5).map((d) => `• ${d.name} (${d.district}) — ${d.shortDescription}`);
    return {
      text: `Some of my favourite offbeat corners of North Bengal:\n\n${picks.join('\n')}\n\nAll twelve of my offbeat picks are in the Explore section — filter by "Peaceful Getaways" to browse them with photos and detail pages.`,
      suggestions: ['Tell me about Dawaipani', 'Plan a 3-day quiet trip', 'Places near Siliguri'],
    };
  }

  if (/dooars|safari|wildlife|jungle|forest trip|national park/.test(q) && /plan|trip|itinerary|day/.test(q)) {
    const days = Number(q.match(/(\d+)\s*(?:day|days)/)?.[1] ?? 3);
    return {
      text: `A classic ${days}-day Dooars plan (sample itinerary):\n\nDay 1 — Siliguri → Gorumara via Chalsa. Afternoon safari at Gorumara, night at Murti or a resort near Lataguri.\nDay 2 — Morning Jaldapara grasslands safari, then drive to Jayanti for the riverbed sunset under the Bhutan hills.\nDay 3 — Buxa forest trail or Rajabhatkhawa museum, then return via Alipurduar.\n\nSample budgets: roughly ₹2,000–5,000/night for resorts, ₹2,000–4,000 per jeep safari (forest-department rates vary). Parks close mid-June to mid-September — the November–February window is prime. Open the Route Planner and add Gorumara, Jayanti and Buxa to see the driving route.`,
      suggestions: ['Estimate a Dooars budget', 'Tell me about Raimatang', 'Best time for wildlife'],
    };
  }

  if (/near siliguri|around siliguri|weekend|day trip|quick/.test(q)) {
    return {
      text: `Great escapes within about 2–3 hours of Siliguri:\n\n• Kurseong (~1.5 hr) — tea estates, Dowhill forest, Eagle's Crag\n• Mahananda Sanctuary (~40 min) — forest walks on the city edge\n• Samsing & Suntalekhola (~2.5 hr) — orange orchards, suspension bridge, river camps\n• Jhalong & Bindu (~3 hr) — Jaldhaka riverside and the border dam\n\nAll work as overnight trips too — homestays in these spots run roughly ₹1,000–2,500 per night (sample).`,
      suggestions: ['Plan a Kurseong day trip', 'Tell me about Bindu', 'Suggest offbeat destinations'],
    };
  }

  const dest = findByName(q);
  if (dest) {
    return {
      text: `${dest.name} (${dest.district}) — ${dest.shortDescription}\n\nBest time: ${dest.bestTime}. Recommended duration: ${dest.duration}. Altitude ${dest.altitude}.\n\nGetting there: ${dest.access.road}\n\nTop things: ${dest.attractions.slice(0, 3).map((a) => a.name).join(', ')}.\n\nStay: ${dest.stay[0]?.note ?? 'homestays available'}. Open the destination page for the full guide, map, weather and nearby places.`,
      suggestions: [`Plan a trip to ${dest.name}`, 'Suggest offbeat destinations', 'Estimate a travel budget'],
    };
  }

  if (/best time|when to (go|visit)|season/.test(q)) {
    return {
      text: `North Bengal by season:\n\n• October–December — the finest window: clear Kanchenjunga views, crisp air, safaris open.\n• March–May — spring bloom, orchids, first-flush tea plucking; the second-best window.\n• June–September — monsoon: dramatic waterfalls and empty viewpoints, but landslide risk on hill roads and national parks close.\n\nPlan hill destinations for autumn/winter, and the Dooars plains for November–February.`,
      suggestions: ['Plan a winter trip', 'Suggest offbeat destinations', 'Plan a 3-day Dooars trip'],
    };
  }

  if (/plan|itinerary|trip/.test(q)) {
    return {
      text: `I can build a full day-wise itinerary in the Trip Planner — it factors your starting point, dates, travellers, budget and interests, and generates stays, food breaks, drive times and per-person costs (all sample estimates).\n\nTell me one thing to start: how many days do you have, and do you prefer mountains, tea gardens, forests or rivers?`,
      suggestions: ['3 days, mountains', '4 days, forests and wildlife', '2 days, peaceful tea villages'],
    };
  }

  if (/hello|hi|hey|namaskar/.test(q)) {
    return {
      text: `Khobranday! I'm your North Bengal travel companion. I know the hills, tea gardens, forests and rivers from Kurseong to the Dooars.\n\nAsk me for offbeat spots, sample budgets, season advice, or type "plan a 3-day trip" to get started.`,
      suggestions: ['Suggest offbeat destinations', 'Plan a 3-day Dooars trip', 'Best time to visit?'],
    };
  }

  return {
    text: `I'm focused on North Bengal travel, so I can help with destinations, sample budgets, routes, seasons and itineraries for the region. Try asking about a specific place (Bindu, Raimatang, Risheehat…), an offbeat shortlist, a Dooars plan, or a Darjeeling budget estimate.`,
    suggestions: ['Suggest offbeat destinations', 'Plan a 3-day Dooars trip', 'Estimate a Darjeeling budget'],
  };
}
