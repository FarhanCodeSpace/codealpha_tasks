import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LogOut,
  User,
  LayoutDashboard,
  Video,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'sonner';
import { NexusLogo } from '@/components/ui/NexusLogo';
import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function TopBar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      toast.success('Signed out successfully');
    } catch {
      toast.error('Sign out failed');
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 glass border-b border-border/50">
      <div className="max-w-7xl mx-auto h-full px-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <NexusLogo size={32} />
          <div className="flex flex-col">
            <span className="font-bold text-lg leading-none tracking-tight text-foreground flex items-center gap-1.5">
              Nexus
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 font-semibold">
                Hub
              </span>
            </span>
            <span className="text-[10px] font-medium text-muted-foreground tracking-wide mt-0.5">
              by <strong className="text-primary font-semibold">FarhanCodeSpace</strong>
            </span>
          </div>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <NavLink to="/dashboard" icon={<LayoutDashboard size={16} />}>
            Dashboard
          </NavLink>
        </nav>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen((v) => !v)}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg
                       hover:bg-surface-2 transition-colors duration-150"
            aria-label="User menu"
          >
            <Avatar
              username={user?.username ?? '?'}
              avatarUrl={user?.avatarUrl}
              size="sm"
            />
            <span className="hidden sm:block text-sm font-medium text-foreground">
              {user?.username}
            </span>
          </button>

          {isMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsMenuOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                className="absolute right-0 top-full mt-2 w-56 z-50
                           bg-card text-card-foreground rounded-xl border border-border/80 py-1.5 shadow-2xl overflow-hidden opacity-100"
              >
                <div className="px-4 py-3 border-b border-border/50 bg-surface-2/50">
                  <p className="text-sm font-semibold text-foreground">
                    {user?.username}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {user?.email}
                  </p>
                </div>
                <MenuItemLink
                  to="/profile"
                  icon={<User size={15} />}
                  onClick={() => setIsMenuOpen(false)}
                >
                  Profile
                </MenuItemLink>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                             text-destructive hover:bg-destructive/10
                             transition-colors duration-150 font-medium"
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function NavLink({
  to,
  icon,
  children,
}: {
  to: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium',
        'text-muted-foreground hover:text-foreground hover:bg-surface-2',
        'transition-all duration-150'
      )}
    >
      {icon}
      {children}
    </Link>
  );
}

function MenuItemLink({
  to,
  icon,
  children,
  onClick,
}: {
  to: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2.5 text-sm
                 text-foreground hover:bg-surface-2
                 transition-colors duration-150"
    >
      {icon}
      {children}
    </Link>
  );
}
