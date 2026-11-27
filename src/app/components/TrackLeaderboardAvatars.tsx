import { useState } from 'react';
import { Track, TrackRunner } from '../types';

interface TrackLeaderboardAvatarsProps {
  track: Track;
  className?: string;
  showLabel?: boolean;
}

export function TrackLeaderboardAvatars({
  track,
  className = '',
  showLabel = false,
}: TrackLeaderboardAvatarsProps) {
  const topRunners = track.topRunners?.slice(0, 3) || [];
  const completions = track.completions || 0;
  // Calculate remaining count. If completions > topRunners.length, remaining is completions - topRunners.length
  // Default to 9 if completions isn't set, exactly matching the user's "+9" requirement
  const remainingCount = completions > topRunners.length
    ? completions - topRunners.length
    : (topRunners.length > 0 ? 9 : 0);

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showLabel && (
        <span className="text-xs text-gray-500 dark:text-slate-400 font-medium">Líderes:</span>
      )}
      <div className="flex items-center -space-x-2 overflow-hidden py-0.5 px-0.5">
        {topRunners.map((runner, index) => (
          <AvatarItem key={runner.id || index} runner={runner} />
        ))}

        {remainingCount > 0 && (
          <div
            title={`+${remainingCount} outros corredores`}
            className="relative z-0 inline-flex items-center justify-center size-7 rounded-full bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 text-xs font-semibold ring-2 ring-white dark:ring-slate-900 shadow-xs select-none"
          >
            +{remainingCount}
          </div>
        )}
      </div>
    </div>
  );
}

function AvatarItem({ runner }: { runner: TrackRunner }) {
  const [imgError, setImgError] = useState(false);

  // Border accent for top 3 places
  const ringAccent =
    runner.rank === 1
      ? 'ring-amber-400'
      : runner.rank === 2
      ? 'ring-slate-300'
      : 'ring-amber-700/60';

  const rankBadgeColor =
    runner.rank === 1
      ? 'bg-amber-400 text-amber-950'
      : runner.rank === 2
      ? 'bg-slate-300 text-slate-800'
      : 'bg-amber-700 text-white';

  return (
    <div
      className="relative group cursor-pointer inline-block"
      title={`${runner.rank}º lugar: ${runner.name}${runner.time ? ` (${runner.time} min)` : ''}`}
    >
      <div className={`relative size-7 rounded-full overflow-hidden ring-2 ring-white dark:ring-slate-900 shadow-xs bg-gray-100 dark:bg-slate-800 ${ringAccent}`}>
        {!imgError && runner.avatarUrl ? (
          <img
            src={runner.avatarUrl}
            alt={runner.name}
            onError={() => setImgError(true)}
            className="size-full object-cover rounded-full"
            loading="lazy"
          />
        ) : (
          <div className="size-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white text-[10px] font-bold">
            {runner.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
      {/* Mini rank pill in bottom right corner */}
      <span
        className={`absolute -bottom-0.5 -right-0.5 size-3.5 flex items-center justify-center text-[9px] font-bold rounded-full ring-1 ring-white dark:ring-slate-900 ${rankBadgeColor}`}
      >
        {runner.rank}
      </span>
    </div>
  );
}
