import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  url: string;
  size?: number;
  physicalSizeMm?: number;
  alt?: string;
  className?: string;
}

/**
 * Renders a real, scannable QR code image generated locally via the `qrcode` library.
 * Generates a high-DPI PNG data URL with a crisp quiet zone so smartphone cameras
 * scan it reliably both on screen and when printed on A4 paper (>= 20mm x 20mm).
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  url,
  size = 84,
  physicalSizeMm,
  alt = '동화 영상 바로가기 QR코드',
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    if (!url) {
      setDataUrl('');
      return;
    }

    QRCode.toDataURL(url, {
      margin: 2,
      width: Math.max(256, size * 3),
      errorCorrectionLevel: 'M',
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
      .then((generated) => {
        if (!cancelled) {
          setDataUrl(generated);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDataUrl('');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url, size]);

  const dimensionStyle: React.CSSProperties = physicalSizeMm
    ? { width: `${physicalSizeMm}mm`, height: `${physicalSizeMm}mm` }
    : { width: size, height: size };

  if (!dataUrl) {
    return (
      <div
        className={`flex items-center justify-center rounded border border-neutral-300 bg-white text-[10px] text-neutral-500 ${className}`}
        style={dimensionStyle}
        aria-label={alt}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      alt={alt}
      className={`block bg-white ${className}`}
      style={{ ...dimensionStyle, objectFit: 'contain', imageRendering: 'pixelated' }}
    />
  );
};
