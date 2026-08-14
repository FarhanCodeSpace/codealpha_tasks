import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Video } from 'lucide-react';
import { NexusLogo } from '@/components/ui/NexusLogo';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <NexusLogo size={56} className="mx-auto mb-8 opacity-60" />

        <div className="text-8xl font-bold text-surface-3 mb-4 select-none">404</div>
        <h1 className="text-2xl font-bold text-foreground mb-3">Page not found</h1>
        <p className="text-muted-foreground mb-10 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link to="/" className="btn-primary px-6">
            <Home size={16} />
            Go home
          </Link>
          <Link to="/dashboard" className="btn-secondary px-6">
            <Video size={16} />
            Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
