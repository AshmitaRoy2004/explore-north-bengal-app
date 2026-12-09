import { useMemo, useState } from 'react';
import { IndianRupee, Users, RefreshCw, Info, Wallet, TrendingUp } from 'lucide-react';
import { BUDGET_CATEGORIES, BUDGET_STYLES, STYLE_RATES } from '../data/engine';
import type { BudgetStyle } from '../data/engine';

const CAT_HINTS: Record<string, string> = {
  Transportation: 'Jeeps, taxis, bus and train fares',
  Fuel: 'Petrol/diesel if self-driving',
  Accommodation: 'Hotels, homestays, resorts',
  Food: 'Meals, tea, snacks',
  Sightseeing: 'Entry fees, viewpoint charges',
  Activities: 'Safaris, guides, adventure sports',
  Shopping: 'Tea, handicrafts, souvenirs',
  Miscellaneous: 'Tips, medicines, surprises',
};

const CAT_COLORS = ['#174D38', '#547E9A', '#A7C4A0', '#2f7a58', '#93b3c9', '#8ab081', '#40637c', '#d8e8de'];

export function Budget() {
  const [style, setStyle] = useState<BudgetStyle>('Standard');
  const [days, setDays] = useState(3);
  const [travellers, setTravellers] = useState(2);
  const [rates, setRates] = useState<Record<string, number>>(() => ({ ...STYLE_RATES.Standard }));

  const applyStyle = (s: BudgetStyle) => {
    setStyle(s);
    setRates({ ...STYLE_RATES[s] });
  };

  const perPersonDay = useMemo(() => Object.values(rates).reduce((a, b) => a + b, 0), [rates]);
  const perPerson = perPersonDay * days;
  const total = perPerson * travellers;
  const dailyTotal = perPersonDay * travellers;

  const maxCat = useMemo(() => Math.max(...Object.values(rates), 1), [rates]);
  const biggest = useMemo(() => Object.entries(rates).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '', [rates]);

  const setRate = (cat: string, v: number) => {
    setRates((r) => ({ ...r, [cat]: Math.max(0, Math.min(20000, v || 0)) }));
    setStyle('custom' as never);
  };

  const reset = () => {
    setRates({ ...STYLE_RATES[style === ('custom' as never) ? 'Standard' : style] });
    if (style === ('custom' as never)) setStyle('Standard');
  };

  const activeStyle: BudgetStyle | 'custom' = BUDGET_STYLES.includes(style as BudgetStyle) ? (style as BudgetStyle) : 'custom';

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="section-pad">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-mountain-500">Budget Calculator</p>
          <h1 className="mt-2 font-display text-4xl font-bold text-charcoal sm:text-5xl">What will your trip really cost?</h1>
          <p className="mt-3 text-charcoal/65">
            Start from a travel style, then fine-tune every category yourself. All rates are clearly labelled sample
            estimates — not live prices.
          </p>
        </div>

        {/* Trip setup */}
        <div className="glass mb-6 rounded-4xl p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr_auto]">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Wallet className="h-4 w-4 text-forest-600" /> Travel style</p>
              <div className="flex flex-wrap gap-2">
                {[...BUDGET_STYLES, 'custom' as const].map((s) => (
                  <button
                    key={s}
                    onClick={() => s !== 'custom' && applyStyle(s)}
                    className={`chip capitalize ${activeStyle === s ? 'chip-active' : 'chip-idle'} ${s === 'custom' ? 'cursor-default opacity-80' : ''}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-charcoal/50">
                {activeStyle === 'Budget' && 'Homestays, shared jeeps, local eateries.'}
                {activeStyle === 'Standard' && 'Comfortable hotels, private taxis, restaurant meals.'}
                {activeStyle === 'Premium' && 'Heritage stays, private car, fine dining.'}
                {activeStyle === 'custom' && 'Your own custom rates — edit any category below.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><TrendingUp className="h-4 w-4 text-forest-600" /> Days</span>
                <input type="number" min={1} max={14} value={days} onChange={(e) => setDays(Math.max(1, Math.min(14, Number(e.target.value) || 1)))} className="input" />
              </label>
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-charcoal"><Users className="h-4 w-4 text-forest-600" /> Travellers</span>
                <input type="number" min={1} max={12} value={travellers} onChange={(e) => setTravellers(Math.max(1, Math.min(12, Number(e.target.value) || 1)))} className="input" />
              </label>
            </div>
            <div className="flex items-end">
              <button onClick={reset} className="btn-secondary !py-2.5 text-sm"><RefreshCw className="h-4 w-4" /> Reset rates</button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          {/* Category editor */}
          <div className="clay p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-charcoal">Per-person, per-day rates</h2>
                <p className="text-xs text-charcoal/55">Sample estimates — type over any value to customise.</p>
              </div>
            </div>
            <div className="space-y-4">
              {BUDGET_CATEGORIES.map((cat, i) => (
                <div key={cat}>
                  <div className="flex items-center justify-between gap-3">
                    <label className="text-sm font-semibold text-charcoal" title={CAT_HINTS[cat]}>
                      {cat}
                      <span className="ml-2 hidden text-xs font-normal text-charcoal/45 sm:inline">{CAT_HINTS[cat]}</span>
                    </label>
                    <div className="relative w-32">
                      <IndianRupee className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal/40" />
                      <input
                        type="number" min={0} value={rates[cat]}
                        onChange={(e) => setRate(cat, Number(e.target.value))}
                        className="input !py-2 !pl-8 text-right text-sm font-bold"
                      />
                    </div>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-forest-50">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(rates[cat] / maxCat) * 100}%`, background: CAT_COLORS[i % CAT_COLORS.length] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-4xl bg-forest-600 p-7 text-white shadow-clay">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sage-300">Estimated total trip</p>
              <p className="mt-2 font-display text-4xl font-bold">₹{total.toLocaleString('en-IN')}</p>
              <p className="mt-1 text-xs text-white/65">Sample estimates · {days} days · {travellers} travellers</p>
              <div className="mt-5 space-y-2 border-t border-white/15 pt-4 text-sm">
                <div className="flex justify-between"><span className="text-white/75">Per person (whole trip)</span><span className="font-bold">₹{perPerson.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-white/75">Per person / day</span><span className="font-bold">₹{perPersonDay.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-white/75">Whole group / day</span><span className="font-bold">₹{dailyTotal.toLocaleString('en-IN')}</span></div>
              </div>
            </div>

            <div className="clay p-6">
              <p className="text-xs font-bold uppercase tracking-wide text-mountain-500">Category split</p>
              <div className="mt-4 flex h-3 overflow-hidden rounded-full">
                {BUDGET_CATEGORIES.map((cat, i) => (
                  <div key={cat} style={{ width: `${(rates[cat] / Math.max(1, perPersonDay)) * 100}%`, background: CAT_COLORS[i % CAT_COLORS.length] }} />
                ))}
              </div>
              <div className="mt-4 space-y-1.5">
                {BUDGET_CATEGORIES.map((cat, i) => (
                  <div key={cat} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-charcoal/70">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: CAT_COLORS[i % CAT_COLORS.length] }} />
                      {cat}
                    </span>
                    <span className="font-semibold text-charcoal">
                      ₹{rates[cat].toLocaleString('en-IN')} <span className="text-xs text-charcoal/45">({Math.round((rates[cat] / Math.max(1, perPersonDay)) * 100)}%)</span>
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 rounded-xl bg-forest-50 p-3 text-xs leading-relaxed text-forest-700">
                Your biggest line item is <strong>{biggest}</strong>. In the hills, accommodation and transport usually
                decide the budget — shared jeeps can cut transport costs by half.
              </p>
            </div>

            <p className="flex items-start gap-2 rounded-2xl bg-mountain-100/70 p-4 text-xs leading-relaxed text-mountain-600">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              Every figure here is a sample estimate for planning only. Actual prices vary by season and availability —
              confirm locally before you travel.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
