import React from 'react';
import type { ConsultantAvatarKey } from '../types';

interface ConsultantAvatarProps {
  avatarKey: ConsultantAvatarKey;
  size?: number;
  className?: string;
}

const PORTRAIT_MAP: Record<ConsultantAvatarKey, { src: string; alt: string }> = {
  nadia: {
    src: '/images/consultants/nadia.webp',
    alt: 'Potret studio Nadia Putri Anindya — Beauty Consultant RANUM',
  },
  alya: {
    src: '/images/consultants/alya.webp',
    alt: 'Potret studio Alya Maharani — Beauty Consultant RANUM',
  },
  salsabila: {
    src: '/images/consultants/salsabila.webp',
    alt: 'Potret studio Salsabila Rahmawati — Beauty Consultant RANUM',
  },
  intan: {
    src: '/images/consultants/intan.webp',
    alt: 'Potret studio Intan Permata Sari — Beauty Consultant RANUM',
  },
  claire: {
    src: '/images/consultants/claire.webp',
    alt: 'Potret studio Claire Wijaya — Beauty Consultant RANUM',
  },
  zahra: {
    src: '/images/consultants/zahra.webp',
    alt: 'Potret studio Zahra Al-Habsyi — Beauty Consultant RANUM',
  },
  rahma: {
    src: '/images/consultants/rahma.webp',
    alt: 'Potret studio Rahma Kusumawati — Beauty Consultant RANUM',
  },
  farah: {
    src: '/images/consultants/farah.webp',
    alt: 'Potret studio Farah Nabila Putri — Beauty Consultant RANUM',
  },
  meilani: {
    src: '/images/consultants/meilani.webp',
    alt: 'Potret studio Meilani Santoso — Beauty Consultant RANUM',
  },
  tari: {
    src: '/images/consultants/tari.webp',
    alt: 'Potret studio Tari Larasati — Beauty Consultant RANUM',
  },
};

export const ConsultantAvatar: React.FC<ConsultantAvatarProps> = ({
  avatarKey,
  size = 76,
  className = '',
}) => {
  const info = PORTRAIT_MAP[avatarKey] ?? PORTRAIT_MAP.nadia;
  return (
    <img
      src={info.src}
      alt={info.alt}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      style={{ width: size, height: size }}
      className={`object-cover object-top ${className}`}
    />
  );
};
