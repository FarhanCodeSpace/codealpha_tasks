import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Video,
  Users,
  FileText,
  Shield,
  Pen,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { NexusLogo } from '@/components/ui/NexusLogo';

const features = [
  {
    icon: <Video size={22} />,
    title: 'Crystal-Clear Video',
    description:
      'WebRTC-powered peer-to-peer video with intelligent grid layouts, active speaker detection, and screen sharing.',
  },
  {
    icon: <Users size={22} />,
    title: 'Real-Time Collaboration',
    description:
      'Live chat, presence indicators, and a shared collaborative whiteboard with multi-user cursor tracking.',
  },
  {
    icon: <FileText size={22} />,
    title: 'Secure File Sharing',
    description:
      'Drag-and-drop file transfers with AES-256-GCM encryption at rest and signed expiry download links.',
  },
  {
    icon: <Shield size={22} />,
    title: 'End-to-End Security',
    description:
      'DTLS-SRTP encrypted media streams, JWT authentication with token rotation, and rate-limited APIs.',
  },
  {
    icon: <Pen size={22} />,
    title: 'Collaborative Whiteboard',
    description:
      'Buttery-smooth freehand drawing with quadratic curve smoothing, shape tools, and real-time sync.',
  },
  {
    icon: <Zap size={22} />,
    title: 'Instant Rooms',
    description:
      'Create or join meetings in seconds with a 6-character room code. No download required.',
  },
];

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
};

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* ── Nav ───────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 glass border-b border-border/30">
        <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <NexusLogo size={28} />
            <span className="font-semibold text-lg">Nexus</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
            >
              Sign in
            </Link>
            <Link to="/signup" className="btn-primary text-sm px-4 py-2">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background glow */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                      w-[800px] h-[500px] rounded-full opacity-10 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, #06b6d4 0%, transparent 70%)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-4xl mx-auto text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                       glass border border-primary/30 text-primary text-sm font-medium mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Nexus Enterprise Real-Time Suite
          </motion.div>

          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
            Video conferencing
            <br />
            <span className="text-primary">reimagined</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Crystal-clear video calls, real-time collaboration, encrypted file sharing, and a
            shared whiteboard — all in one place.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/signup"
              className="btn-primary px-8 py-3.5 text-base shadow-glow-sm"
            >
              Start a meeting
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/login"
              className="btn-secondary px-8 py-3.5 text-base"
            >
              Sign in
            </Link>
          </div>
        </motion.div>

        {/* Hero mockup */}
        <motion.div
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="relative max-w-5xl mx-auto mt-16"
        >
          <div className="glass rounded-2xl border border-border/50 overflow-hidden shadow-glow-sm aspect-video
                          flex items-center justify-center bg-surface-1/40">
            <div className="grid grid-cols-2 gap-3 p-6 w-full h-full">
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                  className={`rounded-xl bg-surface-2 flex items-center justify-center
                              ${i === 0 ? 'ring-2 ring-primary animate-pulse-ring' : ''}`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-surface-3 flex items-center justify-center">
                      <Users size={20} className="text-muted-foreground" />
                    </div>
                    <div className="w-16 h-2 bg-surface-3 rounded-full" />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          {/* Control bar hint */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className={`w-10 h-10 rounded-full glass border border-border/50
                            flex items-center justify-center
                            ${i === 4 ? 'bg-destructive/20 border-destructive/30' : ''}`}
              >
                <div className={`w-4 h-4 rounded-sm bg-muted-foreground/40 ${i === 4 ? 'bg-destructive/60 rounded-full' : ''}`} />
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── Features ──────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything you need to collaborate
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Built for teams that demand speed, security, and a delightful experience.
            </p>
          </motion.div>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={item}
                className="card p-6 group"
              >
                <div
                  className="w-10 h-10 rounded-lg bg-primary/10 text-primary
                              flex items-center justify-center mb-4
                              group-hover:bg-primary/20 transition-colors duration-200"
                >
                  {f.icon}
                </div>
                <h3 className="text-base font-semibold text-foreground mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {f.description}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center glass rounded-2xl p-12
                     border border-primary/20 shadow-glow-sm"
        >
          <NexusLogo size={48} className="mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-foreground mb-4">
            Ready to connect?
          </h2>
          <p className="text-muted-foreground mb-8">
            Join Nexus today — free, open source, and built with care.
          </p>
          <Link to="/signup" className="btn-primary px-8 py-3.5 text-base shadow-glow-md">
            Create free account
            <ArrowRight size={18} />
          </Link>
        </motion.div>
      </section>

      {/* ── Footer ────────────────────────────────────────────── */}
      <footer className="border-t border-border/50 py-8 px-6 bg-surface-1/40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center
                        justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <NexusLogo size={20} />
            <span>
              Nexus Hub by <strong className="text-foreground font-semibold">FarhanCodeSpace</strong> · Real-Time Collaboration Platform
            </span>
          </div>
          <span>Enterprise Secure Video Suite · WebRTC & AES-256 Encrypted</span>
        </div>
      </footer>
    </div>
  );
}
