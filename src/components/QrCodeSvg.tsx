import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  url: string;
  size?: number;
  alt?: string;
  className?: string;
}

/**
 * Renders a real, scannable QR code image generated locally via the `qrcode` library.
 * Uses a data URL image so it renders reliably both on screen and in A4 print sheets.
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  url,
  size = 64,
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
      margin: 1,
      width: Math.max(128, size * 2),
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

  if (!dataUrl) {
    return (
      <div
        className={`flex items-center justify-center rounded border border-neutral-300 bg-white text-[10px] text-neutral-500 ${className}`}
        style={{ width: size, height: size }}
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
      width={size}
      height={size}
      className={`block bg-white ${className}`}
      style={{ width: size, height: size, imageRendering: 'pixelated' }}
    />
  );
};
