
import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    turnstile: {
      render: (container: string | HTMLElement, options: {
        sitekey: string;
        callback?: (token: string) => void;
        'error-callback'?: () => void;
      }) => void;
    };
  }
}

interface TurnstileWidgetProps {
  onSuccess: (token: string) => void;
  onError?: () => void;
}

const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({ onSuccess, onError }) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const renderTurnstile = () => {
        if (window.turnstile) {
            window.turnstile.render(ref.current!, {
                // HARDCODED SETTING: GANTI DENGAN SITE KEY ANDA SENDIRI
                // Ini adalah test sitekey dari Cloudflare yang selalu sukses.
                sitekey: '1x00000000000000000000AA', 
                callback: (token) => {
                    onSuccess(token);
                },
                'error-callback': () => {
                    if (onError) onError();
                },
            });
        }
    };
    
    // Cloudflare script might load after the component mounts
    if (window.turnstile) {
        renderTurnstile();
    } else {
        window.addEventListener('load', renderTurnstile);
    }

    return () => {
        window.removeEventListener('load', renderTurnstile);
    }
  }, [onSuccess, onError]);

  return <div ref={ref} className="flex justify-center my-4"></div>;
};

export default TurnstileWidget;
