import { useState } from 'react';
import { Lock, X } from 'lucide-react';
import { AuthSession, StoreSettings } from '../types';

interface PinLoginModalProps {
  open: boolean;
  settings: StoreSettings;
  onClose: () => void;
  onAuthenticated: (session: AuthSession) => void;
}

export function PinLoginModal({
  open,
  settings,
  onClose,
  onAuthenticated,
}: PinLoginModalProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pin.trim();
    if (!cleaned) {
      setError('يرجى إدخال الرقم السري.');
      return;
    }

    if (cleaned === settings.ownerPin) {
      setPin('');
      setError('');
      onAuthenticated({ role: 'owner', name: settings.ownerName });
      onClose();
      return;
    }

    const matchedSup = settings.supervisors.find((s) => s.pin === cleaned);
    if (matchedSup) {
      setPin('');
      setError('');
      onAuthenticated({ role: 'supervisor', supervisor: matchedSup });
      onClose();
      return;
    }

    setError('الرقم السري غير صحيح. تحقق وحاول مجدداً.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="دخول المالك أو المشرف"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm border p-6 space-y-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-lg font-extrabold">دخول الإدارة</h2>
              <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                للمالك أو المشرف المصرّح له فقط
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="p-1.5 rounded-lg cursor-pointer hover:opacity-75"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5 text-xs font-bold">
            <span>الرقم السري (PIN)</span>
            <input
              type="password"
              inputMode="numeric"
              autoFocus
              dir="ltr"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              placeholder="••••"
              className="w-full px-4 py-3 text-center text-lg tracking-widest border font-mono-num"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </label>

          {error && (
            <div
              className="p-2.5 text-xs font-bold text-center"
              style={{
                backgroundColor: 'var(--bad-bg)',
                color: 'var(--bad-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-4 text-sm font-extrabold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-fg)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            تأكيد الدخول
          </button>
        </form>
      </div>
    </div>
  );
}
