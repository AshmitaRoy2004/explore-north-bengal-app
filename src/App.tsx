import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar, AssistantBubble } from './components/Navbar';
import { Assistant } from './components/Assistant';
import { Home } from './pages/Home';
import { Explore } from './pages/Explore';
import { DestinationDetail } from './pages/DestinationDetail';
import { Planner } from './pages/Planner';
import { RoutePage } from './pages/RoutePage';
import { Budget } from './pages/Budget';
import { MyTrips } from './pages/MyTrips';
import { useState } from 'react';
import { ScrollToTop } from './components/ScrollToTop';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <div key={location.pathname} className="animate-page-enter">
      <Routes location={location}>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/destination/:id" element={<DestinationDetail />} />
        <Route path="/planner" element={<Planner />} />
        <Route path="/route" element={<RoutePage />} />
        <Route path="/budget" element={<Budget />} />
        <Route path="/trips" element={<MyTrips />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  );
}

export default function App() {
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-cream">
        <Navbar />
        <main>
          <AnimatedRoutes />
        </main>
        <AssistantBubble onClick={() => setAssistantOpen(true)} />
        <Assistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />
      </div>
    </BrowserRouter>
  );
}
