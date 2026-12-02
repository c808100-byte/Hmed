import { useEffect, useState } from 'react';
import { ArrowLeft, Check, ImagePlus, MessageCircle, Pencil, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { AD_BANNER_PRESETS, COMFORT_TONES, LAYOUT_PATTERNS, SHOP_ICON_PRESETS } from '../data/defaults';
import { ComfortToneId, LayoutStyleId, StoreSettings, SupervisorAccount } from '../types';
import {
  buildWhatsAppUrl,
  compressImageToDataUrl,
  normalizeWhatsappNumber,
} from '../utils/helpers';
import { AdBannerVisual } from './AdBannerVisual';
import { ShopBadgeIcon } from './TopBar';

interface SettingsViewProps {
  settings: StoreSettings;
  onUpdateSettings: (next: StoreSettings) => void;
  onRenameCategory?: (oldName: string, newName: string) => void;
  onPreviewHome: () => void;
  onResetAll: () => void;
}

function PatternSchematic({ id }: { id: LayoutStyleId }) {
  if (id === 'boutique-classic') {
    return (
      <div className="space-y-1.5 w-full" aria-hidden="true">
        <div className="h-7 rounded-md w-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
        <div className="grid grid-cols-3 gap-1">
          <div className="h-6 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-6 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-6 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        </div>
      </div>
    );
  }
  if (id === 'boutique-wide') {
    return (
      <div className="space-y-1.5 w-full" aria-hidden="true">
        <div className="grid grid-cols-2 gap-1">
          <div className="h-7 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-7 rounded" style={{ backgroundColor: 'var(--border-hairline)' }} />
        </div>
        <div className="grid grid-cols-2 gap-1">
          <div className="h-6 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-6 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        </div>
      </div>
    );
  }
  if (id === 'boutique-editorial') {
    return (
      <div className="space-y-1.5 w-full" aria-hidden="true">
        <div className="h-4 rounded w-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
        <div className="grid grid-cols-2 gap-1">
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--accent-soft)' }} />
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--accent-soft)' }} />
        </div>
        <div className="grid grid-cols-3 gap-1">
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
          <div className="h-4 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-1.5 w-full" aria-hidden="true">
      <div className="h-3 rounded w-full" style={{ backgroundColor: 'var(--border-hairline)' }} />
      <div className="grid grid-cols-4 gap-1">
        <div className="h-9 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        <div className="h-9 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        <div className="h-9 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
        <div className="h-9 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
      </div>
    </div>
  );
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onRenameCategory,
  onPreviewHome,
  onResetAll,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<StoreSettings>(settings);
  const [savedBanner, setSavedBanner] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Category editor state
  const [newCat, setNewCat] = useState('');
  const [editingCatIdx, setEditingCatIdx] = useState<number | null>(null);
  const [editingCatValue, setEditingCatValue] = useState('');
  const [catError, setCatError] = useState('');

  // New supervisor form state
  const [supName, setSupName] = useState('');
  const [supPin, setSupPin] = useState('');
  const [supWa, setSupWa] = useState('');
  const [supCanModels, setSupCanModels] = useState(true);
  const [supCanOrders, setSupCanOrders] = useState(true);
  const [supError, setSupError] = useState('');

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(draft);
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleImmediateLayout = (layoutStyle: LayoutStyleId) => {
    const next = { ...draft, layoutStyle };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleImmediateTone = (comfortTone: ComfortToneId) => {
    const next = { ...draft, comfortTone, customAccent: '', customBg: '' };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleCustomAccent = (hex: string) => {
    const next = { ...draft, customAccent: hex };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleCustomBg = (hex: string) => {
    const next = { ...draft, customBg: hex };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleImmediateIcon = (shopIcon: string) => {
    const next = { ...draft, shopIcon };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleUploadShopIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 256, 0.85);
      handleImmediateIcon(dataUrl);
    } catch {
      // Ignore invalid image files
    }
  };

  const handleImmediateAdImage = (adBannerImage: string) => {
    const next = { ...draft, adBannerImage, showAdBanner: true };
    setDraft(next);
    onUpdateSettings(next);
  };

  const handleUploadAdBanner = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 1200, 0.85);
      handleImmediateAdImage(dataUrl);
    } catch {
      // Ignore invalid image files
    }
  };

  const handleAddCategory = () => {
    setCatError('');
    const trimmed = newCat.trim();
    if (!trimmed) {
      setCatError('يرجى كتابة اسم التصنيف الجديد.');
      return;
    }
    if (trimmed === 'الكل') {
      setCatError('تصنيف "الكل" يظهر تلقائياً ولا يمكن إضافته.');
      return;
    }
    if (draft.categories.includes(trimmed)) {
      setCatError('هذا التصنيف موجود بالفعل.');
      return;
    }
    const next = { ...draft, categories: [...draft.categories, trimmed] };
    setDraft(next);
    onUpdateSettings(next);
    setNewCat('');
  };

  const handleSaveEditCategory = (idx: number) => {
    setCatError('');
    const oldName = draft.categories[idx];
    const trimmed = editingCatValue.trim();
    if (!trimmed) {
      setCatError('لا يمكن ترك اسم التصنيف فارغاً.');
      return;
    }
    if (trimmed === 'الكل') {
      setCatError('لا يمكن تسمية التصنيف باسم "الكل".');
      return;
    }
    if (draft.categories.some((c, i) => i !== idx && c === trimmed)) {
      setCatError('يوجد تصنيف آخر بنفس هذا الاسم.');
      return;
    }
    const nextCategories = draft.categories.map((c, i) => (i === idx ? trimmed : c));
    const next = { ...draft, categories: nextCategories };
    setDraft(next);
    onUpdateSettings(next);
    if (oldName && oldName !== trimmed) {
      onRenameCategory?.(oldName, trimmed);
    }
    setEditingCatIdx(null);
    setEditingCatValue('');
  };

  const handleDeleteCategory = (idx: number) => {
    setCatError('');
    if (draft.categories.length <= 1) {
      setCatError('يجب الإبقاء على تصنيف واحد على الأقل في المتجر.');
      return;
    }
    const nextCategories = draft.categories.filter((_, i) => i !== idx);
    const next = { ...draft, categories: nextCategories };
    setDraft(next);
    onUpdateSettings(next);
    if (editingCatIdx === idx) {
      setEditingCatIdx(null);
      setEditingCatValue('');
    }
  };

  const handleAddSupervisor = () => {
    setSupError('');
    const name = supName.trim();
    const pin = supPin.trim();
    if (!name || !pin) {
      setSupError('يرجى إدخال اسم المشرف والرقم السري الخاص به.');
      return;
    }
    if (pin === draft.ownerPin || draft.supervisors.some((s) => s.pin === pin)) {
      setSupError('هذا الرقم السري مستخدم بالفعل، اختر رقماً سرياً آخر.');
      return;
    }

    const newSup: SupervisorAccount = {
      id: `sup-${Date.now()}`,
      name,
      pin,
      whatsapp: supWa.trim() || draft.supervisorWhatsapp,
      canManageModels: supCanModels,
      canManageOrders: supCanOrders,
    };

    const next = {
      ...draft,
      supervisors: [...draft.supervisors, newSup],
    };
    setDraft(next);
    onUpdateSettings(next);
    setSupName('');
    setSupPin('');
    setSupWa('');
    setSupCanModels(true);
    setSupCanOrders(true);
  };

  const handleRemoveSupervisor = (id: string) => {
    const next = {
      ...draft,
      supervisors: draft.supervisors.filter((s) => s.id !== id),
    };
    setDraft(next);
    onUpdateSettings(next);
  };

  const previewPhone = normalizeWhatsappNumber('0599123456', draft.phonePrefix);

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-8 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            إعدادات المتجر والقوالب (تحكم المالك)
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
            تحكم في نمط الصفحة الرئيسية، مفتاح المدينة اليدوي، الرقم السري للمالك، وإضافة المشرفين.
          </p>
        </div>

        <button
          type="submit"
          className="px-6 py-3 text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-fg)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          حفظ جميع الإعدادات
        </button>
      </div>

      {savedBanner && (
        <div
          className="p-3.5 border text-sm font-bold flex items-center gap-2"
          style={{
            backgroundColor: 'var(--ok-bg)',
            color: 'var(--ok-fg)',
            borderColor: 'var(--border-hairline)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          <Check className="w-4 h-4" />
          <span>تم حفظ إعدادات المتجر وتطبيقها بنجاح.</span>
        </div>
      )}

      {/* 1. Similar Boutique Layout Patterns (Colors Removed per Request) */}
      <section
        className="border p-6 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-extrabold">
              1. أنماط عرض الصفحة الرئيسية
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>
              اختر نمط العرض المناسب لترتيب العروض والبطاقات في الرئيسية بنفس هوية المتجر.
            </p>
          </div>
          <button
            type="button"
            onClick={onPreviewHome}
            className="px-4 py-2 text-xs font-bold border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-canvas)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <span>معاينة الرئيسية بالنمط الجديد</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {LAYOUT_PATTERNS.map((lt) => {
            const active = draft.layoutStyle === lt.id;
            return (
              <button
                key={lt.id}
                type="button"
                onClick={() => handleImmediateLayout(lt.id)}
                className="p-4 border text-start flex flex-col justify-between gap-3 cursor-pointer transition-transform active:scale-98"
                style={{
                  borderRadius: 'var(--radius-btn)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                }}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <PatternSchematic id={lt.id} />
                  {active && (
                    <Check
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--accent-soft-fg)' }}
                    />
                  )}
                </div>

                <div>
                  <div className="font-display font-extrabold text-sm">{lt.name}</div>
                  <div className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                    {lt.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Soothing Color Tone Control */}
        <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold">لون المتجر المريح للعين</div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                اختر درجة لونية هادئة ومريحة للتصفح، أو خصص لون الأزرار الأساسي.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <span>لون الخلفية:</span>
                <input
                  type="color"
                  value={
                    draft.customBg ||
                    COMFORT_TONES.find((t) => t.id === draft.comfortTone)?.previewBg ||
                    '#ffffff'
                  }
                  onChange={(e) => handleCustomBg(e.target.value)}
                  className="w-8 h-8 p-0.5 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
              </label>
              {draft.customBg && (
                <button
                  type="button"
                  onClick={() => handleCustomBg('')}
                  className="px-2.5 py-1 text-[11px] font-bold border cursor-pointer"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  أبيض افتراضي
                </button>
              )}

              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <span>لون الأزرار:</span>
                <input
                  type="color"
                  value={
                    draft.customAccent ||
                    COMFORT_TONES.find((t) => t.id === draft.comfortTone)?.previewAccent ||
                    '#7f6644'
                  }
                  onChange={(e) => handleCustomAccent(e.target.value)}
                  className="w-8 h-8 p-0.5 rounded border cursor-pointer"
                  style={{ borderColor: 'var(--border-hairline)' }}
                />
              </label>
              {draft.customAccent && (
                <button
                  type="button"
                  onClick={() => handleCustomAccent('')}
                  className="px-2.5 py-1 text-[11px] font-bold border cursor-pointer"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  افتراضي
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {COMFORT_TONES.map((tone) => {
              const active = draft.comfortTone === tone.id;
              return (
                <button
                  key={tone.id}
                  type="button"
                  onClick={() => handleImmediateTone(tone.id)}
                  className="p-3.5 border text-start flex flex-col gap-2 cursor-pointer transition-transform active:scale-98"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: tone.previewBg }}
                      />
                      <span
                        className="w-5 h-5 rounded-full border border-black/15"
                        style={{ backgroundColor: tone.previewAccent }}
                      />
                    </div>
                    {active && (
                      <Check className="w-4 h-4" style={{ color: 'var(--accent-soft-fg)' }} />
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold">{tone.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                      {tone.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Store Identity, Currency & Manual City/Country Phone Prefix */}
      <section
        className="border p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <h2 className="font-display text-lg font-extrabold">
          2. اسم المتجر والعملة ومفتاح المدينة اليدوي
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="block space-y-1.5 text-xs font-bold">
            <span>اسم المتجر *</span>
            <input
              type="text"
              required
              value={draft.shopName}
              onChange={(e) => setDraft({ ...draft, shopName: e.target.value })}
              className="w-full px-3 py-2.5 text-sm border font-normal"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </label>

          <label className="block space-y-1.5 text-xs font-bold">
            <span>العملة الرئيسية</span>
            <select
              value={draft.currency}
              onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
              className="w-full px-3 py-2.5 text-sm border font-bold"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <option value="₪">الشيكل الجديد (₪)</option>
              <option value="د.أ">الدينار الأردني (د.أ)</option>
              <option value="$">الدولار ($)</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-xs font-bold">
            <span>مفتاح المدينة / الدولة (يدوي)</span>
            <input
              type="text"
              dir="ltr"
              value={draft.phonePrefix}
              onChange={(e) =>
                setDraft({ ...draft, phonePrefix: e.target.value.replace(/[^\d]/g, '') })
              }
              placeholder="مثال: 970 أو 972 أو 962"
              className="w-full px-3 py-2.5 text-sm border font-mono-num"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
            <span className="block text-[11px] font-normal" style={{ color: 'var(--fg-muted)' }}>
              مثال تنسيق 0599123456: <span className="font-mono-num">+{previewPhone}</span>
            </span>
          </label>

          <label className="block space-y-1.5 text-xs font-bold md:col-span-3">
            <span>شعار المتجر الفرعي</span>
            <input
              type="text"
              value={draft.shopTagline}
              onChange={(e) => setDraft({ ...draft, shopTagline: e.target.value })}
              className="w-full px-3 py-2.5 text-sm border font-normal"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </label>

          <label className="block space-y-1.5 text-xs font-bold md:col-span-3">
            <span>نص شريط التعليمات المتحرك</span>
            <input
              type="text"
              value={draft.tickerText}
              onChange={(e) => setDraft({ ...draft, tickerText: e.target.value })}
              placeholder="اكتب هنا تعليمات الدفع والتوصيل للزوار..."
              className="w-full px-3 py-2.5 text-sm border font-normal"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </label>
        </div>

        {/* Store Icon / Logo Picker */}
        <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShopBadgeIcon shopName={draft.shopName} shopIcon={draft.shopIcon} />
              <div>
                <div className="text-sm font-extrabold">أيقونة / شعار المتجر في الشريط العلوي</div>
                <p className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                  اختر أيقونة جاهزة أو ارفع شعاراً خاصاً من جهازك.
                </p>
              </div>
            </div>

            <label
              className="px-3.5 py-2 text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85 whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <ImagePlus className="w-4 h-4" />
              <span>رفع شعار خاص</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadShopIcon}
                className="sr-only"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {SHOP_ICON_PRESETS.map((preset) => {
              const active = (draft.shopIcon || 'shoe') === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleImmediateIcon(preset.id)}
                  className="p-2.5 border flex items-center gap-2.5 text-start cursor-pointer transition-colors"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                  }}
                >
                  <ShopBadgeIcon shopName={draft.shopName} shopIcon={preset.id} />
                  <span className="text-xs font-bold leading-tight">{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editable Store Categories */}
        <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="text-sm font-extrabold">تصنيفات المتجر (الأقسام)</div>
            <p className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
              عدّل أسماء الأقسام الحالية أو أضف تصنيفات جديدة؛ تنعكس فوراً في الواجهة الرئيسية وإضافة الموديلات.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {draft.categories.map((cat, idx) => {
              const isEditing = editingCatIdx === idx;
              return (
                <div
                  key={`${cat}-${idx}`}
                  className="p-2.5 border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: isEditing ? 'var(--accent)' : 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        value={editingCatValue}
                        onChange={(e) => setEditingCatValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleSaveEditCategory(idx);
                          }
                        }}
                        className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEditCategory(idx)}
                        aria-label="حفظ اسم التصنيف"
                        className="p-1.5 cursor-pointer text-emerald-600 hover:opacity-80"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCatIdx(null);
                          setEditingCatValue('');
                        }}
                        aria-label="إلغاء تعديل التصنيف"
                        className="p-1.5 cursor-pointer hover:opacity-80"
                        style={{ color: 'var(--fg-muted)' }}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-xs sm:text-sm font-bold truncate px-1">{cat}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setCatError('');
                            setEditingCatIdx(idx);
                            setEditingCatValue(cat);
                          }}
                          aria-label={`تعديل تصنيف ${cat}`}
                          className="p-1.5 border cursor-pointer hover:opacity-80"
                          style={{
                            borderColor: 'var(--border-hairline)',
                            backgroundColor: 'var(--bg-surface)',
                            borderRadius: '6px',
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(idx)}
                          aria-label={`حذف تصنيف ${cat}`}
                          className="p-1.5 border text-red-600 cursor-pointer hover:opacity-80"
                          style={{
                            borderColor: 'var(--border-hairline)',
                            backgroundColor: 'var(--bg-surface)',
                            borderRadius: '6px',
                          }}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="اكتب اسم تصنيف جديد (مثال: صنادل، رجالي، بناتي...)"
              className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة تصنيف</span>
            </button>
          </div>

          {catError && (
            <div
              className="p-2.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--bad-bg)',
                color: 'var(--bad-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              {catError}
            </div>
          )}
        </div>

        {/* Top Advertisement Banner Settings (Above Weekly Offers) */}
        <div className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--border-hairline)' }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold">صورة الإعلان المميز (فوق عروض الأسبوع)</div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                اختر تصميماً إعلانياً جاهزاً أو ارفع صورة تصميم إعلان خاص من جهازك.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showAdBanner}
                  onChange={(e) => {
                    const next = { ...draft, showAdBanner: e.target.checked };
                    setDraft(next);
                    onUpdateSettings(next);
                  }}
                />
                <span>إظهار الإعلان في الرئيسية</span>
              </label>

              <label
                className="px-3.5 py-2 text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer hover:opacity-85 whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <ImagePlus className="w-4 h-4" />
                <span>تغيير / رفع صورة إعلان</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadAdBanner}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {draft.showAdBanner && (
            <div className="space-y-3">
              <AdBannerVisual settings={draft} compactPreview />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {AD_BANNER_PRESETS.map((preset) => {
                  const active = draft.adBannerImage === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleImmediateAdImage(preset.id)}
                      className="p-3 border text-start cursor-pointer transition-colors"
                      style={{
                        borderRadius: 'var(--radius-btn)',
                        backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                        borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                      }}
                    >
                      <div className="text-xs font-extrabold">{preset.label}</div>
                      <div className="text-[11px] mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <label className="block space-y-1 text-xs font-bold">
                  <span>شارة الإعلان (اختياري)</span>
                  <input
                    type="text"
                    value={draft.adBannerBadge}
                    onChange={(e) => setDraft({ ...draft, adBannerBadge: e.target.value })}
                    placeholder="مثال: إعلان مميز"
                    className="w-full px-3 py-2 text-xs sm:text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <label className="block space-y-1 text-xs font-bold">
                  <span>عنوان الإعلان (اختياري)</span>
                  <input
                    type="text"
                    value={draft.adBannerTitle}
                    onChange={(e) => setDraft({ ...draft, adBannerTitle: e.target.value })}
                    placeholder="اكتب عنوان الإعلان..."
                    className="w-full px-3 py-2 text-xs sm:text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>

                <label className="block space-y-1 text-xs font-bold">
                  <span>نص الإعلان الفرعي (اختياري)</span>
                  <input
                    type="text"
                    value={draft.adBannerSubtitle}
                    onChange={(e) => setDraft({ ...draft, adBannerSubtitle: e.target.value })}
                    placeholder="وصف مختصر للإعلان..."
                    className="w-full px-3 py-2 text-xs sm:text-sm border font-normal"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. Owner PIN, Contact Visibility & Supervisor Accounts */}
      <section
        className="border p-6 space-y-5"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div>
          <h2 className="font-display text-lg font-extrabold">
            3. أمان المالك وإضافة المشرفين والتحكم بظهور التواصل
          </h2>
          <p className="text-xs mt-1" style={{ color: 'var(--fg-muted)' }}>
            تحكم بإظهار أو إخفاء تواصل المالك والمشرف في الواجهة، وأضف مشرفين بأرقام سرية مستقلة.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Owner credentials */}
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <div className="text-sm font-extrabold">بيانات المالك والرقم السري</div>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم المالك</span>
              <input
                type="text"
                value={draft.ownerName}
                onChange={(e) => setDraft({ ...draft, ownerName: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>الرقم السري لدخول المالك (PIN) *</span>
              <input
                type="text"
                required
                dir="ltr"
                value={draft.ownerPin}
                onChange={(e) => setDraft({ ...draft, ownerPin: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>واتساب المالك</span>
              <input
                type="tel"
                dir="ltr"
                value={draft.ownerWhatsapp}
                onChange={(e) => setDraft({ ...draft, ownerWhatsapp: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={draft.showOwnerContact}
                onChange={(e) =>
                  setDraft({ ...draft, showOwnerContact: e.target.checked })
                }
              />
              <span>إظهار تواصل المالك في العروض والسلة والموديل</span>
            </label>
          </div>

          {/* Supervisor contact */}
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <div className="text-sm font-extrabold">بيانات التواصل مع المشرف / الإدارة</div>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم جهة التواصل</span>
              <input
                type="text"
                value={draft.supervisorName}
                onChange={(e) => setDraft({ ...draft, supervisorName: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>رقم واتساب المشرف / المبيعات</span>
              <input
                type="tel"
                dir="ltr"
                value={draft.supervisorWhatsapp}
                onChange={(e) => setDraft({ ...draft, supervisorWhatsapp: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showSupervisorContact}
                  onChange={(e) =>
                    setDraft({ ...draft, showSupervisorContact: e.target.checked })
                  }
                />
                <span>إظهار تواصل المشرف في العروض والسلة والموديل</span>
              </label>
              <a
                href={buildWhatsAppUrl(
                  draft.supervisorWhatsapp,
                  `تجربة رسالة واتساب لإدارة ${draft.shopName}`,
                  draft.phonePrefix
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>تجربة الواتساب</span>
              </a>
            </div>
          </div>
        </div>

        {/* Add & Manage Supervisors */}
        <div
          className="p-4 border space-y-4"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          <div className="text-sm font-extrabold">إضافة مشرف جديد بصلاحيات ورقم سري خاص</div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              placeholder="اسم المشرف"
              className="px-3 py-2 text-sm border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
            <input
              type="text"
              dir="ltr"
              value={supPin}
              onChange={(e) => setSupPin(e.target.value)}
              placeholder="الرقم السري (PIN)"
              className="px-3 py-2 text-sm border font-mono-num"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
            <input
              type="tel"
              dir="ltr"
              value={supWa}
              onChange={(e) => setSupWa(e.target.value)}
              placeholder="واتساب المشرف (اختياري)"
              className="px-3 py-2 text-sm border font-mono-num"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                borderRadius: 'var(--radius-btn)',
              }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={supCanModels}
                  onChange={(e) => setSupCanModels(e.target.checked)}
                />
                <span>إدارة الموديلات والعروض</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={supCanOrders}
                  onChange={(e) => setSupCanOrders(e.target.checked)}
                />
                <span>مراجعة الطلبات والإشعارات</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handleAddSupervisor}
              className="px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة مشرف</span>
            </button>
          </div>

          {supError && (
            <div
              className="p-2.5 text-xs font-bold"
              style={{
                backgroundColor: 'var(--bad-bg)',
                color: 'var(--bad-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              {supError}
            </div>
          )}

          {draft.supervisors.length > 0 && (
            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--fg-muted)' }}>
                المشرفون المسجلون ({draft.supervisors.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {draft.supervisors.map((sup) => (
                  <div
                    key={sup.id}
                    className="p-3 border flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{sup.name}</div>
                      <div className="text-xs font-mono-num mt-0.5" style={{ color: 'var(--fg-muted)' }}>
                        PIN: {sup.pin} ·{' '}
                        {[
                          sup.canManageModels ? 'الموديلات' : null,
                          sup.canManageOrders ? 'الطلبات' : null,
                        ]
                          .filter(Boolean)
                          .join(' + ') || 'عرض فقط'}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveSupervisor(sup.id)}
                      aria-label={`حذف المشرف ${sup.name}`}
                      className="p-1.5 text-red-600 cursor-pointer hover:opacity-75 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. Payment Accounts: Jawwal Pay, Wallet, Bank */}
      <section
        className="border p-6 space-y-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <h2 className="font-display text-lg font-extrabold">
          4. حسابات استلام الدفع (جوال بي · محفظة · بنك)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <div className="text-sm font-extrabold">جوال بي (Jawwal Pay)</div>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم التاجر</span>
              <input
                type="text"
                value={draft.jawwalPayName}
                onChange={(e) => setDraft({ ...draft, jawwalPayName: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>رقم جوال بي</span>
              <input
                type="text"
                dir="ltr"
                value={draft.jawwalPayNumber}
                onChange={(e) => setDraft({ ...draft, jawwalPayNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
          </div>

          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <div className="text-sm font-extrabold">المحفظة الإلكترونية</div>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم المحفظة</span>
              <input
                type="text"
                value={draft.walletName}
                onChange={(e) => setDraft({ ...draft, walletName: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>رقم / معرف المحفظة</span>
              <input
                type="text"
                dir="ltr"
                value={draft.walletNumber}
                onChange={(e) => setDraft({ ...draft, walletNumber: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
          </div>

          <div
            className="p-4 border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            <div className="text-sm font-extrabold">التحويل البنكي</div>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم البنك</span>
              <input
                type="text"
                value={draft.bankName}
                onChange={(e) => setDraft({ ...draft, bankName: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>اسم صاحب الحساب</span>
              <input
                type="text"
                value={draft.bankAccountHolder}
                onChange={(e) => setDraft({ ...draft, bankAccountHolder: e.target.value })}
                className="w-full px-3 py-2 text-sm border font-normal"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
            <label className="block space-y-1 text-xs font-bold">
              <span>رقم الحساب / IBAN</span>
              <input
                type="text"
                dir="ltr"
                value={draft.bankIban}
                onChange={(e) => setDraft({ ...draft, bankIban: e.target.value })}
                className="w-full px-3 py-2 text-xs border font-mono-num"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </label>
          </div>
        </div>
      </section>

      {/* Bottom Save & Reset Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetAll();
                setConfirmReset(false);
              }}
              className="px-4 py-2 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--bad-bg)',
                color: 'var(--bad-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              تأكيد استعادة البيانات الافتراضية
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 text-xs font-bold border cursor-pointer"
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
            onClick={() => setConfirmReset(true)}
            className="px-4 py-2 text-xs font-bold border inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-btn)',
              color: 'var(--fg-muted)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>استعادة الإعدادات الافتراضية</span>
          </button>
        )}

        <button
          type="submit"
          className="px-7 py-3 text-sm font-extrabold cursor-pointer"
          style={{
            backgroundColor: 'var(--accent-strong)',
            color: 'var(--accent-fg)',
            borderRadius: 'var(--radius-btn)',
          }}
        >
          حفظ التغييرات
        </button>
      </div>
    </form>
  );
}
