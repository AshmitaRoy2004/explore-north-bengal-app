import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapPin, Compass, Route, Heart, Menu, X, MessageCircleQuestion } from 'lucide-react';
import { useState } from 'react';

const LINKS = [
  { to: '/', label: 'Home', icon: MapPin },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/planner', label: 'AI Trip Planner', icon: Route },
  { to: '/route', label: 'Route Planner', icon: Compass },
  { to: '/trips', label: 'My Trips', icon: Heart },
];

export function Navbar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const solid = scrolled || pathname !== '/';

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${solid ? 'glass' : 'bg-transparent'}`}>
      <nav className="section-pad flex items-center justify-between py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest-600 text-white shadow-clay-sm">
            <MapPin className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className={`block font-display text-lg font-bold ${solid ? 'text-forest-700' : 'text-white'}`}>Explore North Bengal</span>
            <span className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${solid ? 'text-mountain-500' : 'text-white/70'}`}>Beyond the Ordinary</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {LINKS.map(({ to, label, icon: Icon }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all
                  ${active ? 'bg-forest-600 text-white shadow-clay-sm' : solid ? 'text-charcoal hover:bg-forest-50' : 'text-white hover:bg-white/15'}`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>

        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          className={`grid h-10 w-10 place-items-center rounded-2xl transition lg:hidden ${solid ? 'bg-white text-forest-700 shadow-clay-sm' : 'bg-white/15 text-white backdrop-blur'}`}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="glass mx-3 mb-3 rounded-3xl p-2 lg:hidden">
          {LINKS.map(({ to, label, icon: Icon }) => {
            const active = to === '/' ? pathname === '/' : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${active ? 'bg-forest-600 text-white' : 'text-charcoal'}`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}

export function AssistantBubble({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label="Open travel assistant"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-forest-600 px-5 py-3.5 text-white shadow-glass-lg transition hover:bg-forest-700 hover:-translate-y-0.5"
    >
      <MessageCircleQuestion className="h-5 w-5" />
      <span className="hidden sm:inline text-sm font-semibold">Ask me</span>
    </button>
  );
}

/** Scroll-reveal wrapper */
export function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('animate-fade-up');
          io.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`opacity-0 ${className}`} style={delay ? { animationDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}
