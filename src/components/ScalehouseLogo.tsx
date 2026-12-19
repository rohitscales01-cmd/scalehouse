import React, { useState } from 'react';

interface ScalehouseLogoProps {
  size?: number;
  className?: string;
}

export const ScalehouseLogo: React.FC<ScalehouseLogoProps> = ({
  size = 36,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 border border-white/15 bg-[#06240B] ${className}`}
      style={{ width: size, height: size }}
    >
      {!imgError ? (
        <img
          src="/assets/aistudio/logo_91d84bc6.jpg"
          alt="Scalehouse logo"
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full rounded-full object-cover scale-[1.03]"
        />
      ) : (
        <span className="w-full h-full flex items-center justify-center font-sans font-extrabold text-sm text-[#4ADE80]">
          S
        </span>
      )}
    </span>
  );
};
