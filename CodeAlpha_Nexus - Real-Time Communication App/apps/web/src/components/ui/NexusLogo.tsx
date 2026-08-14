interface NexusLogoProps {
  size?: number;
  className?: string;
}

export function NexusLogo({ size = 32, className }: NexusLogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className || ''}`} style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Nexus Logo"
      >
        <defs>
          <linearGradient id="nexus-grad-primary" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
          <linearGradient id="nexus-grad-accent" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <filter id="nexus-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Outer Orbital Ring with Pulse Dash */}
        <circle
          cx="20"
          cy="20"
          r="17.5"
          stroke="url(#nexus-grad-primary)"
          strokeWidth="1.5"
          strokeDasharray="8 4"
          opacity="0.75"
        />

        {/* Geometric Hexagonal Signal Core */}
        <path
          d="M20 5L33 12.5V27.5L20 35L7 27.5V12.5L20 5Z"
          stroke="url(#nexus-grad-primary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="rgba(6, 182, 212, 0.08)"
          filter="url(#nexus-glow)"
        />

        {/* Dynamic Connected Signal 'N' Lines */}
        <path
          d="M13 26V14L27 26V14"
          stroke="url(#nexus-grad-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Glowing Apex Nodes */}
        <circle cx="20" cy="5" r="2" fill="#38bdf8" />
        <circle cx="13" cy="14" r="2" fill="#06b6d4" />
        <circle cx="27" cy="14" r="2" fill="#3b82f6" />
        <circle cx="13" cy="26" r="2" fill="#8b5cf6" />
        <circle cx="27" cy="26" r="2" fill="#c084fc" />
      </svg>
    </div>
  );
}


