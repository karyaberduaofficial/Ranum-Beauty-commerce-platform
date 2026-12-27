import React from 'react';

interface ConsultantAvatarProps {
  avatarKey: 'nadia' | 'alya' | 'salsabila' | 'intan';
  size?: number;
  className?: string;
}

/**
 * Empat profil ilustrasi editorial perempuan Indonesia yang berbeda satu sama lain
 * (variasi bentuk wajah, rona kulit, gaya rambut, dan hijab natural).
 * Pada tahap operasional penuh, foto staf aktual dipasang setelah persetujuan tertulis.
 */
export const ConsultantAvatar: React.FC<ConsultantAvatarProps> = ({
  avatarKey,
  size = 76,
  className = '',
}) => {
  if (avatarKey === 'nadia') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className={className}
        role="img"
        aria-label="Potret profil Nadia Putri Anindya"
      >
        <defs>
          <linearGradient id="bgNadia" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F2E7DB" />
            <stop offset="100%" stopColor="#E1CFC0" />
          </linearGradient>
          <linearGradient id="hijabNadia" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#D7C0A8" />
            <stop offset="55%" stopColor="#C2A58B" />
            <stop offset="100%" stopColor="#A5866C" />
          </linearGradient>
          <radialGradient id="skinNadia" cx="46%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#F5D8C1" />
            <stop offset="100%" stopColor="#E2B99B" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" rx="16" fill="url(#bgNadia)" />
        <path d="M18 120 C22 88, 36 80, 60 80 C84 80, 98 88, 102 120 Z" fill="#743E49" />
        <path d="M27 120 C27 65, 34 22, 60 20 C86 22, 93 65, 93 120 Z" fill="url(#hijabNadia)" />
        <path d="M35 88 C45 96, 75 96, 85 88 C82 106, 72 115, 60 116 C48 115, 38 106, 35 88 Z" fill="#C9AE94" />
        <ellipse cx="60" cy="54" rx="20" ry="24" fill="url(#skinNadia)" />
        <path d="M40 46 C44 28, 76 28, 80 46 C74 36, 46 36, 40 46 Z" fill="#EFE4D7" opacity="0.9" />
        <path d="M48 48 Q52 45 56 47" stroke="#4D3930" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M64 47 Q68 45 72 48" stroke="#4D3930" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="52.5" cy="52" r="2.2" fill="#302622" />
        <circle cx="67.5" cy="52" r="2.2" fill="#302622" />
        <circle cx="53.1" cy="51.3" r="0.7" fill="#FFFFFF" />
        <circle cx="68.1" cy="51.3" r="0.7" fill="#FFFFFF" />
        <ellipse cx="47" cy="59" rx="4.2" ry="2.4" fill="#D98F89" opacity="0.28" />
        <ellipse cx="73" cy="59" rx="4.2" ry="2.4" fill="#D98F89" opacity="0.28" />
        <path d="M59.5 54 Q58.5 59 60.5 60.5" stroke="#C5967A" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M53.5 65.5 Q60 69.8 66.5 65.5" stroke="#A65A5F" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatarKey === 'alya') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className={className}
        role="img"
        aria-label="Potret profil Alya Maharani"
      >
        <defs>
          <linearGradient id="bgAlya" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFE4DA" />
            <stop offset="100%" stopColor="#DFCCB9" />
          </linearGradient>
          <radialGradient id="skinAlya" cx="46%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#DDA984" />
            <stop offset="100%" stopColor="#C28964" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" rx="16" fill="url(#bgAlya)" />
        <path d="M27 96 C25 56, 30 22, 60 19 C90 22, 95 56, 93 96 Z" fill="#231B19" />
        <path d="M18 120 C24 91, 40 84, 60 84 C80 84, 96 91, 102 120 Z" fill="#F8F4EE" />
        <path d="M47 84 L60 105 L73 84 Z" fill="#765747" />
        <rect x="52" y="72" width="16" height="16" rx="7" fill="#C9916B" />
        <ellipse cx="60" cy="54" rx="20.5" ry="23.5" fill="url(#skinAlya)" />
        <path d="M38 52 C38 29, 54 22, 74 26 C81 28, 84 40, 82 52 C78 39, 68 32, 54 35 C45 37, 41 44, 38 52 Z" fill="#231B19" />
        <circle cx="39.5" cy="60" r="2.3" fill="#FFF8F0" />
        <circle cx="80.5" cy="60" r="2.3" fill="#FFF8F0" />
        <path d="M47 47.5 Q51.5 44.5 56 47" stroke="#2D201B" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <path d="M64 47 Q68.5 44.5 73 47.5" stroke="#2D201B" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="52" cy="52" r="2.3" fill="#231B19" />
        <circle cx="68" cy="52" r="2.3" fill="#231B19" />
        <circle cx="52.7" cy="51.3" r="0.7" fill="#FFFFFF" />
        <circle cx="68.7" cy="51.3" r="0.7" fill="#FFFFFF" />
        <ellipse cx="46.5" cy="59" rx="4.5" ry="2.5" fill="#B85C60" opacity="0.26" />
        <ellipse cx="73.5" cy="59" rx="4.5" ry="2.5" fill="#B85C60" opacity="0.26" />
        <path d="M59.5 53.5 Q58.5 59 60.8 60.5" stroke="#A67150" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M53 65.5 Q60 70.5 67 65.5" stroke="#8C3D49" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (avatarKey === 'salsabila') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className={className}
        role="img"
        aria-label="Potret profil Salsabila Rahmawati"
      >
        <defs>
          <linearGradient id="bgSalsa" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F5ECE8" />
            <stop offset="100%" stopColor="#E7D6CF" />
          </linearGradient>
          <linearGradient id="hijabSalsa" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8C525E" />
            <stop offset="100%" stopColor="#6A3842" />
          </linearGradient>
          <radialGradient id="skinSalsa" cx="48%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#EBC3A4" />
            <stop offset="100%" stopColor="#D4A380" />
          </radialGradient>
        </defs>
        <rect width="120" height="120" rx="16" fill="url(#bgSalsa)" />
        <path d="M16 120 C22 88, 36 80, 60 80 C84 80, 98 88, 104 120 Z" fill="#EFE5D9" />
        <path d="M25 120 C25 60, 33 19, 60 18 C87 19, 95 60, 95 120 Z" fill="url(#hijabSalsa)" />
        <path d="M32 82 C44 98, 78 96, 90 80 L92 120 L28 120 Z" fill="#7D4551" />
        <ellipse cx="60" cy="54" rx="21" ry="22.5" fill="url(#skinSalsa)" />
        <path d="M40 44 C46 28, 74 28, 80 44 C73 35, 47 35, 40 44 Z" fill="#5A2D36" />
        <path d="M47 48 Q51.5 45.5 55.5 47.5" stroke="#422E26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <path d="M64.5 47.5 Q68.5 45.5 73 48" stroke="#422E26" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="52" cy="52.5" r="2.2" fill="#2A1F1C" />
        <circle cx="68" cy="52.5" r="2.2" fill="#2A1F1C" />
        <circle cx="52.6" cy="51.8" r="0.7" fill="#FFFFFF" />
        <circle cx="68.6" cy="51.8" r="0.7" fill="#FFFFFF" />
        <ellipse cx="46.5" cy="58.5" rx="4.4" ry="2.4" fill="#D27F7A" opacity="0.28" />
        <ellipse cx="73.5" cy="58.5" rx="4.4" ry="2.4" fill="#D27F7A" opacity="0.28" />
        <path d="M60 54.5 Q59 59 60.8 60" stroke="#B78566" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M53.5 65 Q60 69.8 66.5 65" stroke="#A65860" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={className}
      role="img"
      aria-label="Potret profil Intan Permata Sari"
    >
      <defs>
        <linearGradient id="bgIntan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#EDE2D6" />
          <stop offset="100%" stopColor="#D8C3AE" />
        </linearGradient>
        <radialGradient id="skinIntan" cx="46%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#C98E66" />
          <stop offset="100%" stopColor="#A96E4A" />
        </radialGradient>
      </defs>
      <rect width="120" height="120" rx="16" fill="url(#bgIntan)" />
      <circle cx="60" cy="24" r="14" fill="#1F1816" />
      <path d="M35 66 C32 40, 38 22, 60 22 C82 22, 88 40, 85 66 Z" fill="#1F1816" />
      <path d="M18 120 C24 90, 40 84, 60 84 C80 84, 96 90, 102 120 Z" fill="#302A28" />
      <path d="M46 84 Q60 96 74 84" stroke="#D7C0A8" strokeWidth="2" fill="none" />
      <rect x="52" y="72" width="16" height="16" rx="7" fill="#B27651" />
      <ellipse cx="60" cy="54" rx="19.5" ry="23.5" fill="url(#skinIntan)" />
      <path d="M40 49 C42 32, 52 26, 62 28 C72 26, 80 34, 80 49 C74 37, 66 34, 60 36 C52 34, 45 38, 40 49 Z" fill="#1F1816" />
      <path d="M47 47 Q52 44 56 46.5" stroke="#231916" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <path d="M64 46.5 Q68 44 73 47" stroke="#231916" strokeWidth="1.7" fill="none" strokeLinecap="round" />
      <circle cx="52" cy="51.5" r="2.2" fill="#1D1513" />
      <circle cx="68" cy="51.5" r="2.2" fill="#1D1513" />
      <circle cx="52.7" cy="50.8" r="0.7" fill="#FFFFFF" />
      <circle cx="68.7" cy="50.8" r="0.7" fill="#FFFFFF" />
      <ellipse cx="47" cy="58.5" rx="4.2" ry="2.2" fill="#9E4A4B" opacity="0.26" />
      <ellipse cx="73" cy="58.5" rx="4.2" ry="2.2" fill="#9E4A4B" opacity="0.26" />
      <path d="M59.5 53.5 Q58.5 59 60.5 60.5" stroke="#8C583B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M53 65.5 Q60 70 67 65.5" stroke="#7E3542" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
};
