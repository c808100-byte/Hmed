import { useEffect, useState } from 'react';
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from './data/defaults';
import {
  AppView,
  AuthSession,
  CartItem,
  LayoutStyleId,
  OrderRecord,
  OrderStatus,
  ShoeProduct,
  StoreSettings,
} from './types';
import { TopBar } from './components/TopBar';
import { StorefrontView } from './components/StorefrontView';
import { OffersView } from './components/OffersView';
import { AdminModelsView } from './components/AdminModelsView';
import { SettingsView } from './components/SettingsView';
import { ProductModal } from './components/ProductModal';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { PinLoginModal } from './components/PinLoginModal';

const STORAGE_KEYS = {
  settings: 'khotwa-shoe-settings-v1',
  products: 'khotwa-shoe-products-v1',
  orders: 'khotwa-shoe-orders-v1',
  cart: 'khotwa-shoe-cart-v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const VALID_LAYOUTS: LayoutStyleId[] = [
  'boutique-classic',
  'boutique-wide',
  'boutique-compact',
  'boutique-editorial',
];

function normalizeLayoutStyle(val?: string): LayoutStyleId {
  if (val && VALID_LAYOUTS.includes(val as LayoutStyleId)) {
    return val as LayoutStyleId;
  }
  if (val === 'gallery-wide') return 'boutique-wide';
  if (val === 'compact-catalog') return 'boutique-compact';
  return 'boutique-classic';
}

