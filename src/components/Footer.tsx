import React from 'react';
import { Mail, MessageCircle, Lock, ShieldCheck } from 'lucide-react';

interface FooterProps {
  shopName: string;
  contactEmail: string;
  contactWhatsApp: string;
  tiktok: string;
  onOpenInfo: (type: 'shipping' | 'terms') => void;
  isAdmin?: boolean;
  onOpenAdminAuth?: () => void;
  onLogoutAdmin?: () => void;
  onOpenOrderLookup?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  shopName,
  contactEmail,
  contactWhatsApp,
  tiktok,
  onOpenInfo,
  isAdmin = false,
  onOpenAdminAuth,
  onLogoutAdmin,
  onOpenOrderLookup,
}) => {
  const currentYear = new Date().getFullYear();
  const cleanWhatsApp = contactWhatsApp ? contactWhatsApp.replace(/[^\d]/g, '') : '';

  return (
    <footer className="py-12 border-t border-[var(--rule)] bg-[var(--paper)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 font-mono-custom text-xs text-[var(--steel)]">
        <div>
          © {currentYear} <strong className="text-[var(--ink)]">{shopName}</strong>. All rights reserved.
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="flex items-center gap-1.5 hover:text-[var(--iron)] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{contactEmail}</span>
            </a>
          )}

          {cleanWhatsApp && (
            <a
              href={`https://wa.me/${cleanWhatsApp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-[var(--moss)] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          )}

          {tiktok && (
            <a
              href={`https://tiktok.com/${tiktok}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--pink)] transition-colors"
            >
              TikTok ({tiktok})
            </a>
          )}

          {onOpenOrderLookup && (
            <button
              onClick={onOpenOrderLookup}
              className="text-indigo-500 font-bold hover:underline transition-colors"
            >
              Track Order / Receipts
            </button>
          )}

          <button
            onClick={() => onOpenInfo('shipping')}
            className="hover:text-[var(--grape)] underline transition-colors"
          >
            Shipping & Returns
          </button>

          <button
            onClick={() => onOpenInfo('terms')}
            className="hover:text-[var(--grape)] underline transition-colors"
          >
            Terms & Privacy
          </button>

          {isAdmin ? (
            <button
              onClick={onLogoutAdmin}
              className="text-emerald-400 flex items-center gap-1 hover:underline font-bold"
            >
              <ShieldCheck className="w-3.5 h-3.5" /> Exit Admin
            </button>
          ) : (
            <button
              onClick={onOpenAdminAuth}
              className="hover:text-[var(--ink)] flex items-center gap-1 transition-colors opacity-70 hover:opacity-100"
            >
              <Lock className="w-3.5 h-3.5" /> Admin Portal
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};

