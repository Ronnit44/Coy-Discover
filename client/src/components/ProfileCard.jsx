import { motion, useTransform } from "framer-motion";
import { MapPin } from "lucide-react";

export default function ProfileCard({ profile, onSwipe, disabled }) {
  const rotate = useTransform(onSwipe.x, [-180, 180], [-13, 13]);
  const likeOpacity = useTransform(onSwipe.x, [20, 120], [0, 1]);
  const passOpacity = useTransform(onSwipe.x, [-120, -20], [1, 0]);

  return (
    <motion.article
      drag={disabled ? false : "x"}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      style={{ x: onSwipe.x, rotate }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 110 || info.velocity.x > 650) onSwipe.action("like");
        else if (info.offset.x < -110 || info.velocity.x < -650) onSwipe.action("pass");
      }}
      className="profile-card absolute inset-0 overflow-hidden rounded-[30px] bg-white shadow-card sm:rounded-[34px]"
      aria-label={`${profile.name}, ${profile.age}`}
    >
      <img
        src={profile.photo}
        alt={`${profile.name}, ${profile.age}`}
        className="absolute inset-0 h-full w-full select-none object-cover"
        draggable="false"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/85" />

      <motion.div
        style={{ opacity: likeOpacity }}
        className="absolute left-6 top-8 rotate-[-12deg] rounded-lg border-[3px] border-emerald-300 px-4 py-1 text-3xl font-black uppercase tracking-widest text-emerald-200"
      >
        Like
      </motion.div>
      <motion.div
        style={{ opacity: passOpacity }}
        className="absolute right-6 top-8 rotate-[12deg] rounded-lg border-[3px] border-rose-300 px-4 py-1 text-3xl font-black uppercase tracking-widest text-rose-200"
      >
        Pass
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold backdrop-blur-md">
          <MapPin size={13} />
          {profile.city}
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {profile.name}{" "}<span className="ml-2 font-medium text-white/85">{profile.age}</span>
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-white/90 sm:text-base">{profile.bio}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {profile.interests.map((interest) => (
            <span
              key={interest}
              className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md"
            >
              {interest}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
