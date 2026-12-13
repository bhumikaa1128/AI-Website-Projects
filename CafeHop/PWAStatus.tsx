import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#3B2318] px-3.5 py-2 text-xs font-medium text-[#FAF6F0] shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#E9B9A7]" />
      <span>Offline mode — viewing cached cafés</span>
    </div>
  );
};

interface PWAInstallButtonProps {
  compact?: boolean;
  iconOnly?: boolean;
  label?: string;
  variant?: 'solid' | 'outline' | 'warm';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  iconOnly = false,
  label,
  variant = 'outline',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  if (isInstalled) {
    if (iconOnly) return null;
    return (
      <div className="inline-flex items-center gap-2 text-xs font-medium text-[#5B3828]/80">
        <CheckCircle2 className="w-4 h-4 text-[#C99565]" />
        <span>Installed on device</span>
      </div>
    );
  }

  const baseStyle =
    variant === 'solid'
      ? 'bg-[#5B3828] text-[#FAF6F0] hover:bg-[#3B2318]'
      : variant === 'warm'
      ? 'bg-[#C99565] text-[#1E100A] hover:bg-[#E9B9A7]'
      : 'border border-[#5B3828]/25 bg-white text-[#5B3828] hover:bg-[#F4EBDD]';

  const handleTrigger = () => {
    if (isInstallable) {
      install();
    } else {
      setShowGuide(true);
    }
  };

  const buttonText =
    label || (isInstallable ? 'Install App' : isIOS ? 'Get iOS App' : 'Get App');

  return (
    <>
      <button
        type="button"
        onClick={handleTrigger}
        aria-label="Download CafeHop for iOS and Android"
        className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium active:scale-[0.98] transition-all whitespace-nowrap shrink-0 ${baseStyle} ${
          iconOnly
            ? 'min-h-[40px] min-w-[40px] px-2.5 text-xs'
            : compact
            ? 'min-h-[40px] px-3.5 py-2 text-xs'
            : 'min-h-[44px] px-5 py-2.5 text-sm w-full sm:w-auto'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        {!iconOnly && <span>{buttonText}</span>}
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FAF6F0] text-[#3B2318] p-6 border border-[#5B3828]/10 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#5B3828]/20 rounded-full mx-auto mb-4 sm:hidden" />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#5B3828] text-white flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#3B2318]">
                    Download CafeHop on Mobile
                  </h3>
                  <p className="text-xs text-[#5B3828]/75">iOS &amp; Android Installable App</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close download modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-[#F4EBDD] text-[#5B3828]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#3B2318]/80 leading-relaxed">
              CafeHop runs as an installable Progressive Web App with offline caching and native full-screen navigation on both iPhone and Android.
            </p>

            {isInstallable && (
              <button
                type="button"
                onClick={install}
                className="mt-4 w-full min-h-[46px] rounded-xl bg-[#C99565] text-[#1E100A] text-sm font-semibold hover:bg-[#E9B9A7] flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Install Now</span>
              </button>
            )}

            <div className="mt-4 space-y-3 text-sm text-[#3B2318]/85 bg-white p-4 rounded-2xl border border-[#5B3828]/10">
              <div>
                <p className="font-semibold text-[#5B3828]">iPhone &amp; iPad (iOS Safari)</p>
                <p className="mt-1 text-xs text-[#3B2318]/75 flex items-center gap-1.5 flex-wrap leading-relaxed">
                  1. Open this link in <strong>Safari</strong>.<br />
                  2. Tap the <Share className="w-3.5 h-3.5 inline text-[#5B3828]" /> <strong>Share</strong> icon and choose <strong>Add to Home Screen</strong>.
                </p>
              </div>
              <div className="pt-3 border-t border-[#5B3828]/10">
                <p className="font-semibold text-[#5B3828]">Android (Google Chrome)</p>
                <p className="mt-1 text-xs text-[#3B2318]/75 leading-relaxed">
                  1. Open this link in <strong>Chrome</strong>.<br />
                  2. Tap the <strong>⋮ Menu</strong> and select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="min-h-[44px] rounded-xl bg-white border border-[#5B3828]/20 text-[#5B3828] text-xs font-semibold hover:bg-[#F4EBDD] inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedLink ? 'Link Copied!' : 'Copy Mobile Link'}</span>
              </button>
              <a
                href={currentUrl || '/'}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] rounded-xl bg-[#F4EBDD] text-[#5B3828] text-xs font-semibold hover:bg-[#E9B9A7]/50 inline-flex items-center justify-center gap-1.5"
              >
                <span>Open Standalone</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-3 w-full min-h-[44px] rounded-xl bg-[#5B3828] text-white text-sm font-medium hover:bg-[#3B2318] transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};
