
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, useMotionValue } from "framer-motion";
import { Heart, LoaderCircle, RotateCw, X } from "lucide-react";
import MatchModal from "../components/MatchModal.jsx";
import ProfileCard from "../components/ProfileCard.jsx";
import { fetchFeed, getApiError, submitSwipe } from "../services/api.js";

function LoadingCard() {
  return (
    <div className="absolute inset-0 animate-pulse overflow-hidden rounded-[30px] bg-white shadow-card sm:rounded-[34px]">
      <div className="h-full w-full bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100" />
      <div className="absolute inset-x-6 bottom-7 space-y-3">
        <div className="h-4 w-24 rounded bg-white/70" />
        <div className="h-8 w-48 rounded bg-white/80" />
        <div className="h-4 w-full rounded bg-white/60" />
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [match, setMatch] = useState(null);

  const lock = useRef(false);
  const dragX = useMotionValue(0);

  // Fetch available profiles from the backend.
  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchFeed();
      setProfiles(data);
      return true;
    } catch (requestError) {
      setError(getApiError(requestError));
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleSwipe = useCallback(
    async (action) => {
      if (lock.current || !profiles[0]) return;

      lock.current = true;
      setSubmitting(true);
      setError("");

      const profile = profiles[0];
      const distance = Math.max(window.innerWidth, 900);
      const destination = action === "like" ? distance : -distance;

      try {
        const animation = animate(dragX, destination, {
          duration: 0.35,
          ease: "easeOut",
        });

        const [result] = await Promise.all([
          submitSwipe(profile.id, action),
          animation.finished,
        ]);
        setProfiles((current) =>
          current.filter((item) => item.id !== profile.id)
        );
        dragX.set(0);
        if (result.matched) {
          setMatch(result.match);
        }
      } catch (requestError) {
        if (requestError.response?.status === 409) {
          const refreshed = await loadFeed();

          if (refreshed) {
            dragX.set(0);
          } else {
            await animate(dragX, 0, {
              duration: 0.3,
              ease: "easeOut",
            }).finished;
          }
        } else {
          await animate(dragX, 0, {
            duration: 0.3,
            ease: "easeOut",
          }).finished;

          setError(getApiError(requestError));
        }
      } finally {
        lock.current = false;
        setSubmitting(false);
      }
    },
    [profiles, dragX, loadFeed]
  );

  const currentProfile = profiles[0];

  return (
    <section className="mx-auto max-w-5xl">
      {/* Page heading */}
      <div className="mb-4 flex flex-col justify-between gap-3 sm:mb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-coral">
            Your next hello
          </p>

          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Discover
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            A little curiosity can go a long way.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-500 sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {profiles.length}{" "}
          {profiles.length === 1 ? "person" : "people"} to discover
        </div>
      </div>
      <div className="flex flex-col items-center">
        <div className="relative h-[clamp(320px,48dvh,520px)] w-full max-w-[410px] sm:h-[min(62vh,600px)]">
          {loading ? (
            <LoadingCard />
          ) : error && !currentProfile ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[30px] border border-slate-200 bg-white p-8 text-center shadow-card">
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-coral">
                <RotateCw size={22} />
              </div>

              <h2 className="text-xl font-bold">
                Couldn&apos;t load profiles
              </h2>

              <p
                role="alert"
                className="mt-2 text-sm leading-6 text-slate-500"
              >
                {error}
              </p>

              <button
                type="button"
                onClick={loadFeed}
                className="mt-5 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-slate-700"
              >
                Try again
              </button>
            </div>
          ) : currentProfile ? (
            <>
              {profiles[1] && (
                <div className="absolute inset-0 translate-y-3 scale-[0.96] rounded-[30px] bg-white shadow-md sm:rounded-[34px]" />
              )}
              <ProfileCard
                key={currentProfile.id}
                profile={currentProfile}
                disabled={submitting}
                onSwipe={{
                  x: dragX,
                  action: handleSwipe,
                }}
              />
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[30px] border border-slate-200 bg-white px-8 text-center shadow-card sm:rounded-[34px]">
              <div className="mb-5 grid h-16 w-16 place-items-center rounded-[22px] bg-rose-50 text-coral">
                <Heart size={29} />
              </div>

              <h2 className="text-2xl font-extrabold tracking-tight">
                You&apos;re all caught up
              </h2>

              <p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">
                You&apos;ve met everyone in today&apos;s discovery list.
                Check back soon for new faces.
              </p>
            </div>
          )}
        </div>

        {currentProfile && !loading && (
          <div className="mt-3 flex items-center gap-5 sm:mt-6">
            <button
              type="button"
              onClick={() => handleSwipe("pass")}
              disabled={submitting}
              aria-label="Pass on profile"
              className="grid h-14 w-14 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition hover:-translate-y-1 hover:border-rose-200 hover:text-rose-500 disabled:opacity-50 sm:h-16 sm:w-16"
            >
              <X size={26} strokeWidth={2.7} />
            </button>

            <button
              type="button"
              onClick={() => handleSwipe("like")}
              disabled={submitting}
              aria-label="Like profile"
              className="grid h-[68px] w-[68px] place-items-center rounded-full bg-coral text-white shadow-lg shadow-rose-200 transition hover:-translate-y-1 hover:bg-rose-500 disabled:opacity-50 sm:h-[76px] sm:w-[76px]"
            >
              {submitting ? (
                <LoaderCircle
                  size={28}
                  className="animate-spin"
                />
              ) : (
                <Heart
                  size={29}
                  fill="currentColor"
                />
              )}
            </button>
          </div>
        )}
        {error && currentProfile && (
          <p
            role="alert"
            className="mt-4 rounded-xl bg-rose-50 px-4 py-2 text-center text-sm font-medium text-rose-700"
          >
            {error}
          </p>
        )}
        {currentProfile && (
          <p className="mt-4 text-xs font-medium text-slate-400">
            Drag right to like · left to pass
          </p>
        )}
      </div>
      <MatchModal
        match={match}
        onClose={() => setMatch(null)}
      />
    </section>
  );
}
