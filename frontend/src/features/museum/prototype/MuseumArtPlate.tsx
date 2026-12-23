import { useId } from 'react';
import type { MuseumArtVariant } from './museumPrototypeData';

interface MuseumArtPlateProps {
  variant: MuseumArtVariant;
  className?: string;
  label?: string;
  decorative?: boolean;
}

export function MuseumArtPlate({ variant, className, label, decorative = false }: MuseumArtPlateProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bgId = `art-bg-${uid}`;
  const glowId = `art-glow-${uid}`;
  const gridId = `art-grid-${uid}`;

  return (
    <svg
      className={className}
      viewBox="0 0 720 900"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : (label ?? 'ATLAS 原创抽象结构样张')}
      aria-hidden={decorative ? true : undefined}
      data-art-variant={variant}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="720" y2="900" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--museum-art-bg)" />
          <stop offset="1" stopColor="var(--museum-art-bg-alt)" />
        </linearGradient>
        <radialGradient id={glowId} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(520 220) rotate(132) scale(460 420)">
          <stop offset="0" stopColor="var(--museum-art-accent)" stopOpacity="0.32" />
          <stop offset="0.58" stopColor="var(--museum-art-accent-2)" stopOpacity="0.08" />
          <stop offset="1" stopColor="var(--museum-art-bg)" stopOpacity="0" />
        </radialGradient>
        <pattern id={gridId} width="48" height="48" patternUnits="userSpaceOnUse">
          <path d="M48 0H0V48" stroke="var(--museum-art-grid)" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width="720" height="900" fill={`url(#${bgId})`} />
      <rect width="720" height="900" fill={`url(#${gridId})`} />
      <rect width="720" height="900" fill={`url(#${glowId})`} />
      <rect x="24" y="24" width="672" height="852" stroke="var(--museum-art-line)" strokeWidth="1" opacity="0.7" />

      {variant === 'arch' ? (
        <g>
          <path
            d="M120 780V426C120 296 227 196 360 196C493 196 600 296 600 426V780Z"
            fill="var(--museum-art-accent)"
            fillOpacity="0.08"
            stroke="var(--museum-art-ink)"
            strokeWidth="2.4"
          />
          <path d="M180 780V442C180 332 260 256 360 256C460 256 540 332 540 442V780" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.72" />
          <path d="M240 780V458C240 368 293 316 360 316C427 316 480 368 480 458V780" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.5" />
          <path d="M300 780V474C300 405 327 376 360 376C393 376 420 405 420 474V780" stroke="var(--museum-art-accent)" strokeWidth="1.6" opacity="0.95" />
          <path d="M360 150V780" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="4 10" />
          <path d="M72 780H648M90 812H630" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.56" />
          <circle cx="510" cy="300" r="44" fill="var(--museum-art-accent)" fillOpacity="0.9" />
          <circle cx="510" cy="300" r="64" stroke="var(--museum-art-accent)" strokeWidth="1.2" opacity="0.55" />
          <path d="M98 110h44M120 88v44" stroke="var(--museum-art-ink)" strokeWidth="1.6" opacity="0.65" />
        </g>
      ) : null}

      {variant === 'strata' ? (
        <g>
          <path d="M36 316C170 262 276 362 404 318C520 278 606 292 684 260V420H36Z" fill="var(--museum-art-accent)" fillOpacity="0.16" />
          <path d="M36 420C190 370 312 458 454 410C555 376 624 398 684 374" stroke="var(--museum-art-ink)" strokeWidth="2.2" />
          <path d="M36 486C172 440 298 520 432 480C544 448 620 466 684 440" stroke="var(--museum-art-ink)" strokeWidth="1.5" opacity="0.72" />
          <path d="M36 552C198 502 304 580 464 536C562 510 628 520 684 500" stroke="var(--museum-art-accent-2)" strokeWidth="2" opacity="0.85" />
          <path d="M36 618C186 572 314 648 448 606C558 574 624 592 684 568" stroke="var(--museum-art-ink)" strokeWidth="1.3" opacity="0.58" />
          <path d="M36 684C204 640 328 704 474 666C566 642 630 652 684 634" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.42" />
          <path d="M170 196V760M360 164V780M548 190V756" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="3 12" />
          <circle cx="360" cy="278" r="68" fill="var(--museum-art-bg)" stroke="var(--museum-art-accent)" strokeWidth="1.8" />
          <circle cx="360" cy="278" r="30" fill="var(--museum-art-accent)" />
          <path d="M120 760h480" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.7" />
          <path d="M560 104v88M516 148h88" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.48" />
        </g>
      ) : null}

      {variant === 'tide' ? (
        <g>
          <circle cx="360" cy="390" r="172" fill="var(--museum-art-accent)" fillOpacity="0.12" stroke="var(--museum-art-ink)" strokeWidth="1.8" />
          <circle cx="360" cy="390" r="128" stroke="var(--museum-art-ink)" strokeWidth="1.3" opacity="0.7" />
          <circle cx="360" cy="390" r="82" stroke="var(--museum-art-accent)" strokeWidth="2" />
          <circle cx="360" cy="390" r="36" fill="var(--museum-art-accent)" />
          <path d="M50 572C122 506 196 638 268 572C340 506 414 638 486 572C558 506 622 620 670 570" stroke="var(--museum-art-ink)" strokeWidth="2.2" />
          <path d="M50 628C122 562 196 694 268 628C340 562 414 694 486 628C558 562 622 676 670 626" stroke="var(--museum-art-accent-2)" strokeWidth="1.8" opacity="0.8" />
          <path d="M50 684C122 618 196 750 268 684C340 618 414 750 486 684C558 618 622 732 670 682" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.55" />
          <path d="M50 740C122 674 196 806 268 740C340 674 414 806 486 740C558 674 622 788 670 738" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.34" />
          <path d="M360 122V760" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="2 12" />
          <path d="M76 170L76 254M76 170L160 170" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.55" />
        </g>
      ) : null}

      {variant === 'salt' ? (
        <g>
          <g stroke="var(--museum-art-line)" strokeWidth="1" opacity="0.65">
            <path d="M72 720L328 124M184 780L440 184M296 824L552 228M408 852L656 300" />
            <path d="M648 720L392 124M536 780L280 184M424 824L168 228M312 852L64 300" />
          </g>
          <circle cx="360" cy="436" r="186" fill="var(--museum-art-accent)" fillOpacity="0.08" stroke="var(--museum-art-accent)" strokeWidth="1.5" />
          <g fill="var(--museum-art-ink)">
            <circle cx="360" cy="436" r="34" />
            <circle cx="258" cy="404" r="15" opacity="0.8" />
            <circle cx="456" cy="402" r="19" opacity="0.8" />
            <circle cx="312" cy="330" r="11" opacity="0.65" />
            <circle cx="422" cy="334" r="12" opacity="0.65" />
            <circle cx="286" cy="508" r="13" opacity="0.72" />
            <circle cx="432" cy="506" r="10" opacity="0.72" />
            <circle cx="366" cy="562" r="8" opacity="0.6" />
            <circle cx="180" cy="300" r="7" opacity="0.45" />
            <circle cx="538" cy="320" r="9" opacity="0.45" />
            <circle cx="196" cy="596" r="8" opacity="0.42" />
            <circle cx="548" cy="584" r="7" opacity="0.42" />
            <circle cx="140" cy="438" r="6" opacity="0.38" />
            <circle cx="588" cy="452" r="8" opacity="0.38" />
          </g>
          <g stroke="var(--museum-art-accent)" strokeWidth="1.4" opacity="0.82">
            <path d="M360 196l112 64v128l-112 64-112-64V260Z" />
            <path d="M248 260l112 64 112-64M248 388l112 64 112-64M360 196v256" />
          </g>
          <path d="M98 130h56v56H98Z" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.5" />
        </g>
      ) : null}

      {variant === 'echo' ? (
        <g>
          <rect x="96" y="150" width="528" height="620" rx="264" stroke="var(--museum-art-ink)" strokeWidth="1.8" opacity="0.6" />
          <rect x="154" y="214" width="412" height="526" rx="206" stroke="var(--museum-art-ink)" strokeWidth="1.5" opacity="0.72" />
          <rect x="212" y="278" width="296" height="432" rx="148" stroke="var(--museum-art-accent)" strokeWidth="2" />
          <rect x="266" y="338" width="188" height="340" rx="94" fill="var(--museum-art-accent)" fillOpacity="0.14" stroke="var(--museum-art-ink)" strokeWidth="1.4" />
          <ellipse cx="360" cy="520" rx="52" ry="86" fill="var(--museum-art-accent)" />
          <ellipse cx="360" cy="520" rx="78" ry="118" stroke="var(--museum-art-accent)" strokeWidth="1.2" opacity="0.7" />
          <path d="M72 770H648M72 800H648" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.5" />
          <path d="M360 110V198M360 734V806" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="4 10" />
          <path d="M562 122v48M538 146h48" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.55" />
        </g>
      ) : null}

      {variant === 'fold' ? (
        <g>
          <path d="M48 742L360 150L672 742Z" fill="var(--museum-art-accent)" fillOpacity="0.12" stroke="var(--museum-art-ink)" strokeWidth="1.8" />
          <path d="M360 150V742" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.65" />
          <path d="M48 742H672" stroke="var(--museum-art-ink)" strokeWidth="1.6" opacity="0.75" />
          <path d="M126 742L360 296L594 742Z" fill="var(--museum-art-bg-alt)" fillOpacity="0.5" stroke="var(--museum-art-accent)" strokeWidth="1.8" />
          <path d="M208 742L360 430L512 742Z" fill="var(--museum-art-accent)" fillOpacity="0.2" stroke="var(--museum-art-ink)" strokeWidth="1.3" />
          <path d="M360 430V742" stroke="var(--museum-art-accent-2)" strokeWidth="1.6" opacity="0.8" />
          <path d="M84 250L210 112M636 250L510 112" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="4 10" />
          <circle cx="360" cy="240" r="32" stroke="var(--museum-art-accent)" strokeWidth="1.6" />
          <circle cx="360" cy="240" r="8" fill="var(--museum-art-accent)" />
          <path d="M100 696h520M100 712h520" stroke="var(--museum-art-ink)" strokeWidth="1" opacity="0.36" />
        </g>
      ) : null}

      {variant === 'aperture' ? (
        <g>
          <path d="M86 92L316 770H114C98 558 82 332 86 92Z" fill="var(--museum-art-accent)" fillOpacity="0.14" />
          <path d="M634 92L404 770H606C622 558 638 332 634 92Z" fill="var(--museum-art-accent-2)" fillOpacity="0.14" />
          <path d="M86 92L316 770M634 92L404 770" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.56" />
          <circle cx="360" cy="448" r="176" fill="var(--museum-art-bg)" stroke="var(--museum-art-ink)" strokeWidth="1.8" />
          <circle cx="360" cy="448" r="130" stroke="var(--museum-art-ink)" strokeWidth="1.2" opacity="0.6" />
          <circle cx="360" cy="448" r="84" stroke="var(--museum-art-accent)" strokeWidth="2" />
          <circle cx="360" cy="448" r="30" fill="var(--museum-art-accent)" />
          <path d="M72 770H648" stroke="var(--museum-art-ink)" strokeWidth="1.8" />
          <path d="M114 770C150 700 240 700 276 770M444 770C480 700 570 700 606 770" stroke="var(--museum-art-accent)" strokeWidth="1.4" opacity="0.7" />
          <path d="M360 92V250M360 646V770" stroke="var(--museum-art-line)" strokeWidth="1" strokeDasharray="3 12" />
          <path d="M310 188h100" stroke="var(--museum-art-ink)" strokeWidth="1.4" opacity="0.6" />
        </g>
      ) : null}

      <path d="M48 850H128" stroke="var(--museum-art-ink)" strokeWidth="1.6" opacity="0.72" />
      <circle cx="662" cy="842" r="8" fill="var(--museum-art-accent)" />
    </svg>
  );
}