import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles, ArrowRight, ArrowLeft, RotateCcw, CalendarRange, MapPin, Mountain, CheckCircle2, Route,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import type { CategoryTag, Destination } from '../data/types';

interface QuizAnswers {
  landscape: 'ridges' | 'tea' | 'forests' | 'rivers' | '';
  pace: 'offbeat' | 'balanced' | 'active' | 'heritage' | '';
  group: 'solo' | 'couple' | 'family' | 'photo' | '';
  days: number;
  budgetTier: 'budget' | 'standard' | 'premium';
}

const INITIAL_ANSWERS: QuizAnswers = {
  landscape: '',
  pace: '',
  group: '',
  days: 3,
  budgetTier: 'standard',
};

interface Persona {
  title: string;
  subtitle: string;
  gradient: string;
  summary: string;
}

function getPersona(a: QuizAnswers): Persona {
  if (a.landscape === 'forests') {
    return {
      title: 'The Wild Dooars Tracker',
      subtitle: 'Sal forests, riverbeds & dawn watchtowers',
      gradient: 'from-forest-700 via-emerald-800 to-charcoal',
      summary: 'You come alive in dense sal canopies, misty riverbanks and wildlife corridors along the Bhutan foothills.',
    };
  }
  if (a.landscape === 'tea' || a.pace === 'offbeat') {
    return {
      title: 'The Mist & Tea Storyteller',
      subtitle: 'Quiet hamlets, heritage estates & morning chai',
      gradient: 'from-forest-600 via-mountain-600 to-forest-800',
      summary: 'You prefer unhurried village lanes, small homestays and terraced hillsides far from tourist traffic.',
    };
  }
  if (a.landscape === 'rivers') {
    return {
      title: 'The Valley & Cascade Seeker',
      subtitle: 'Jaldhaka streams, cardamom farms & forest bridges',
      gradient: 'from-mountain-600 via-teal-700 to-forest-800',
      summary: 'You love following turquoise mountain rivers where foothill forests meet border villages.',
    };
  }
  return {
    title: 'The Himalayan Ridge Wanderer',
    subtitle: 'High viewpoints, Kanchenjunga light & crisp trails',
    gradient: 'from-mountain-500 via-forest-700 to-charcoal',
    summary: 'You chase golden Himalayan sunrises, pine-lined ridges and sweeping mountain panoramas.',
  };
}

function scoreQuizDestinations(a: QuizAnswers): { dest: Destination; score: number; reason: string }[] {
  const desiredTags: CategoryTag[] = [];
  if (a.landscape === 'ridges') desiredTags.push('Mountains', 'Photography');
  if (a.landscape === 'tea') desiredTags.push('Tea Gardens', 'Peaceful Getaways');
  if (a.landscape === 'forests') desiredTags.push('Forests', 'Wildlife');
  if (a.landscape === 'rivers') desiredTags.push('Rivers', 'Waterfalls');

  if (a.pace === 'active') desiredTags.push('Trekking', 'Adventure');
  if (a.pace === 'heritage') desiredTags.push('Photography', 'Tea Gardens');
  if (a.pace === 'offbeat') desiredTags.push('Peaceful Getaways');
  if (a.group === 'photo') desiredTags.push('Photography');

  const scored = DESTINATIONS.filter((d) => d.id !== 'kurseong-popular').map((d) => {
    let score = 0;
    const matchedTags = desiredTags.filter((t) => d.tags.includes(t));
    score += matchedTags.length * 4;

    if (a.pace === 'offbeat' && d.offbeat) score += 6;
    if (a.pace === 'balanced' && !d.offbeat) score += 2;
    if (a.budgetTier === 'budget' && d.offbeat) score += 2;
    if (a.group === 'family' && !d.offbeat) score += 2;
    if (a.group === 'couple' && d.tags.includes('Peaceful Getaways')) score += 3;

    const reason =
      matchedTags.length > 0
        ? `Matches ${matchedTags.slice(0, 2).join(' & ')}${d.offbeat ? ' · Quiet hidden gem' : ''}`
        : d.shortDescription;

    return { dest: d, score, reason };
  });

  scored.sort((x, y) => y.score - x.score);
  return scored.slice(0, 3);
}

