import styles from '../../shared/styles/editorial.module.css';

interface MuseumPlateProps {
  variant: 'real' | 'virtual' | 'film' | 'music';
}

export function MuseumPlate({ variant }: MuseumPlateProps) {
  const label =
    variant === 'real'
      ? '真实场馆壳层视觉研究：抽象建筑立面与展陈轴线'
      : variant === 'virtual'
        ? '虚拟展馆壳层视觉研究：抽象网格与透视空间，代表用户策展'
        : variant === 'film'
          ? '影视展馆壳层视觉研究：抽象画幅与胶片齿孔'
          : '音乐展馆壳层视觉研究：抽象唱片纹路，非播放器界面';

  return (
    <svg className={styles.artSvg} viewBox="0 0 420 310" role="img" aria-label={label}>
      <defs>
        <pattern id={`plate-grid-${variant}`} width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M 26 0 L 0 0 0 26" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="0.8" />
        </pattern>
        <clipPath id={`plate-clip-${variant}`}>
          <rect x="10" y="10" width="400" height="290" rx="12" />
        </clipPath>
      </defs>

      <g clipPath={`url(#plate-clip-${variant})`}>
        <rect x="10" y="10" width="400" height="290" fill={`url(#plate-grid-${variant})`} />

        {variant === 'real' ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M54 252h312M70 252V112h280v140" />
            <path d="M210 46 70 112h280L210 46Z" />
            <path d="M100 112v140M144 112v140M188 112v140M232 112v140M276 112v140M320 112v140" strokeWidth="1" opacity="0.55" />
            <path d="M166 252v-62a44 44 0 0 1 88 0v62" />
            <path d="M150 96h120" strokeWidth="1" opacity="0.5" />
            <circle cx="210" cy="76" r="6" fill="currentColor" stroke="none" />
            <path d="M54 232h312M54 262h312" strokeWidth="1" opacity="0.28" />
          </g>
        ) : null}

        {variant === 'virtual' ? (
          <g fill="none">
            <g stroke="currentColor" strokeWidth="1.3" opacity="0.78">
              <path d="M210 42 360 118v128l-150 72-150-72V118L210 42Z" />
              <path d="M210 42v148m0 0 150-72M210 190 60 118m150 72v128" opacity="0.6" />
              <path d="M135 80l150 72M60 182l150 72M135 260l150-72M60 210l150 72" opacity="0.36" />
            </g>
            <g stroke="var(--world-accent)" strokeWidth="1.3">
              <circle cx="210" cy="170" r="26" />
              <circle cx="210" cy="170" r="6" fill="var(--world-accent)" stroke="none" />
              <path d="M334 56v22M323 67h22" />
            </g>
          </g>
        ) : null}

        {variant === 'film' ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.4">
            <rect x="64" y="86" width="292" height="144" rx="8" transform="rotate(-3 210 158)" />
            <path d="M104 78v152M316 69v152" transform="rotate(-3 210 158)" opacity="0.55" />
            <path d="M170 126 260 154 172 186v-60Z" />
            <g fill="currentColor" opacity="0.55" stroke="none">
              <rect x="88" y="112" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="88" y="134" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="88" y="156" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="88" y="178" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="88" y="200" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="320" y="94" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="320" y="116" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="320" y="138" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="320" y="160" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
              <rect x="320" y="182" width="12" height="6" rx="1.5" transform="rotate(-3 210 158)" />
            </g>
            <path d="M72 250h276" strokeWidth="1" opacity="0.35" />
          </g>
        ) : null}

        {variant === 'music' ? (
          <g fill="none" stroke="currentColor" strokeWidth="1.3">
            <circle cx="210" cy="156" r="114" opacity="0.42" />
            <circle cx="210" cy="156" r="94" opacity="0.5" />
            <circle cx="210" cy="156" r="74" opacity="0.55" />
            <circle cx="210" cy="156" r="54" opacity="0.62" />
            <circle cx="210" cy="156" r="34" opacity="0.72" />
            <circle cx="210" cy="156" r="16" fill="currentColor" opacity="0.85" />
            <path d="M46 156c28-54 46 54 72 0s48 54 72 0 46 54 72 0 46 54 68 0" strokeWidth="1.5" opacity="0.82" />
            <path d="M338 54v22M327 65h22" stroke="var(--world-accent)" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}
