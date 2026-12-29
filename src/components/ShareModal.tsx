import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, MessageCircle, X } from 'lucide-react';
import { Quiz } from '../types/quiz';
import { buildShareUrl } from '../utils/quizStorage';
import { getTextDir, hasRtlText } from '../utils/rtl';

interface ShareModalProps {
  quiz: Quiz | null;
  onClose: () => void;
}

export function ShareModal({ quiz, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const shareUrl = quiz ? buildShareUrl(quiz) : '';

  useEffect(() => {
    if (!quiz || !shareUrl) {
      setQrDataUrl('');
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });

    return () => {
      cancelled = true;
    };
  }, [quiz, shareUrl]);

  useEffect(() => {
    if (!quiz) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const rafId = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusable = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [quiz, onClose]);

  if (!quiz) return null;

  const handleCopy = async () => {
    let success = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success && inputRef.current) {
      try {
        inputRef.current.focus();
        inputRef.current.select();
        success = document.execCommand('copy');
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const whatsappText = encodeURIComponent(
    `Play "${quiz.title}" (Class ${quiz.grade} · ${quiz.subject}) on QuizSun — no login needed!\n${shareUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-7 space-y-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2
              id="share-modal-title"
              className="font-display text-2xl font-extrabold text-slate-900"
            >
              Share Quiz
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              <span
                dir={getTextDir(quiz.title)}
                className={
                  hasRtlText(quiz.title)
                    ? 'block text-right font-medium text-slate-800'
                    : undefined
                }
              >
                {quiz.title}
              </span>
              {!hasRtlText(quiz.title) && <span aria-hidden="true"> · </span>}
              <span>Class {quiz.grade}</span>
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Copy Link */}
        <div className="space-y-2">
          <label
            htmlFor="share-link-input"
            className="block text-xs font-bold text-slate-600"
          >
            Direct Student Play Link (No Login Required)
          </label>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              id="share-link-input"
              type="text"
              readOnly
              value={shareUrl}
              onFocus={(e) => e.currentTarget.select()}
              className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-mono text-slate-800"
            />
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl text-sm font-bold transition-colors motion-reduce:transition-none cursor-pointer whitespace-nowrap shrink-0 ${
                copied
                  ? 'bg-emerald-700 text-white'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* QR Code */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-5 flex flex-col items-center gap-3 text-center">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`QR code for ${quiz.title}`}
              className="w-44 h-44 rounded-xl bg-white p-2 border border-slate-200"
            />
          ) : (
            <div className="w-44 h-44 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xs text-slate-600">
              Generating QR...
            </div>
          )}
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-600">
              Scan with any phone camera to start playing immediately.
            </p>
            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`${
                  quiz.title
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '') || 'quiz'
                }-qr.png`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 py-1"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download QR Image</span>
              </a>
            )}
          </div>
        </div>

        {/* WhatsApp Share */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 min-h-[48px] rounded-2xl bg-emerald-700 text-white text-base font-bold hover:bg-emerald-800 transition-colors motion-reduce:transition-none"
        >
          <MessageCircle className="w-5 h-5" aria-hidden="true" />
          <span>Share on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}
