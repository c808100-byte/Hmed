import { useState } from 'react';
import { Download, MessageCircle, Share2, ShoppingBag, X } from 'lucide-react';
import { ShoeProduct, StoreSettings } from '../types';
import { ShoeVisual } from './ShoeVisual';
import {
  buildWhatsAppUrl,
  copyImageToClipboard,
  formatMoney,
  getDiscountPercent,
  imageSourceToFile,
  normalizeWhatsappNumber,
  triggerImageDownload,
} from '../utils/helpers';

interface ProductModalProps {
  product: ShoeProduct;
  settings: StoreSettings;
  onClose: () => void;
  onAddToCart: (product: ShoeProduct, size: number, color: string) => void;
}

export function ProductModal({
  product,
  settings,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<number>(product.sizes[0] ?? 41);
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] ?? 'أسود');
  const [shareStatus, setShareStatus] = useState('');
  const [sharing, setSharing] = useState(false);

  const discount = getDiscountPercent(product.price, product.oldPrice);
  const formattedSupervisorWa = normalizeWhatsappNumber(
    settings.supervisorWhatsapp,
    settings.phonePrefix
  );
  const inquiryMsg = [
    `مرحباً ${settings.shopName}، أستفسر عن موديل: ${product.name}`,
    `المقاس المطلوب: ${selectedSize} | اللون: ${selectedColor}`,
    `السعر: ${formatMoney(product.price, settings.currency)}`,
  ].join('\n');

  const handleShareModelWithInquiry = async () => {
    setShareStatus('');
    setSharing(true);
    try {
      const file = await imageSourceToFile(product.image, `${product.name}-${selectedSize}`);
      if (
        file &&
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: `${product.name} — ${settings.shopName}`,
          text: inquiryMsg,
          files: [file],
        });
        setShareStatus('تمت مشاركة صورة الموديل مع الاستفسار بدون روابط.');
      } else {
        const copiedImg = await copyImageToClipboard(product.image);
        if (copiedImg) {
          setShareStatus(
            'تم نسخ صورة الموديل نفسها؛ افتح واتساب المشرف وألصق الصورة مباشرة في المحادثة.'
          );
        } else {
          triggerImageDownload(product.image, `${product.name}.jpg`);
          setShareStatus(
            'تم تنزيل صورة الموديل على جهازك؛ أرفقها مباشرة في محادثة واتساب المشرف.'
          );
        }
      }
    } catch {
      setShareStatus('يمكنك حفظ الصورة أو إرسالها مباشرة عبر واتساب المشرف أدناه.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden border shadow-xl max-h-[92vh] overflow-y-auto"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          {/* Media column */}
          <div
            className="relative aspect-[4/3] md:aspect-auto md:min-h-[380px]"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <ShoeVisual src={product.image} alt={product.name} className="w-full h-full" />
          </div>

          {/* Contiguous Purchase Module */}
          <div className="p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div className="text-xs font-medium" style={{ color: 'var(--fg-muted)' }}>
                  <span>{product.brand}</span>
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{product.category}</span>
                  {discount > 0 && (
                    <>
                      <span className="mx-1.5" aria-hidden="true">·</span>
                      <span style={{ color: 'var(--bad-fg)' }} className="font-bold">
                        وفر {discount}%
                      </span>
                    </>
                  )}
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

              <h2 className="font-display text-2xl font-extrabold mt-2">{product.name}</h2>

              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-2xl font-extrabold tabular-nums">
                  {formatMoney(product.price, settings.currency)}
                </span>
                {product.oldPrice && product.oldPrice > product.price && (
                  <span
                    className="text-sm line-through tabular-nums"
                    style={{ color: 'var(--fg-muted)' }}
                  >
                    {formatMoney(product.oldPrice, settings.currency)}
                  </span>
                )}
              </div>

              <p className="text-sm mt-3 leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
                {product.description}
              </p>

              {/* Size Selector */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  <span>اختر المقاس الأوروبي</span>
                  <span className="tabular-nums" style={{ color: 'var(--fg-muted)' }}>
                    المتوفر بالمخزون: {product.stock}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => {
                    const active = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className="min-w-[44px] h-10 px-3 text-sm font-bold tabular-nums border cursor-pointer transition-colors"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor: active ? 'var(--accent-strong)' : 'var(--bg-canvas)',
                          color: active ? 'var(--accent-fg)' : 'var(--fg-primary)',
                          borderColor: active ? 'var(--accent-strong)' : 'var(--border-hairline)',
                        }}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Selector */}
              <div className="mt-4">
                <div className="text-xs font-bold mb-2">اللون</div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => {
                    const active = selectedColor === color;
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className="px-3 py-1.5 text-xs font-bold border cursor-pointer transition-colors whitespace-nowrap"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          color: active ? 'var(--accent-soft-fg)' : 'var(--fg-primary)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                        }}
                      >
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => {
                  onAddToCart(product, selectedSize, selectedColor);
                  onClose();
                }}
                className="w-full py-3 px-5 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-fg)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{product.stock > 0 ? 'أضف إلى السلة' : 'نفدت الكمية حالياً'}</span>
              </button>

              {(settings.showOwnerContact || settings.showSupervisorContact) && (
                <div className="space-y-2">
                  {!product.image.startsWith('svg:') && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={sharing}
                        onClick={handleShareModelWithInquiry}
                        className="flex-1 py-2.5 px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 hover:opacity-85 cursor-pointer whitespace-nowrap disabled:opacity-60"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <Share2 className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {sharing ? 'جاري التجهيز...' : 'مشاركة صورة الموديل مع الاستفسار'}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerImageDownload(product.image, `${product.name}.jpg`)}
                        title="حفظ صورة الموديل"
                        aria-label="حفظ صورة الموديل"
                        className="py-2.5 px-3 text-xs font-bold border inline-flex items-center justify-center hover:opacity-85 cursor-pointer shrink-0"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {shareStatus && (
                    <p
                      className="text-[11px] font-bold p-2 border"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-soft-fg)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      {shareStatus}
                    </p>
                  )}

                  <div
                    className={`grid gap-2 ${
                      settings.showOwnerContact && settings.showSupervisorContact
                        ? 'grid-cols-2'
                        : 'grid-cols-1'
                    }`}
                  >
                    {settings.showOwnerContact && (
                      <a
                        href={buildWhatsAppUrl(
                          settings.ownerWhatsapp,
                          inquiryMsg,
                          settings.phonePrefix
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          void copyImageToClipboard(product.image);
                        }}
                        className="py-2.5 px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 hover:opacity-85 whitespace-nowrap"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">واتساب المالك</span>
                      </a>
                    )}
                    {settings.showSupervisorContact && (
                      <a
                        href={buildWhatsAppUrl(
                          settings.supervisorWhatsapp,
                          inquiryMsg,
                          settings.phonePrefix
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          void copyImageToClipboard(product.image);
                        }}
                        className="py-2.5 px-3 text-xs font-bold border inline-flex items-center justify-center gap-1.5 hover:opacity-85 whitespace-nowrap"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">
                          واتساب المشرف ({formattedSupervisorWa ? `+${formattedSupervisorWa}` : settings.supervisorName})
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
