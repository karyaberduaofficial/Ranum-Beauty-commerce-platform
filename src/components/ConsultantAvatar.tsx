import React from 'react';

interface ConsultantAvatarProps {
  avatarKey: 'nadia' | 'alya' | 'salsabila' | 'intan';
  size?: number;
  className?: string;
}

const PORTRAIT_MAP: Record<ConsultantAvatarProps['avatarKey'], { src: string; alt: string }> = {
  nadia: {
    src: '/images/consultants/nadia.webp',
    alt: 'Potret profesional Nadia Putri Anindya — Beauty Consultant RANUM',
  },
  alya: {
    src: '/images/consultants/alya.webp',
    alt: 'Potret profesional Alya Maharani — Beauty Consultant RANUM',
  },
  salsabila: {
    src: '/images/consultants/salsabila.webp',
    alt: 'Potret profesional Salsabila Rahmawati — Beauty Consultant RANUM',
  },
  intan: {
    src: '/images/consultants/intan.webp',
    alt: 'Potret profesional Intan Permata Sari — Beauty Consultant RANUM',
  },
};

/**
 * Foto portrait studio realistis profesional untuk Beauty Consultant perempuan Indonesia RANUM.
 */
export const ConsultantAvatar: React.FC<ConsultantAvatarProps> = ({
  avatarKey,
  size = 76,
  className = '',
}) => {
  const info = PORTRAIT_MAP[avatarKey];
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
