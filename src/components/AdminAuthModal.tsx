import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, X, Eye, EyeOff, KeyRound, Check, RefreshCw } from 'lucide-react';
import { saveStoreDoc } from '../lib/firebase';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
  showToast: (msg: string) => void;
  isAdmin?: boolean;
  initialTab?: 'login' | 'changePassword';
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
  showToast,
  isAdmin = false,
  initialTab = 'login',
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'changePassword'>(
    isAdmin || initialTab === 'changePassword' ? 'changePassword' : 'login'
  );

  // Sync tab when modal opens or isAdmin changes
  useEffect(() => {
    if (isOpen) {
      if (isAdmin || initialTab === 'changePassword') {
        setActiveTab('changePassword');
      } else {
        setActiveTab('login');
      }
    }
  }, [isAdmin, initialTab, isOpen]);

  // Login state
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [changeError, setChangeError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  // Default fallback passcodes
  const defaultPasscodes = ['admin123', 'admin', '18239', 'jayw18239'];

  const getValidPasscodes = () => {
    const stored = localStorage.getItem('jws_admin_passcode');
    return stored ? [stored, ...defaultPasscodes] : defaultPasscodes;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allowedPasscodes = getValidPasscodes();

    if (allowedPasscodes.includes(password.trim())) {
      setError('');
      setPassword('');
      onLoginSuccess();
      showToast('Admin Mode activated! Full edit privileges granted.');
      onClose();
    } else {
      setError('Incorrect admin password. Please try again.');
    }
  };

  const handleChangePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangeError('');

    const allowedPasscodes = getValidPasscodes();

    // Verify current password if not already logged in as admin
    if (!isAdmin) {
      if (!currentPassword.trim()) {
        setChangeError('Please enter your current admin password.');
        return;
      }
      if (!allowedPasscodes.includes(currentPassword.trim())) {
        setChangeError('Current password is incorrect.');
        return;
      }
    }

    if (!newPassword.trim()) {
      setChangeError('Please enter a new admin password.');
      return;
    }

    if (newPassword.trim().length < 4) {
      setChangeError('New password must be at least 4 characters long.');
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setChangeError('New password and confirmation password do not match.');
      return;
    }

    setIsSaving(true);
    try {
      const freshPasscode = newPassword.trim();
      // 1. Save to Firestore for global cross-device synchronization
      await saveStoreDoc('adminConfig', {
        passcode: freshPasscode,
        updatedAt: new Date().toISOString(),
      });

      // 2. Save locally
      localStorage.setItem('jws_admin_passcode', freshPasscode);

      // Reset fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      if (!isAdmin) {
        onLoginSuccess();
      }

      showToast('🎉 Admin password updated successfully across all devices!');
      onClose();
    } catch (err) {
      console.error('Failed to change admin password:', err);
      setChangeError('Failed to save new password to database. Please check connection.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative bg-[var(--paper-raised)] w-full max-w-md rounded-2xl border border-[var(--rule)] shadow-2xl p-5 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[var(--paper)] text-[var(--steel)] hover:text-[var(--ink)] flex items-center justify-center transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-[var(--grape)] flex items-center justify-center mx-auto border border-indigo-500/20">
            <ShieldCheck className="w-6 h-6 text-indigo-600" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[var(--ink)]">
            Admin Access & Control
          </h2>
          <p className="text-xs text-[var(--steel)] font-mono-custom">
            Full management permissions for orders, emails, and site settings.
          </p>
        </div>

        {/* MODE TABS */}
        <div className="flex bg-[var(--paper)] p-1 rounded-xl border border-[var(--rule)] font-mono-custom text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'login'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-[var(--steel)] hover:text-[var(--ink)]'
            }`}
          >
            Unlock Admin
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('changePassword')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all flex items-center justify-center gap-1 ${
              activeTab === 'changePassword'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-[var(--steel)] hover:text-[var(--ink)]'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Change Password
          </button>
        </div>

        {/* LOGIN TAB */}
        {activeTab === 'login' && (
          <form onSubmit={handleLoginSubmit} className="space-y-4 animate-fadeIn">
            <div className="space-y-1">
              <label className="block text-xs font-mono-custom font-semibold text-[var(--steel)] uppercase">
                Admin Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--steel)]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Enter admin password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[var(--paper)] border border-[var(--rule)] font-mono-custom text-sm text-[var(--ink)] focus:outline-none focus:border-[var(--grape)] transition-colors"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--steel)] hover:text-[var(--ink)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {error && <p className="text-xs text-rose-500 font-mono-custom pt-1">{error}</p>}
            </div>

            <button
              type="submit"
              className="w-full btn-brand py-3 rounded-xl font-mono-custom text-sm font-semibold flex items-center justify-center gap-2 shadow-sm"
            >
              <KeyRound className="w-4 h-4" />
              <span>Unlock Admin Mode</span>
            </button>
          </form>
        )}

        {/* CHANGE PASSWORD TAB */}
        {activeTab === 'changePassword' && (
          <form onSubmit={handleChangePasswordSubmit} className="space-y-3.5 animate-fadeIn font-mono-custom">
            {!isAdmin && (
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[var(--steel)] uppercase">
                  Current Admin Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => {
                    setCurrentPassword(e.target.value);
                    setChangeError('');
                  }}
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--steel)] uppercase">
                New Admin Password
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setChangeError('');
                  }}
                  placeholder="Enter new password (min 4 characters)"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--steel)] hover:text-[var(--ink)]"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-[var(--steel)] uppercase">
                Confirm New Password
              </label>
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setChangeError('');
                }}
                placeholder="Re-enter new password to confirm"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--paper)] border border-[var(--rule)] text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--grape)]"
              />
            </div>

            {changeError && (
              <p className="text-xs text-rose-500 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
                {changeError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3 bg-purple-600 hover:bg-purple-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving New Password...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Save New Admin Password</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
