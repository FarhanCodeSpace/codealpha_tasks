import { cn, getInitials, getUserColor } from '@/lib/utils';

interface AvatarProps {
  username: string;
  avatarUrl?: string;
  userId?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  xs: 'w-6 h-6 text-2xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-xl',
};

export function Avatar({ username, avatarUrl, userId, size = 'md', className }: AvatarProps) {
  const color = getUserColor(userId ?? username);
  const initials = getInitials(username);

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={username}
        className={cn(
          'rounded-full object-cover flex-shrink-0',
          sizeMap[size],
          className
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center flex-shrink-0',
        'font-semibold text-white select-none',
        sizeMap[size],
        className
      )}
      style={{ backgroundColor: color }}
      aria-label={username}
    >
      {initials}
    </div>
  );
}
