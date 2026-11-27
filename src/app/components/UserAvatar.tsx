import { useState } from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  className?: string;
  fallbackTextClassName?: string;
}

export function UserAvatar({
  src,
  name,
  className = 'size-12',
  fallbackTextClassName = 'text-lg',
}: UserAvatarProps) {
  const [imgError, setImgError] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  return (
    <div
      className={`relative rounded-full overflow-hidden bg-white/20 shrink-0 ${className}`}
    >
      {!imgError && src ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className="size-full object-cover rounded-full"
        />
      ) : (
        <div
          className={`size-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-semibold select-none ${fallbackTextClassName}`}
        >
          {initials || 'R'}
        </div>
      )}
    </div>
  );
}
