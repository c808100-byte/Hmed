import { useState } from 'react';
import { Eye, ImagePlus, MessageCircle, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  AuthSession,
  OrderRecord,
  OrderStatus,
  ShoeProduct,
  StoreSettings,
} from '../types';
import { STUDIO_IMAGE_PRESETS } from '../data/defaults';
import { ShoeVisual } from './ShoeVisual';
import {
  buildWhatsAppUrl,
  compressImageToDataUrl,
  formatMoney,
  getPaymentMethodLabel,
} from '../utils/helpers';

interface AdminModelsViewProps {
  products: ShoeProduct[];
  orders: OrderRecord[];
  settings: StoreSettings;
  authSession: AuthSession;
  onSaveProduct: (product: ShoeProduct) => void;
  onDeleteProduct: (id: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onDeleteCancelledOrders: () => void;
}

const ALL_SIZES = [38, 39, 40, 41, 42, 43, 44, 45, 46];
const FALLBACK_CATEGORIES = ['سنيكرز', 'رياضي', 'كلاسيكي', 'أحذية شتوية'];

const EMPTY_FORM = (defaultCategory = 'سنيكرز'): Omit<ShoeProduct, 'id'> => ({
  name: '',
  brand: 'خطوة سيجنتشر',
  category: defaultCategory,
  price: 220,
  oldPrice: undefined,
  isOffer: false,
  offerLabel: 'عرض خاص',
  sizes: [40, 41, 42, 43, 44],
  colors: ['أسود', 'أبيض'],
  stock: 10,
  image: STUDIO_IMAGE_PRESETS[0].path,
  description: '',
  featured: false,
});

export function AdminModelsView({
  products,
  orders,
  settings,
  authSession,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onDeleteCancelledOrders,
}: AdminModelsViewProps) {
  const configuredCategories =
    Array.isArray(settings.categories) && settings.categories.length > 0
      ? settings.categories
      : FALLBACK_CATEGORIES;

  const canManageModels =
    authSession.role === 'owner' ||
    (authSession.role === 'supervisor' && authSession.supervisor.canManageModels);
  const canManageOrders =
    authSession.role === 'owner' ||
    (authSession.role === 'supervisor' && authSession.supervisor.canManageOrders);

  const [subTab, setSubTab] = useState<'models' | 'orders'>(
    canManageModels ? 'models' : 'orders'
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Omit<ShoeProduct, 'id'>>(() =>
    EMPTY_FORM(configuredCategories[0])
  );
  const [colorsText, setColorsText] = useState('أسود، أبيض');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [deleteOrderConfirmId, setDeleteOrderConfirmId] = useState<string | null>(null);
  const [confirmClearCancelled, setConfirmClearCancelled] = useState(false);
  const [previewReceipt, setPreviewReceipt] = useState<OrderRecord | null>(null);
  const [formError, setFormError] = useState('');

  const selectCategoryOptions = form.category && !configuredCategories.includes(form.category)
    ? [...configuredCategories, form.category]
    : configuredCategories;

  const startCreate = () => {
    setEditingId(null);
    const fresh = EMPTY_FORM(configuredCategories[0]);
    setForm(fresh);
    setColorsText(fresh.colors.join('، '));
    setFormError('');
    setShowForm(true);
  };

  const startEdit = (product: ShoeProduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      oldPrice: product.oldPrice,
      isOffer: product.isOffer,
      offerLabel: product.offerLabel || 'عرض خاص',
      sizes: [...product.sizes],
      colors: [...product.colors],
      stock: product.stock,
      image: product.image,
      description: product.description,
      featured: product.featured,
    });
    setColorsText(product.colors.join('، '));
    setFormError('');
    setShowForm(true);
  };

