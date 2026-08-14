import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Save, Camera } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { api } from '@/lib/api';
import { Avatar } from '@/components/ui/Avatar';
import { toast } from 'sonner';
import type { User as UserType } from '@nexus/shared-types';

export function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [username, setUsername] = useState(user?.username ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const updates: { username?: string; avatarUrl?: string } = {};
      if (username !== user?.username) updates.username = username;
      if (avatarUrl !== user?.avatarUrl) updates.avatarUrl = avatarUrl || undefined;

      const res = await api.put<{ user: UserType }>('/auth/profile', updates);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 px-4 sm:px-6 py-8 max-w-2xl mx-auto w-full">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold text-foreground mb-8">Profile</h1>

        <div className="card p-8">
          {/* Avatar section */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 mb-8
                          pb-8 border-b border-border">
            <div className="relative">
              <Avatar
                username={user?.username ?? '?'}
                avatarUrl={user?.avatarUrl}
                userId={user?.id}
                size="xl"
              />
              <button
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full
                           bg-primary text-primary-foreground flex items-center justify-center
                           border-2 border-background hover:bg-primary-600 transition-colors"
                aria-label="Change avatar"
                type="button"
              >
                <Camera size={12} />
              </button>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">{user?.username}</h2>
              <p className="text-muted-foreground text-sm">{user?.email}</p>
              <p className="text-xs text-muted-foreground mt-2">
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label htmlFor="profile-username" className="flex items-center gap-2 text-sm font-medium text-foreground mb-1.5">
                <User size={14} />
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="nexus-input"
                minLength={2}
                maxLength={30}
                pattern="[a-zA-Z0-9_\-]+"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-1.5">
                <Mail size={14} />
                Email
              </label>
              <input
                type="email"
                value={user?.email ?? ''}
                disabled
                className="nexus-input opacity-50 cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1.5">Email cannot be changed</p>
            </div>

            <div>
              <label htmlFor="avatar-url" className="flex items-center gap-2 text-sm font-medium text-foreground mb-1.5">
                <Camera size={14} />
                Avatar URL <span className="text-muted-foreground font-normal">(optional)</span>
              </label>
              <input
                id="avatar-url"
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="nexus-input"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary px-6"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                ) : (
                  <>
                    <Save size={16} />
                    Save changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
