import { MessageCircle, ShoppingBag, Tag } from 'lucide-react';
import { ShoeProduct, StoreSettings } from '../types';
import { ShoeVisual } from './ShoeVisual';
import {
  buildWhatsAppUrl,
  copyImageToClipboard,
  formatMoney,
  getDiscountPercent,
} from '../utils/helpers';

interface OffersViewProps {
  products: ShoeProduct[];
  settings: StoreSettings;
  canManageOffers: boolean;
  onSelectProduct: (product: ShoeProduct) => void;
  onQuickAdd: (product: ShoeProduct, size: number, color: string) => void;
  onManageOffers: () => void;
}

export function OffersView({
  products,
  settings,
  canManageOffers,
  onSelectProduct,
  onQuickAdd,
  onManageOffers,
}: OffersViewProps) {
  const offerProducts = products.filter(
    (p) => p.isOffer || (p.oldPrice !== undefined && p.oldPrice > p.price)
  );

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section
        className="border p-7 sm:p-9 flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-bold" style={{ color: 'var(--accent-soft-fg)' }}>
            <Tag className="w-4 h-4" />
            <span>عروض وتخفيضات {settings.shopName}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
            صفحة العروض الحصرية بالشيكل
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--fg-muted)' }}>
            تصفح الموديلات المخفضة حالياً واستفد من التوفير المباشر. جميع العروض تشمل الدفع عبر جوال بي أو المحفظة أو التحويل البنكي مع إرفاق صورة الإشعار.
          </p>
        </div>

        {canManageOffers && (
          <div className="shrink-0">
            <button
              type="button"
              onClick={onManageOffers}
              className="px-5 py-3 text-sm font-bold border whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-canvas)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              تعديل العروض من الإدارة
            </button>
          </div>
        )}
      </section>

      {/* Offers Grid */}
      {offerProducts.length === 0 ? (
        <div
          className="p-12 text-center border"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <p className="text-lg font-bold">لا توجد عروض نشطة حالياً</p>
          <p className="text-sm mt-1.5" style={{ color: 'var(--fg-muted)' }}>
            يمكنك تفعيل عرض خاص لأي موديل وتحديد السعر القديم من تبويب إدارة الموديلات.
          </p>
          <button
            type="button"
            onClick={onManageOffers}
            className="mt-5 px-5 py-2.5 text-sm font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--accent-strong)',
              color: 'var(--accent-fg)',
              borderRadius: 'var(--radius-btn)',
            }}
          >
            إضافة عرض الآن
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {offerProducts.map((product) => {
            const discount = getDiscountPercent(product.price, product.oldPrice);
            const saved =
              product.oldPrice && product.oldPrice > product.price
                ? product.oldPrice - product.price
                : 0;

            return (
              <article
                key={product.id}
                className="group border overflow-hidden flex flex-col"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="aspect-[4/3] w-full overflow-hidden cursor-pointer text-start"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  <ShoeVisual
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div
                      className="flex items-center justify-between gap-2 text-xs font-bold"
                      style={{ color: 'var(--fg-muted)' }}
                    >
                      <span>{product.offerLabel || product.category}</span>
                      {discount > 0 && (
                        <span className="tabular-nums" style={{ color: 'var(--bad-fg)' }}>
                          خصم {discount}% · وفّر {formatMoney(saved, settings.currency)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-start w-full mt-1.5 cursor-pointer"
                    >
                      <h2 className="font-display text-lg font-extrabold">{product.name}</h2>
                    </button>

                    <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--fg-muted)' }}>
                      {product.description}
                    </p>
                  </div>

                  <div
                    className="pt-3 border-t flex items-center justify-between gap-3"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-extrabold tabular-nums">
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

                    <div className="flex items-center gap-1.5 shrink-0">
                      {(settings.showSupervisorContact || settings.showOwnerContact) && (
                        <a
                          href={buildWhatsAppUrl(
                            settings.showSupervisorContact
                              ? settings.supervisorWhatsapp
                              : settings.ownerWhatsapp,
                            [
                              `مرحباً ${settings.shopName}، أستفسر عن العرض: ${product.name}`,
                              `السعر بعد الخصم: ${formatMoney(product.price, settings.currency)}`,
                            ].join('\n'),
                            settings.phonePrefix
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            void copyImageToClipboard(product.image);
                          }}
                          aria-label={`استفسار واتساب عن ${product.name}`}
                          title="استفسار عبر واتساب"
                          className="px-3 py-2 text-xs font-bold border inline-flex items-center gap-1 whitespace-nowrap hover:opacity-85"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-hairline)',
                            borderRadius: 'var(--radius-btn)',
                          }}
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>واتساب</span>
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          onQuickAdd(
                            product,
                            product.sizes[0] ?? 41,
                            product.colors[0] ?? 'أسود'
                          )
                        }
                        disabled={product.stock <= 0}
                        className="px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: 'var(--accent-strong)',
                          color: 'var(--accent-fg)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>اطلب العرض</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
