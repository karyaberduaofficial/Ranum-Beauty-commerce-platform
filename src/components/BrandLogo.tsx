import React from 'react';

export type LogoVariant = 'primary' | 'primary-light' | 'secondary' | 'secondary-light' | 'symbol' | 'packaging';

interface BrandLogoProps {
  variant?: LogoVariant;
  className?: string;
  alt?: string;
}

const SRC_MAP: Record<LogoVariant, string> = {
  primary: '/brand/logo-primary.png',
  'primary-light': '/brand/logo-primary-light.png',
  secondary: '/brand/logo-secondary.png',
  'secondary-light': '/brand/logo-secondary-light.png',
  symbol: '/brand/logo-symbol.png',
  packaging: '/brand/logo-packaging.png',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'secondary',
  className = 'h-9 w-auto object-contain',
  alt = 'RANUM Beauty',
}) => {
  const adaptsInDark = variant === 'primary' || variant === 'secondary' || variant === 'packaging';
  return (
    <img
      src={SRC_MAP[variant]}
      alt={alt}
      decoding="async"
      className={`${adaptsInDark ? 'ranum-logo-adapt-dark ' : ''}${className}`}
    />
  );
};
