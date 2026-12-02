import { Crown, Home, Lock, LogOut, Percent, ShoppingBag, ShoppingCart, Store } from 'lucide-react';
import { AppView, AuthSession } from '../types';

interface TopBarProps {
  shopName: string;
  shopIcon?: string;
  tickerText?: string;
  activeView: AppView;
  authSession: AuthSession;
  onNavigate: (view: AppView) => void;
  onGoCatalog: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  cartCount: number;
  onOpenCart: () => void;
}

function getShopMonogram(name: string): string {
  const cleaned = name.replace(/^متجر\s+/, '').trim();
  return cleaned.charAt(0) || name.charAt(0) || 'ش';
}

export function ShopBadgeIcon({
  shopName,
  shopIcon = 'shoe',
}: {
  shopName: string;
  shopIcon?: string;
}) {
  if (shopIcon.startsWith('data:image/') || shopIcon.startsWith('/')) {
    return (
      <img
        src={shopIcon}
        alt={shopName}
        className="w-10 h-10 rounded-full object-cover border shrink-0"
        style={{ borderColor: 'var(--border-hairline)' }}
      />
    );
  }

  return (
    <span
      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
      style={{
        backgroundColor: 'var(--accent)',
        color: '#ffffff',
      }}
    >
      {shopIcon === 'letter' ? (
        <span className="font-display text-lg font-extrabold">
          {getShopMonogram(shopName)}
        </span>
      ) : shopIcon === 'bag' ? (
        <ShoppingBag className="w-5 h-5" />
      ) : shopIcon === 'crown' ? (
        <Crown className="w-5 h-5" />
      ) : shopIcon === 'classic' ? (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M3 15.5c0-.9.6-1.7 1.5-1.9l4.2-1.1 2.7-4.5c.4-.6 1.2-.8 1.8-.4l1.5 1c.9.6 2 1 3.1 1h2.2c.6 0 1 .4 1 1v4.9c0 .8-.7 1.5-1.5 1.5H4.5C3.7 17 3 16.3 3 15.5Zm1.5 2.5h15v1.5h-15V18Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor" aria-hidden="true">
          <path d="M4 14.5c0-1 .7-1.9 1.7-2.2l3.8-1 2.2-3.9c.3-.5 1-.7 1.5-.3 1 .8 2.3 1.4 3.8 1.4h2.5c.8 0 1.5.7 1.5 1.5V15c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2v-.5Zm1.5 3.5h13.5v1.5H5.5V18Z" />
        </svg>
      )}
    </span>
  );
}

export function TopBar({
  shopName,
  shopIcon,
  tickerText,
  activeView,
  authSession,
  onNavigate,
  onGoCatalog,
  onOpenLogin,
  onLogout,
  cartCount,
  onOpenCart,
}: TopBarProps) {
  const isOwner = authSession.role === 'owner';
  const isSupervisor = authSession.role === 'supervisor';
  const isAuthenticated = isOwner || isSupervisor;

  const desktopLinks: { id: string; label: string; isActive: boolean; onClick: () => void }[] = [
    {
      id: 'store',
      label: 'الرئيسية',
      isActive: activeView === 'store',
      onClick: () => onNavigate('store'),
    },
    {
      id: 'catalog',
      label: 'المتجر',
      isActive: false,
      onClick: onGoCatalog,
    },
    {
      id: 'offers',
      label: 'العروض',
      isActive: activeView === 'offers',
      onClick: () => onNavigate('offers'),
    },
    ...(isAuthenticated
      ? [
          {
            id: 'admin',
            label: 'الموديلات والطلبات',
            isActive: activeView === 'admin',
            onClick: () => onNavigate('admin'),
          },
        ]
      : []),
    ...(isOwner
      ? [
          {
            id: 'settings',
            label: 'الإعدادات',
            isActive: activeView === 'settings',
            onClick: () => onNavigate('settings'),
          },
        ]
      : []),
  ];

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-header)',
        color: 'var(--fg-header)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Custom Store Icon + Store Name */}
        <button
          type="button"
          onClick={() => onNavigate('store')}
          className="inline-flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
        >
          <ShopBadgeIcon shopName={shopName} shopIcon={shopIcon} />
          <span className="font-display text-base sm:text-xl font-extrabold tracking-tight">
            {shopName}
          </span>
        </button>

        {/* Zone 2: Desktop Single-Line Website Navigation Links */}
        <nav aria-label="التنقل الرئيسي" className="hidden md:flex items-center gap-7 text-sm font-bold">
          {desktopLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-1 cursor-pointer transition-colors border-b-2 ${
                item.isActive ? 'opacity-100' : 'opacity-75 hover:opacity-100 border-transparent'
              }`}
              style={{
                color: item.isActive ? 'var(--accent)' : 'var(--fg-primary)',
                borderBottomColor: item.isActive ? 'var(--accent)' : 'transparent',
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Website Cart Button + Admin Access */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label="سلة المشتريات"
            className="relative inline-flex items-center gap-2 px-3 py-2 border rounded-xl text-xs font-bold cursor-pointer transition-colors hover:opacity-85 whitespace-nowrap"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--fg-primary)',
            }}
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">السلة</span>
            {cartCount > 0 && (
              <span
                className="min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-bold inline-flex items-center justify-center tabular-nums"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: '#ffffff',
                }}
              >
                {cartCount}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={onLogout}
              aria-label="خروج الإدارة"
              title="خروج الإدارة"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold border rounded-xl cursor-pointer hover:opacity-85 whitespace-nowrap shrink-0"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--fg-primary)',
              }}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              aria-label="دخول الإدارة"
              title="دخول الإدارة"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 border rounded-xl text-xs font-bold cursor-pointer transition-colors hover:opacity-85 whitespace-nowrap"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--fg-muted)',
              }}
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">الإدارة</span>
            </button>
          )}
        </div>
      </div>

      {/* Responsive Website Top Sub-Nav on Narrow Viewports (replaces mobile app bottom bar) */}
      <nav
        aria-label="قائمة الموقع"
        className="md:hidden border-t"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-bold">
          {desktopLinks.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className="whitespace-nowrap shrink-0 py-0.5 cursor-pointer border-b-2 transition-colors"
              style={{
                color: item.isActive ? 'var(--accent)' : 'var(--fg-primary)',
                borderBottomColor: item.isActive ? 'var(--accent)' : 'transparent',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {tickerText && tickerText.trim() && (
        <div
          className="ticker-wrap border-t overflow-hidden py-1.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--border-hairline)',
            color: 'var(--accent-soft-fg)',
          }}
        >
          <div className="ticker-track text-xs font-bold px-4">
            {tickerText}
          </div>
        </div>
      )}
    </header>
  );
}