export default function App() {
  const [settings, setSettings] = useState<StoreSettings>(() => {
    const stored = readStorage<Partial<StoreSettings>>(STORAGE_KEYS.settings, {});
    let resolvedTone = stored.comfortTone || DEFAULT_SETTINGS.comfortTone;
    try {
      const migrated = localStorage.getItem('khotwa-white-bg-v1');
      if (!migrated) {
        if (!stored.comfortTone || stored.comfortTone === 'soft-sand') {
          resolvedTone = 'pure-white';
        }
        localStorage.setItem('khotwa-white-bg-v1', '1');
      }
    } catch {
      // ignore storage errors
    }
    return {
      ...DEFAULT_SETTINGS,
      ...stored,
      layoutStyle: normalizeLayoutStyle(stored.layoutStyle),
      comfortTone: resolvedTone,
      shopIcon: stored.shopIcon || DEFAULT_SETTINGS.shopIcon,
      showAdBanner: stored.showAdBanner ?? DEFAULT_SETTINGS.showAdBanner,
      adBannerImage: stored.adBannerImage || DEFAULT_SETTINGS.adBannerImage,
      adBannerBadge: stored.adBannerBadge ?? DEFAULT_SETTINGS.adBannerBadge,
      adBannerTitle: stored.adBannerTitle ?? DEFAULT_SETTINGS.adBannerTitle,
      adBannerSubtitle: stored.adBannerSubtitle ?? DEFAULT_SETTINGS.adBannerSubtitle,
      categories:
        Array.isArray(stored.categories) && stored.categories.length > 0
          ? stored.categories
          : DEFAULT_SETTINGS.categories,
      showSupervisorContact:
        stored.showSupervisorContact ?? DEFAULT_SETTINGS.showSupervisorContact,
      supervisors: Array.isArray(stored.supervisors)
        ? stored.supervisors
        : DEFAULT_SETTINGS.supervisors,
    };
  });

  const [products, setProducts] = useState<ShoeProduct[]>(() =>
    readStorage(STORAGE_KEYS.products, DEFAULT_PRODUCTS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage(STORAGE_KEYS.orders, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );

  // Visitor storefront by default; Owner or Supervisor enters via PIN
  const [authSession, setAuthSession] = useState<AuthSession>({ role: 'visitor' });
  const [activeView, setActiveView] = useState<AppView>('store');
  const [selectedProduct, setSelectedProduct] = useState<ShoeProduct | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Sync document title, comfort tone, and optional custom accent/background
  useEffect(() => {
    document.title = settings.shopName || 'متجر الأحذية الذكي';
    const root = document.documentElement;
    root.setAttribute('data-tone', settings.comfortTone || 'pure-white');
    if (settings.customAccent) {
      root.style.setProperty('--accent', settings.customAccent);
      root.style.setProperty('--accent-strong', settings.customAccent);
    } else {
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-strong');
    }
    if (settings.customBg) {
      root.style.setProperty('--bg-canvas', settings.customBg);
      root.style.setProperty('--bg-header', settings.customBg);
    } else {
      root.style.removeProperty('--bg-canvas');
      root.style.removeProperty('--bg-header');
    }
  }, [settings.shopName, settings.comfortTone, settings.customAccent, settings.customBg]);

  // Persist state changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleNavigate = (view: AppView) => {
    if (view === 'admin' && authSession.role === 'visitor') {
      setLoginOpen(true);
      return;
    }
    if (view === 'settings' && authSession.role !== 'owner') {
      setLoginOpen(true);
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoCatalog = () => {
    setActiveView('store');
    setTimeout(() => {
      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const handleAuthenticated = (session: AuthSession) => {
    setAuthSession(session);
    if (session.role === 'owner') {
      setActiveView('admin');
      showToast(`مرحباً ${session.name} — تم تفعيل صلاحيات المالك`);
    } else if (session.role === 'supervisor') {
      setActiveView('admin');
      showToast(`مرحباً ${session.supervisor.name} — تم الدخول كمشرف`);
    }
  };

  const handleLogout = () => {
    setAuthSession({ role: 'visitor' });
    if (activeView === 'admin' || activeView === 'settings') {
      setActiveView('store');
    }
    showToast('تم الخروج إلى واجهة الزائر');
  };

  const handleAddToCart = (product: ShoeProduct, size: number, color: string) => {
    const key = `${product.id}-${size}-${color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          size,
          color,
          qty: 1,
          image: product.image,
        },
      ];
    });
    showToast(`تمت إضافة "${product.name}" (مقاس ${size}) إلى السلة`);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const handleSubmitOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setProducts((prev) =>
      prev.map((p) => {
        const boughtQty = order.items
          .filter((i) => i.productId === p.id)
          .reduce((sum, i) => sum + i.qty, 0);
        if (boughtQty === 0) return p;
        return { ...p, stock: Math.max(0, p.stock - boughtQty) };
      })
    );
    setCart([]);
    showToast(`تم تسجيل الطلب ${order.orderCode} وإرفاق الإشعار`);
  };

  const handleSaveProduct = (product: ShoeProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) {
        return prev.map((p) => (p.id === product.id ? product : p));
      }
      return [product, ...prev];
    });
    showToast(`تم حفظ الموديل "${product.name}"`);
  };

  const handleDeleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('تم حذف الموديل من المتجر');
  };

  const adjustStockForOrder = (order: OrderRecord, direction: 'restore' | 'deduct') => {
    setProducts((prev) =>
      prev.map((p) => {
        const qty = order.items
          .filter((i) => i.productId === p.id)
          .reduce((sum, i) => sum + i.qty, 0);
        if (qty === 0) return p;
        return {
          ...p,
          stock: direction === 'restore' ? p.stock + qty : Math.max(0, p.stock - qty),
        };
      })
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (target) {
      if (status === 'cancelled' && !target.stockRestored) {
        adjustStockForOrder(target, 'restore');
      } else if (status !== 'cancelled' && target.stockRestored) {
        adjustStockForOrder(target, 'deduct');
      }
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              stockRestored: status === 'cancelled',
            }
          : o
      )
    );
    showToast(
      status === 'cancelled'
        ? 'تم تسجيل التراجع عن الطلب وإرجاع الكمية للمخزون'
        : 'تم تحديث حالة الطلب'
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (target && !target.stockRestored) {
      adjustStockForOrder(target, 'restore');
    }
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    showToast('تم حذف الطلب');
  };

  const handleDeleteCancelledOrders = () => {
    const cancelled = orders.filter((o) => o.status === 'cancelled');
    cancelled.forEach((order) => {
      if (!order.stockRestored) {
        adjustStockForOrder(order, 'restore');
      }
    });
    setOrders((prev) => prev.filter((o) => o.status !== 'cancelled'));
    showToast('تم حذف جميع الطلبات المتراجع عنها');
  };

  const handleRenameCategory = (oldName: string, newName: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
    );
    showToast(`تم تعديل التصنيف إلى "${newName}"`);
  };

  const handleResetAll = () => {
    setSettings(DEFAULT_SETTINGS);
    setProducts(DEFAULT_PRODUCTS);
    setCart([]);
    showToast('تمت استعادة الإعدادات والموديلات الافتراضية');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const canManageOffers =
    authSession.role === 'owner' ||
    (authSession.role === 'supervisor' && authSession.supervisor.canManageModels);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        shopName={settings.shopName}
        shopIcon={settings.shopIcon}
        tickerText={settings.tickerText}
        activeView={activeView}
        authSession={authSession}
        onNavigate={handleNavigate}
        onGoCatalog={handleGoCatalog}
        onOpenLogin={() => setLoginOpen(true)}
        onLogout={handleLogout}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {activeView === 'store' && (
          <StorefrontView
            products={products}
            settings={settings}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleAddToCart}
            onGoOffers={() => handleNavigate('offers')}
          />
        )}

        {activeView === 'offers' && (
          <OffersView
            products={products}
            settings={settings}
            canManageOffers={canManageOffers}
            onSelectProduct={setSelectedProduct}
            onQuickAdd={handleAddToCart}
            onManageOffers={() => handleNavigate('admin')}
          />
        )}

        {activeView === 'admin' && authSession.role !== 'visitor' && (
          <AdminModelsView
            products={products}
            orders={orders}
            settings={settings}
            authSession={authSession}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onDeleteCancelledOrders={handleDeleteCancelledOrders}
          />
        )}

        {activeView === 'settings' && authSession.role === 'owner' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={(next) => {
              setSettings(next);
            }}
            onRenameCategory={handleRenameCategory}
            onPreviewHome={() => {
              setActiveView('store');
              window.scrollTo({ top: 0, behavior: 'smooth' });
              showToast('تم تطبيق النمط الجديد على الرئيسية');
            }}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer
        className="border-t mt-8 pb-20 md:pb-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div
          className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs"
          style={{ color: 'var(--fg-muted)' }}
        >
          <div>
            <span className="font-bold" style={{ color: 'var(--fg-primary)' }}>
              {settings.shopName}
            </span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>العملة المعتمدة: {settings.currency}</span>
          </div>
          <div>للاستفسار اضغط على أي موديل أو تصفح العروض والسلة</div>
        </div>
      </footer>

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          settings={settings}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartCheckoutDrawer
        open={cartOpen}
        items={cart}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onSubmitOrder={handleSubmitOrder}
      />

      <PinLoginModal
        open={loginOpen}
        settings={settings}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={handleAuthenticated}
      />

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 text-xs sm:text-sm font-bold shadow-lg border whitespace-nowrap"
          style={{
            backgroundColor: 'var(--fg-primary)',
            color: '#ffffff',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
