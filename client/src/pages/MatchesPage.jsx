import { useEffect, useState } from "react";
import { Heart, LoaderCircle, Sparkles } from "lucide-react";
import { fetchMatches, getApiError } from "../services/api.js";

export default function MatchesPage() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchMatches()
      .then(setMatches)
      .catch((requestError) => setError(getApiError(requestError)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">The feeling is mutual</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Your matches</h1>
        <p className="mt-2 text-sm text-slate-500">Every good connection starts somewhere.</p>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center text-coral" role="status" aria-label="Loading matches">
          <LoaderCircle size={30} className="animate-spin" />
        </div>
      ) : error ? (
        <p role="alert" className="rounded-2xl border border-rose-100 bg-white p-6 text-sm text-rose-700">{error}</p>
      ) : matches.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map(({ id, profile }) => (
            <article key={id} className="group overflow-hidden rounded-[26px] border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="relative h-72 overflow-hidden">
                <img src={profile.photo} alt={profile.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute bottom-4 left-4 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                  <Heart size={12} className="mr-1 inline" fill="currentColor" /> Mutual match
                </span>
              </div>
              <div className="p-5">
                <h2 className="text-xl font-bold text-ink">{profile.name}, {profile.age}</h2>
                <p className="mt-1 text-sm text-slate-500">{profile.city}</p>
                <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">{profile.bio}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {profile.interests.slice(0, 3).map((interest) => (
                    <span key={interest} className="rounded-full bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600">{interest}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-[30px] border border-slate-200 bg-white px-8 text-center">
          <div className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] bg-violet-50 text-lilac">
            <Sparkles size={27} />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Your story starts with a swipe</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
            When you and someone else like each other, you&apos;ll find your match right here.
          </p>
        </div>
      )}
    </section>
  );
}