export function TravelPersonalityQuiz() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(INITIAL_ANSWERS);
  const [completed, setCompleted] = useState(false);

  const steps = [
    {
      eyebrow: 'Step 1 of 4 · Landscape',
      question: 'Which North Bengal scenery makes you reach for your camera first?',
      options: [
        { value: 'ridges', title: 'Snow Peaks & Ridges', desc: 'Kanchenjunga sunrises, high viewpoints and pine trails', emoji: '🏔️' },
        { value: 'tea', title: 'Misty Tea Slopes', desc: 'Colonial bungalows, organic tea estates and quiet hamlets', emoji: '🍃' },
        { value: 'forests', title: 'Sal Forests & Wildlife', desc: 'Dooars safaris, hornbills, rhinos and jungle watchtowers', emoji: '🐘' },
        { value: 'rivers', title: 'Rivers & Border Valleys', desc: 'Boulder streams, suspension bridges and cardamom hills', emoji: '🏞️' },
      ],
      selected: answers.landscape,
      onSelect: (v: string) => setAnswers((prev) => ({ ...prev, landscape: v as QuizAnswers['landscape'] })),
    },
    {
      eyebrow: 'Step 2 of 4 · Rhythm',
      question: 'What kind of travel pace feels right for this trip?',
      options: [
        { value: 'offbeat', title: 'Off-the-Map Quiet', desc: 'Ten-room villages, homestay kitchens and zero crowds', emoji: '🏡' },
        { value: 'balanced', title: 'Classic Icons + Comfort', desc: 'Iconic hill towns, toy trains and easy viewpoints', emoji: '🚂' },
        { value: 'active', title: 'Trails & Adventure', desc: 'Forest treks, ridge hikes and dawn drives', emoji: '🥾' },
        { value: 'heritage', title: 'Culture & Heritage', desc: 'Monasteries, old estates, markets and royal history', emoji: '🏛️' },
      ],
      selected: answers.pace,
      onSelect: (v: string) => setAnswers((prev) => ({ ...prev, pace: v as QuizAnswers['pace'] })),
    },
    {
      eyebrow: 'Step 3 of 4 · Companion',
      question: 'Who is joining this journey?',
      options: [
        { value: 'solo', title: 'Solo Explorer', desc: 'Flexible routes, shared jeeps and local hosts', emoji: '🎒' },
        { value: 'couple', title: 'Couple Getaway', desc: 'Scenic balconies, quiet stays and unhurried mornings', emoji: '🌅' },
        { value: 'family', title: 'Family or Group', desc: 'Smooth roads, comfortable stays and varied sightseeing', emoji: '👨‍👩‍👧‍👦' },
        { value: 'photo', title: 'Slow Photography', desc: 'Golden-hour ridges, fog and birding hotspots', emoji: '📷' },
      ],
      selected: answers.group,
      onSelect: (v: string) => setAnswers((prev) => ({ ...prev, group: v as QuizAnswers['group'] })),
    },
    {
      eyebrow: 'Step 4 of 4 · Duration & Style',
      question: 'How long are you travelling, and what budget style fits?',
      isConfigStep: true,
    },
  ];

  const recommendations = useMemo(() => scoreQuizDestinations(answers), [answers]);
  const persona = useMemo(() => getPersona(answers), [answers]);

  const canAdvance =
    step === 0
      ? Boolean(answers.landscape)
      : step === 1
        ? Boolean(answers.pace)
        : step === 2
          ? Boolean(answers.group)
          : true;

  const startPlanningFromQuiz = () => {
    const budgetMap = { budget: 12000, standard: 26000, premium: 48000 };
    const transportMap = {
      budget: 'Shared Jeep',
      standard: 'Private Car/Taxi',
      premium: 'Private Car/Taxi',
    };
    const interestSet = new Set<string>();
    recommendations.forEach((r) => r.dest.tags.slice(0, 2).forEach((t) => interestSet.add(t)));

    navigate('/planner', {
      state: {
        start: 'Siliguri',
        destinationIds: recommendations.map((r) => r.dest.id),
        interests: Array.from(interestSet),
        days: answers.days,
        travellers: answers.group === 'solo' ? 1 : answers.group === 'family' ? 4 : 2,
        budget: budgetMap[answers.budgetTier],
        transport: transportMap[answers.budgetTier],
        persona: persona.title,
        autoGenerate: true,
      },
    });
  };

  const resetQuiz = () => {
    setAnswers(INITIAL_ANSWERS);
    setStep(0);
    setCompleted(false);
  };

  if (completed) {
    return (
      <div className="space-y-6">
        <div className={`relative overflow-hidden rounded-5xl bg-gradient-to-br ${persona.gradient} p-7 text-white shadow-glass-lg sm:p-10`}>
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-sage-300/20 blur-3xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-sage-200 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" /> Your Travel Personality
              </span>
              <h3 className="mt-3 font-display text-3xl font-bold sm:text-5xl">{persona.title}</h3>
              <p className="mt-1 text-sm font-semibold text-sage-200">{persona.subtitle}</p>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">{persona.summary}</p>
            </div>
            <button onClick={resetQuiz} className="btn-ghost border border-white/25 !text-white hover:!bg-white/15">
              <RotateCcw className="h-4 w-4" /> Retake Quiz
            </button>
          </div>

          {/* Recommended Destinations */}
          <div className="relative mt-8 grid gap-5 md:grid-cols-3">
            {recommendations.map(({ dest, reason }, idx) => (
              <div
                key={dest.id}
                className="group overflow-hidden rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl transition-all hover:-translate-y-1"
              >
                <div className="relative h-40 overflow-hidden">
                  <img src={dest.image} alt={dest.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/20 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full bg-sage-300 px-2.5 py-0.5 text-[10px] font-bold text-forest-900">
                    #{idx + 1} Match
                  </span>
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="font-display text-xl font-bold text-white">{dest.name}</p>
                    <p className="flex items-center gap-1 text-[11px] text-white/80">
                      <MapPin className="h-3 w-3" /> {dest.district} · {dest.altitude}
                    </p>
                  </div>
                </div>
                <div className="p-4">
                  <p className="flex items-start gap-1.5 text-xs leading-relaxed text-white/85">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sage-300" />
                    {reason}
                  </p>
                  <Link
                    to={`/destination/${dest.id}`}
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sage-200 hover:text-white"
                  >
                    Read destination guide <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="relative mt-8 flex flex-wrap items-center gap-3">
            <button onClick={startPlanningFromQuiz} className="btn-secondary !bg-cream !text-forest-800 shadow-lg">
              <CalendarRange className="h-4 w-4" /> Start Planning This {answers.days}-Day Trip
            </button>
            <button
              onClick={() =>
                navigate('/route', {
                  state: { start: 'Siliguri', destinationIds: recommendations.map((r) => r.dest.id) },
                })
              }
              className="btn-ghost border border-white/25 !text-white hover:!bg-white/15"
            >
              <Route className="h-4 w-4" /> View Suggested Route on Map
            </button>
          </div>
        </div>
      </div>
    );
  }

  const current = steps[step];

  return (
    <div className="clay overflow-hidden p-6 sm:p-10">
      {/* Progress Bar */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-mountain-500">{current.eyebrow}</span>
        <div className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-forest-600' : i < step ? 'w-3 bg-sage-400' : 'w-3 bg-forest-100'
              }`}
            />
          ))}
        </div>
      </div>

      <h3 className="font-display text-2xl font-bold text-charcoal sm:text-3xl">{current.question}</h3>

      {current.isConfigStep ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-forest-100 bg-cream/60 p-5">
            <p className="text-sm font-bold text-charcoal">Trip duration</p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[2, 3, 4, 5].map((d) => (
                <button
                  key={d}
                  onClick={() => setAnswers((prev) => ({ ...prev, days: d }))}
                  className={`rounded-2xl py-3 text-sm font-bold transition-all ${
                    answers.days === d
                      ? 'bg-forest-600 text-white shadow-clay-sm'
                      : 'bg-white text-charcoal border border-forest-100 hover:border-sage-300'
                  }`}
                >
                  {d} Days
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-forest-100 bg-cream/60 p-5">
            <p className="text-sm font-bold text-charcoal">Comfort & travel style</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'budget', label: 'Budget', sub: 'Homestays' },
                  { id: 'standard', label: 'Standard', sub: 'Private cab' },
                  { id: 'premium', label: 'Comfort', sub: 'Heritage' },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  onClick={() => setAnswers((prev) => ({ ...prev, budgetTier: b.id }))}
                  className={`rounded-2xl p-3 text-left transition-all ${
                    answers.budgetTier === b.id
                      ? 'bg-forest-600 text-white shadow-clay-sm'
                      : 'bg-white text-charcoal border border-forest-100 hover:border-sage-300'
                  }`}
                >
                  <span className="block text-sm font-bold">{b.label}</span>
                  <span className={`block text-[11px] ${answers.budgetTier === b.id ? 'text-white/80' : 'text-charcoal/55'}`}>
                    {b.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {current.options?.map((opt) => {
            const active = current.selected === opt.value;
            return (
              <button
                key={opt.value}
                onClick={() => {
                  current.onSelect?.(opt.value);
                }}
                className={`group flex flex-col items-start rounded-3xl border p-5 text-left transition-all duration-300 ${
                  active
                    ? 'border-forest-600 bg-forest-600 text-white shadow-clay -translate-y-1'
                    : 'border-forest-100 bg-cream/40 text-charcoal hover:bg-white hover:shadow-clay-sm hover:-translate-y-0.5'
                }`}
              >
                <span className="text-3xl">{opt.emoji}</span>
                <p className="mt-3 font-display text-lg font-bold">{opt.title}</p>
                <p className={`mt-1 text-xs leading-relaxed ${active ? 'text-white/85' : 'text-charcoal/65'}`}>
                  {opt.desc}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between border-t border-forest-50 pt-5">
        <button
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          disabled={step === 0}
          className="btn-ghost disabled:opacity-35"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        {step < steps.length - 1 ? (
          <button
            onClick={() => setStep((s) => s + 1)}
            disabled={!canAdvance}
            className="btn-primary"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button onClick={() => setCompleted(true)} className="btn-primary">
            <Mountain className="h-4 w-4" /> Reveal My North Bengal Match
          </button>
        )}
      </div>
    </div>
  );
}
