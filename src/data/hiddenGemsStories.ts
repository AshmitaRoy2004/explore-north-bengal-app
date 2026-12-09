export interface HiddenGemEditorialStory {
  id: string;
  editorialTag: string;
  headline: string;
  localStory: string;
  morningRitual: string;
  packSmart: string;
  nearestHub: string;
}

export const HIDDEN_GEM_STORIES: Record<string, HiddenGemEditorialStory> = {
  dawaipani: {
    id: 'dawaipani',
    editorialTag: 'Senchal Ridge · Opposite Darjeeling',
    headline: 'Where the mountain silence faces Kanchenjunga head-on',
    localStory:
      'Named after the old hill spring ("medicated water") that villagers once walked to from neighbouring ridges, Dawaipani sits across a deep forested valley from Darjeeling town. After dusk, while Darjeeling glitters like a distant amphitheatre of lights, this hamlet settles into woodsmoke, cardamom-scented air and total quiet.',
    morningRitual: 'Step onto a homestay terrace at 5:30 am with ginger-lemon tea as first light hits the Kanchenjunga massif.',
    packSmart: 'Carry warm fleece even in spring and keep cash handy — the nearest ATMs are down at Jorebunglow or Darjeeling.',
    nearestHub: 'Darjeeling (15 km) / Siliguri (~75 km)',
  },
  takdah: {
    id: 'takdah',
    editorialTag: 'Heritage Cantonment · Cedar & Orchids',
    headline: 'Colonial-era stone bungalows hidden inside a cedar forest',
    localStory:
      'Over a century ago, Takdah served as a quiet British cantonment and tea-planter retreat. Many of its pitched-roof stone bungalows still stand beneath towering cryptomeria pines, surrounded by the Rungli Rungliot tea slopes and one of the oldest orchid centres in the hills.',
    morningRitual: 'Walk the mist-draped cedar path from the heritage bungalows toward the Orchid Centre before the valley clouds lift.',
    packSmart: 'Book heritage rooms early in October–November; bring walking shoes with grip for mossy stone lanes.',
    nearestHub: 'Darjeeling (28 km) / Siliguri (~72 km)',
  },
  bindu: {
    id: 'bindu',
    editorialTag: 'Indo-Bhutan Border · Jaldhaka Valley',
    headline: 'Boulder beaches and cardamom hills at the last Indian village',
    localStory:
      'At the edge of Kalimpong district where the Jaldhaka river sweeps out of Bhutan, Bindu feels wonderfully unhurried. Families dry large black cardamom pods on stone courtyards, orange groves tint the winter hillsides, and the hydel dam bridge frames misty foothills on two countries at once.',
    morningRitual: 'Stroll beside the Jaldhaka boulder banks at dawn before taking a shared jeep back toward Jhalong.',
    packSmart: 'Carry valid photo ID near the border dam area and confirm shared-jeep timings from Chalsa or Malbazar.',
    nearestHub: 'Malbazar (~45 km) / Siliguri (~105 km)',
  },
  raimatang: {
    id: 'raimatang',
    editorialTag: 'Buxa Fringe · Eastern Dooars',
    headline: 'A wooden-stilt village beside a dry riverbed and sal forests',
    localStory:
      'Tucked inside the western edge of Buxa Tiger Reserve, Raimatang is reached by crossing shallow seasonal streams and forest tracks. Without big resorts or highway traffic, days here move to the rhythm of hornbill calls, tea-garden sirens and wide golden light along the Raimatang river bed.',
    morningRitual: 'Walk to the elevated riverbed watchpoint at sunrise when mist hangs low against the Bhutan foothills.',
    packSmart: 'Parks and forest fringes close mid-June to mid-September; carry mosquito repellent and binoculars.',
    nearestHub: 'Alipurduar (~45 km) / Kalchini (~22 km)',
  },
  jhalong: {
    id: 'jhalong',
    editorialTag: 'Riverside Sanctuary · Jaldhaka',
    headline: 'Kingfishers, river camps and forest trails beside the water',
    localStory:
      'Just downstream from Bindu, Jhalong hugs the bend of the Jaldhaka river where hill streams meet the Dooars plains. Birders gather on the bridge for fork-tails and whistling thrushes while nearby spice farms cure black cardamom over slow wood fires.',
    morningRitual: 'Sip hot Dooars leaf tea by the river camp while watching mist rise off the water toward Chapramari.',
    packSmart: 'Pack light binoculars for birding and keep warm layers for breezy evenings near the river.',
    nearestHub: 'Chalsa (~30 km) / Siliguri (~95 km)',
  },
  'todey-tangta': {
    id: 'todey-tangta',
    editorialTag: 'Neora Valley Fringe · Cardamom Country',
    headline: 'Cloud-forest twin hamlets where homestay kitchens are the heart',
    localStory:
      'Perched above the Neora Valley fringe near the Bhutan border, Todey and Tangta stay largely off standard Darjeeling circuits. Steep terraced farms grow cardamom and squash, prayer flags flutter beside tiny village gompas, and every meal is cooked fresh from the family garden.',
    morningRitual: 'Join your homestay host for a morning walk along the cardamom slopes overlooking the cloud forest.',
    packSmart: 'Mobile signal can be patchy; arrange your pickup driver from Lava or Malbazar in advance.',
    nearestHub: 'Lava (~15 km) / Kalimpong (~48 km)',
  },
  paren: {
    id: 'paren',
    editorialTag: 'Pine Ridge · Above Samsing',
    headline: 'Old sanatorium pines and sweeping valley lookouts',
    localStory:
      'Sitting quietly on a forested ridge above the Jaldhaka–Neora corridor, Paren was once known for its healing pine air. Today, its mossy trails, small cardamom plots and quiet wooden cottages offer one of the gentlest forest retreats between Kalimpong and Samsing.',
    morningRitual: 'Take an unhurried loop through the pine ridge before descending to Rocky Island for lunch.',
    packSmart: 'Best paired with Bindu, Jhalong or Suntalekhola in a 2–3 day slow circuit.',
    nearestHub: 'Samsing (~14 km) / Siliguri (~100 km)',
  },
  ahaldara: {
    id: 'ahaldara',
    editorialTag: '360° Ridge Summit · Above Latpanchar',
    headline: 'A wind-swept hilltop above the cinchona forests of Latpanchar',
    localStory:
      'Ahaldara crowns a narrow summit ridge above Latpanchar, famous among birders as a prime Rufous-necked Hornbill habitat. From the crest, the entire Teesta valley unfurls on one side while the snow wall of Kanchenjunga rises cleanly on clear mornings.',
    morningRitual: 'Climb to the summit viewpoint just before dawn for a 360-degree sunrise over the Teesta and Sikkim hills.',
    packSmart: 'Summits get windy and chilly after sunset — pack a windproof shell and a torch for early walks.',
    nearestHub: 'Latpanchar (~5 km) / Siliguri (~45 km)',
  },
  kurseong: {
    id: 'kurseong',
    editorialTag: 'Land of White Orchids · Tea & Toy Train',
    headline: 'Misty tea terraces where the toy train still whistles through town',
    localStory:
      'Lower and calmer than Darjeeling, Kurseong lets you walk straight from heritage bazaar lanes onto the biodynamic rows of Makaibari or into the mossy pine shadows of Dowhill.',
    morningRitual: 'Catch early light at Eagle’s Crag before a guided tea tasting at Makaibari.',
    packSmart: 'A light rain jacket helps year-round — Kurseong is famously misty even in dry months.',
    nearestHub: 'Siliguri (~32 km)',
  },
  tabokshi: {
    id: 'tabokshi',
    editorialTag: 'Rishi Valley · Kalimpong',
    headline: 'Terraced slopes and riverside quiet deep inside the Kalimpong hills',
    localStory:
      'Set off the main Silk Route highway, Tabokshi blends orange groves, river pools and warm Nepali-Lepcha village hospitality far from tour buses.',
    morningRitual: 'Walk down the stone village steps toward the valley stream with a flask of tea.',
    packSmart: 'Bring sturdy sandals or trail shoes for terraced footpaths.',
    nearestHub: 'Kalimpong (~28 km)',
  },
  suntalekhola: {
    id: 'suntalekhola',
    editorialTag: 'Orange Stream · Neora Gateway',
    headline: 'Cross a hanging bridge over an emerald stream into the foothills',
    localStory:
      'Named after the wild oranges that once grew along its banks, Suntalekhola marks the transition from the Dooars plains into the cool forests of Neora Valley.',
    morningRitual: 'Walk across the iconic suspension footbridge at sunrise when the stream mist glows.',
    packSmart: 'Forest-department entry permits are needed for deeper Neora Valley treks.',
    nearestHub: 'Samsing (~6 km) / Malbazar (~36 km)',
  },
  risheehat: {
    id: 'risheehat',
    editorialTag: 'Organic Tea Valley · West of Darjeeling',
    headline: 'A 19th-century organic tea valley far below the town crowds',
    localStory:
      'Tucked in a sun-warmed bowl west of Darjeeling, Risheehat produces prized organic first-flush teas and offers trail walks right through quiet pluckers’ villages.',
    morningRitual: 'Follow the tea-bush footpath at dawn as mist clears off the valley floor.',
    packSmart: 'Road descent is steep — allow extra drive time when heading back to NJP.',
    nearestHub: 'Darjeeling (~14 km)',
  },
};
