import { NavLink, Navigate, Route, Routes } from "react-router-dom";
import { Heart, House, Sparkles, UsersRound } from "lucide-react";
import DiscoverPage from "./pages/DiscoverPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import MatchesPage from "./pages/MatchesPage.jsx";

const navigation = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/discover", label: "Discover", icon: Sparkles },
  { to: "/matches", label: "Matches", icon: Heart }
];

function Navigation() {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-8">
        <NavLink to="/discover" className="flex items-center gap-2.5" aria-label="Coy Discover">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-coral text-white shadow-lg shadow-rose-200/70">
            <Heart size={20} fill="currentColor" strokeWidth={2.2} />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-ink">coy<span className="text-coral">.</span></span>
        </NavLink>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold transition sm:px-4 ${
                  isActive
                    ? "bg-rose-50 text-coral"
                    : "text-slate-500 hover:bg-slate-50 hover:text-ink"
                }`
              }
            >
              <Icon size={17} strokeWidth={2.2} />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="hidden items-center gap-2 text-xs font-medium text-slate-400 sm:flex">
          <UsersRound size={15} />
          <span>Make a real connection</span>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <Navigation />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/matches" element={<MatchesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}