  const toggleSize = (size: number) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const next = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size].sort((a, b) => a - b);
      return { ...prev, sizes: next };
    });
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 800, 0.8);
      setForm((prev) => ({ ...prev, image: compressed }));
    } catch {
      setFormError('تعذر قراءة صورة الموديل، يرجى تجربة صورة أخرى.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('يرجى إدخال اسم الموديل.');
      return;
    }
    if (form.price <= 0) {
      setFormError('يرجى إدخال سعر صحيح بالشيكل.');
      return;
    }
    if (form.sizes.length === 0) {
      setFormError('يرجى تحديد مقاس واحد متوفر على الأقل.');
      return;
    }

    const parsedColors = colorsText
      .split(/[،,]/)
      .map((c) => c.trim())
      .filter(Boolean);

    const product: ShoeProduct = {
      id: editingId || `shoe-${Date.now()}`,
      name: form.name.trim(),
      brand: form.brand.trim() || settings.shopName,
      category: form.category,
      price: Number(form.price),
      oldPrice: form.isOffer && form.oldPrice && form.oldPrice > form.price ? Number(form.oldPrice) : undefined,
      isOffer: form.isOffer,
      offerLabel: form.isOffer ? form.offerLabel?.trim() || 'عرض خاص' : undefined,
      sizes: form.sizes,
      colors: parsedColors.length > 0 ? parsedColors : ['أسود'],
      stock: Math.max(0, Number(form.stock)),
      image: form.image,
      description: form.description.trim() || 'حذاء عالي الجودة متوفر لدى المتجر.',
      featured: form.featured,
    };

    onSaveProduct(product);
    setShowForm(false);
    setEditingId(null);
  };

  const statusText = (status: OrderStatus) => {
    if (status === 'confirmed') return 'تم التأكيد';
    if (status === 'shipped') return 'تم الشحن';
    if (status === 'cancelled') return 'تم التراجع عن الطلب';
    return 'قيد مراجعة الإشعار';
  };

  const cancelledCount = orders.filter((o) => o.status === 'cancelled').length;

  return (
    <div className="space-y-8">
      {/* Top Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            إدارة الموديلات والطلبات
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
            {authSession.role === 'owner'
              ? `مسجل بصلاحية المالك (${settings.ownerName})`
              : authSession.role === 'supervisor'
              ? `مسجل بصلاحية المشرف (${authSession.supervisor.name})`
              : ''}
          </p>
        </div>

        <div
          className="inline-flex p-1 border self-start"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          {canManageModels && (
            <button
              type="button"
              onClick={() => setSubTab('models')}
              className="px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderRadius: 'calc(var(--radius-btn) - 2px)',
                backgroundColor: subTab === 'models' ? 'var(--accent-strong)' : 'transparent',
                color: subTab === 'models' ? 'var(--accent-fg)' : 'var(--fg-primary)',
              }}
            >
              الموديلات ({products.length})
            </button>
          )}
          {canManageOrders && (
            <button
              type="button"
              onClick={() => setSubTab('orders')}
              className="px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderRadius: 'calc(var(--radius-btn) - 2px)',
                backgroundColor: subTab === 'orders' ? 'var(--accent-strong)' : 'transparent',
                color: subTab === 'orders' ? 'var(--accent-fg)' : 'var(--fg-primary)',
              }}
            >
              الطلبات والإشعارات ({orders.length})
            </button>
          )}
        </div>
      </div>

      {subTab === 'models' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm font-bold" style={{ color: 'var(--fg-muted)' }}>
              قائمة موديلات المتجر الحالية
            </div>
            <button
              type="button"
              onClick={startCreate}
              className="px-5 py-2.5 text-sm font-extrabold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Plus className="w-4 h-4" />
              <span>إضافة موديل جديد</span>
            </button>
          </div>

          {/* Add / Edit Model Form */}
          {showForm && (
            <form
              onSubmit={handleSubmit}
              className="border p-6 space-y-5"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-card)',
              }}
            >
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-lg font-extrabold">
                  {editingId ? 'تعديل الموديل' : 'إضافة موديل حذاء جديد'}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="p-2 rounded-lg cursor-pointer"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs font-bold">
                  <span>اسم الموديل *</span>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="مثال: سنيكرز جلد كلاسيكي"
                    className="w-full px-3 py-2.5 text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-bold">
                  <span>الماركة / الخط</span>
                  <input
                    type="text"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    placeholder="مثال: خطوة سيجنتشر"
                    className="w-full px-3 py-2.5 text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-bold">
                  <span>التصنيف</span>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2.5 text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    {selectCategoryOptions.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1.5 text-xs font-bold">
                    <span>السعر الحالي ({settings.currency}) *</span>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      required
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 text-sm border font-normal tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-bold">
                    <span>الكمية بالمخزون</span>
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 text-sm border font-normal tabular-nums"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Offer toggle */}
              <div
                className="p-4 border space-y-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <label className="inline-flex items-center gap-2.5 text-sm font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isOffer}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        isOffer: e.target.checked,
                        oldPrice: e.target.checked ? form.oldPrice || form.price + 50 : undefined,
                      })
                    }
                    className="w-4 h-4 accent-current"
                  />
                  <span>إدراج هذا الموديل في صفحة العروض الخاصة</span>
                </label>

                {form.isOffer && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="block space-y-1 text-xs font-bold">
                      <span>السعر قبل الخصم ({settings.currency})</span>
                      <input
                        type="number"
                        min={form.price + 1}
                        value={form.oldPrice ?? ''}
                        onChange={(e) =>
                          setForm({ ...form, oldPrice: Number(e.target.value) || undefined })
                        }
                        className="w-full px-3 py-2 text-sm border font-normal tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-bold">
                      <span>عنوان العرض</span>
                      <input
                        type="text"
                        value={form.offerLabel ?? ''}
                        onChange={(e) => setForm({ ...form, offerLabel: e.target.value })}
                        placeholder="مثال: خصم نهاية الأسبوع"
                        className="w-full px-3 py-2 text-sm border font-normal"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div className="space-y-2">
                <div className="text-xs font-bold">المقاسات المتوفرة</div>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((sz) => {
                    const active = form.sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className="min-w-[42px] h-9 px-2.5 text-xs font-bold border tabular-nums cursor-pointer"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor: active ? 'var(--accent-strong)' : 'var(--bg-canvas)',
                          color: active ? 'var(--accent-fg)' : 'var(--fg-primary)',
                          borderColor: active ? 'var(--accent-strong)' : 'var(--border-hairline)',
                        }}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs font-bold">
                  <span>الألوان المتوفرة (افصل بفاصلة)</span>
                  <input
                    type="text"
                    value={colorsText}
                    onChange={(e) => setColorsText(e.target.value)}
                    placeholder="أسود، أبيض، جملي"
                    className="w-full px-3 py-2.5 text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-bold">
                  <span>وصف الموديل</span>
                  <input
                    type="text"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="خامة الحذاء، النعل، والاستخدام..."
                    className="w-full px-3 py-2.5 text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>
              </div>

              {/* Image Selection or Upload */}
              <div className="space-y-3">
                <div className="text-xs font-bold">صورة الموديل (ارفع صورة أو اختر من الاستوديو)</div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div
                    className="sm:col-span-3 aspect-[4/3] overflow-hidden border"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    <ShoeVisual src={form.image} alt={form.name || 'معاينة'} className="w-full h-full" />
                  </div>

                  <div className="sm:col-span-9 space-y-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        className="px-4 py-2 text-xs font-bold border inline-flex items-center gap-2 cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <ImagePlus className="w-4 h-4" />
                        <span>رفع صورة من الجهاز</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadPhoto}
                          className="sr-only"
                        />
                      </label>

                      <select
                        value={
                          STUDIO_IMAGE_PRESETS.some((p) => p.path === form.image) ? form.image : ''
                        }
                        onChange={(e) => {
                          if (e.target.value) setForm({ ...form, image: e.target.value });
                        }}
                        className="px-3 py-2 text-xs border font-bold"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <option value="">اختر من صور الاستوديو الجاهزة...</option>
                        {STUDIO_IMAGE_PRESETS.map((preset) => (
                          <option key={preset.path} value={preset.path}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {formError && (
                <div
                  className="p-3 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bad-bg)',
                    color: 'var(--bad-fg)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {formError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 text-sm font-bold border cursor-pointer"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-sm font-extrabold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--accent-strong)',
                    color: 'var(--accent-fg)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {editingId ? 'حفظ التعديلات' : 'إضافة للمتجر'}
                </button>
              </div>
            </form>
          )}

          {/* Models Table / Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => (
              <div
                key={product.id}
                className="border p-4 flex items-center gap-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div
                  className="w-24 h-20 overflow-hidden shrink-0 border"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  <ShoeVisual src={product.image} alt={product.name} className="w-full h-full" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-xs truncate" style={{ color: 'var(--fg-muted)' }}>
                    {product.category} · مخزون {product.stock}
                    {product.isOffer ? ' · عرض نشط' : ''}
                  </div>
                  <div className="font-display font-bold text-base truncate mt-0.5">
                    {product.name}
                  </div>
                  <div className="text-sm font-extrabold tabular-nums mt-1">
                    {formatMoney(product.price, settings.currency)}
                    {product.oldPrice && product.oldPrice > product.price && (
                      <span
                        className="mr-2 text-xs line-through font-normal"
                        style={{ color: 'var(--fg-muted)' }}
                      >
                        {formatMoney(product.oldPrice, settings.currency)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(product)}
                    className="px-3 py-1.5 text-xs font-bold border inline-flex items-center gap-1 cursor-pointer hover:opacity-80"
                    style={{
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  {deleteConfirmId === product.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteProduct(product.id);
                        setDeleteConfirmId(null);
                      }}
                      className="px-3 py-1.5 text-xs font-bold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--bad-bg)',
                        color: 'var(--bad-fg)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      تأكيد الحذف
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmId(product.id)}
                      className="px-3 py-1.5 text-xs font-bold border inline-flex items-center gap-1 text-red-600 cursor-pointer hover:opacity-80"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Orders & Payment Receipts Review */
        <div className="space-y-4">
          {cancelledCount > 0 && (
            <div
              className="p-3.5 border flex flex-wrap items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--bad-bg)',
                color: 'var(--bad-fg)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <div className="text-xs sm:text-sm font-bold">
                يوجد ({cancelledCount}) طلبات تم التراجع عنها ويمكنك حذفها الآن
              </div>
              {confirmClearCancelled ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCancelledOrders();
                      setConfirmClearCancelled(false);
                    }}
                    className="px-3.5 py-1.5 text-xs font-extrabold bg-red-600 text-white cursor-pointer hover:bg-red-700"
                    style={{ borderRadius: 'var(--radius-btn)' }}
                  >
                    تأكيد حذف ({cancelledCount}) طلب
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearCancelled(false)}
                    className="px-3 py-1.5 text-xs font-bold border cursor-pointer"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--fg-primary)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearCancelled(true)}
                  className="px-3.5 py-1.5 text-xs font-extrabold border inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    color: 'var(--bad-fg)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف الطلبات المتراجع عنها</span>
                </button>
              )}
            </div>
          )}

          {orders.length === 0 ? (
            <div
              className="p-12 text-center border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-card)',
              }}
            >
              <p className="font-bold text-base">لا توجد طلبات مسجلة بعد</p>
              <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
                عند إتمام أي طلب وإرفاق صورة إشعار التحويل سيظهر هنا للمراجعة والتأكيد.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="border p-5 space-y-4"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor:
                    order.status === 'cancelled' ? 'var(--bad-fg)' : 'var(--border-hairline)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-num" style={{ color: 'var(--fg-muted)' }}>
                      {order.orderCode} · {new Date(order.createdAt).toLocaleDateString('ar-EG')} ·{' '}
                      {getPaymentMethodLabel(order.paymentMethod)}
                    </div>
                    <h3 className="font-display text-lg font-extrabold mt-1">
                      {order.customerName} —{' '}
                      <span className="font-mono-num text-sm" dir="ltr">
                        {order.customerPhone}
                      </span>
                    </h3>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                      العنوان: {order.customerCity}
                      {order.transferRef ? ` · مرجع التحويل: ${order.transferRef}` : ''}
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="text-xl font-extrabold tabular-nums">
                      {formatMoney(order.total, settings.currency)}
                    </div>
                    <div
                      className="text-xs font-bold mt-0.5"
                      style={{
                        color:
                          order.status === 'cancelled'
                            ? 'var(--bad-fg)'
                            : 'var(--accent-soft-fg)',
                      }}
                    >
                      {statusText(order.status)}
                    </div>
                  </div>
                </div>

                <div
                  className="p-3 border text-xs space-y-1"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {order.items.map((item) => (
                    <div key={item.key} className="flex justify-between gap-3">
                      <span>
                        {item.name} (مقاس {item.size} · {item.color}) × {item.qty}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatMoney(item.price * item.qty, settings.currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewReceipt(order)}
                      className="px-3.5 py-2 text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>عرض صورة الإشعار</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        order.customerPhone,
                        `مرحباً ${order.customerName}، بخصوص طلبك رقم ${order.orderCode} من ${settings.shopName}: تم استلام إشعار الدفع وحالة الطلب الآن (${statusText(order.status)}).`,
                        settings.phonePrefix
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 text-xs font-bold border inline-flex items-center gap-1.5"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>مراسلة الزبون واتساب</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      aria-label="تحديث حالة الطلب"
                      className="px-3 py-2 text-xs font-bold border"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <option value="pending_review">قيد مراجعة الإشعار</option>
                      <option value="confirmed">تم التأكيد</option>
                      <option value="shipped">تم الشحن</option>
                      <option value="cancelled">تم التراجع عن الطلب</option>
                    </select>

                    {deleteOrderConfirmId === order.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteOrder(order.id);
                            setDeleteOrderConfirmId(null);
                          }}
                          className="px-3 py-2 text-xs font-extrabold cursor-pointer"
                          style={{
                            backgroundColor: 'var(--bad-bg)',
                            color: 'var(--bad-fg)',
                            borderRadius: 'var(--radius-btn)',
                          }}
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteOrderConfirmId(null)}
                          className="px-2.5 py-2 text-xs font-bold border cursor-pointer"
                          style={{
                            borderColor: 'var(--border-hairline)',
                            borderRadius: 'var(--radius-btn)',
                          }}
                        >
                          إلغاء
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteOrderConfirmId(order.id)}
                        aria-label={`حذف الطلب ${order.orderCode}`}
                        className="px-3 py-2 text-xs font-bold border inline-flex items-center gap-1.5 text-red-600 cursor-pointer hover:opacity-80"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>حذف الطلب</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Receipt Image Lightbox */}
      {previewReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          role="dialog"
          aria-modal="true"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="w-full max-w-lg border p-5 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-card)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-base">
                إشعار التحويل — {previewReceipt.orderCode}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-1.5 rounded-lg cursor-pointer"
                style={{ backgroundColor: 'var(--bg-subtle)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={previewReceipt.receiptImageDataUrl}
              alt="صورة إشعار التحويل"
              className="w-full max-h-[65vh] object-contain rounded border bg-white"
              style={{ borderColor: 'var(--border-hairline)' }}
            />
            <div className="text-xs flex justify-between" style={{ color: 'var(--fg-muted)' }}>
              <span>{previewReceipt.customerName}</span>
              <span className="tabular-nums font-bold">
                {formatMoney(previewReceipt.total, settings.currency)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
