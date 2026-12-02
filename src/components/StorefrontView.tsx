import { useMemo, useState } from 'react';
import { Search, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { ShoeCategory, ShoeProduct, StoreSettings } from '../types';
import { AdBannerVisual } from './AdBannerVisual';
import { ShoeVisual } from './ShoeVisual';
import { formatMoney, getDiscountPercent } from '../utils/helpers';

interface StorefrontViewProps {
  products: ShoeProduct[];
  settings: StoreSettings;
  onSelectProduct: (product: ShoeProduct) => void;
  onQuickAdd: (product: ShoeProduct, size: number, color: string) => void;
  onGoOffers: () => void;
}

const FALLBACK_CATEGORIES = ['سنيكرز', 'رياضي', 'كلاسيكي', 'أحذية شتوية'];

export function StorefrontView({
  products,
  settings,
  onSelectProduct,
  onQuickAdd,
  onGoOffers,
}: StorefrontViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<ShoeCategory>('الكل');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const categoriesList = useMemo(() => {
    const custom =
      Array.isArray(settings.categories) && settings.categories.length > 0
        ? settings.categories
        : FALLBACK_CATEGORIES;
    return ['الكل', ...custom];
  }, [settings.categories]);

  const activeCategory = categoriesList.includes(category) ? category : 'الكل';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      const catOk = activeCategory === 'الكل' || p.category === activeCategory;
      const textOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catOk && textOk;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, activeCategory, sortBy]);

  const offerProducts = useMemo(
    () => products.filter((p) => p.isOffer || (p.oldPrice && p.oldPrice > p.price)),
    [products]
  );

  const style = settings.layoutStyle;

  const gridClass =
    style === 'boutique-wide'
      ? 'grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8'
      : style === 'boutique-compact'
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5'
      : 'grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6';

  return (
    <div className="space-y-7 pb-8 md:pb-0">
      {/* 0. Top Distinctive Advertisement Banner (Above Weekly Offers) */}
      {settings.showAdBanner && (
        <section aria-label="إعلان المتجر">
          <AdBannerVisual settings={settings} onClick={onGoOffers} />
        </section>
      )}

      {/* 1. Weekly Offers Section Header (Hero box removed per user request) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              عروض هذا الأسبوع
            </h1>
            <p className="text-xs sm:text-sm mt-0.5" style={{ color: 'var(--fg-muted)' }}>
              {settings.shopTagline}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoOffers}
            className="text-sm font-extrabold whitespace-nowrap shrink-0 cursor-pointer hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            كل العروض ({offerProducts.length})
          </button>
        </div>

        {style === 'boutique-editorial' && offerProducts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {offerProducts.slice(0, 2).map((offer) => {
              const disc = getDiscountPercent(offer.price, offer.oldPrice);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectProduct(offer)}
                  className="border p-4 flex items-center gap-4 text-start cursor-pointer hover:opacity-95"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div
                    className="w-28 h-24 rounded-xl overflow-hidden shrink-0"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <ShoeVisual src={offer.image} alt={offer.name} className="w-full h-full" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
                      {disc > 0 ? `خصم ${disc}%` : offer.offerLabel || 'عرض خاص'}
                    </div>
                    <div className="font-display text-base font-extrabold truncate mt-0.5">
                      {offer.name}
                    </div>
                    <div className="flex items-baseline gap-2 mt-1.5">
                      <span
                        className="text-base font-extrabold tabular-nums"
                        style={{ color: 'var(--accent)' }}
                      >
                        {formatMoney(offer.price, settings.currency)}
                      </span>
                      {offer.oldPrice && (
                        <span
                          className="text-xs line-through tabular-nums"
                          style={{ color: 'var(--fg-muted)' }}
                        >
                          {formatMoney(offer.oldPrice, settings.currency)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Product Catalog Section */}
      <section id="catalog-grid" className="space-y-5">
        {/* Search & Category Filter Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap items-center gap-1">
            {categoriesList.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="px-2.5 sm:px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 border cursor-pointer transition-colors"
                  style={{
                    borderRadius: 'var(--radius-btn)',
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                    color: active ? '#ffffff' : 'var(--fg-primary)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 sm:w-56">
              <Search
                className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'var(--fg-muted)' }}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن موديل..."
                className="w-full pr-9 pl-3 py-2 text-xs sm:text-sm border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              />
            </div>

            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 shrink-0 hidden sm:block" style={{ color: 'var(--fg-muted)' }} />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
                aria-label="ترتيب الموديلات"
                className="py-2 px-2.5 text-xs sm:text-sm border"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <option value="featured">الأكثر تميزاً</option>
                <option value="price_asc">الأقل سعراً</option>
                <option value="price_desc">الأعلى سعراً</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        {filtered.length === 0 ? (
          <div
            className="p-12 text-center border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              borderRadius: 'var(--radius-card)',
            }}
          >
            <p className="text-base font-bold">لا توجد موديلات مطابقة لبحثك</p>
            <p className="text-sm mt-1" style={{ color: 'var(--fg-muted)' }}>
              جرّب تغيير التصنيف أو مسح نص البحث.
            </p>
          </div>
        ) : (
          <div className={`grid ${gridClass}`}>
            {filtered.map((product) => (
                <article
                  key={product.id}
                  className="group border overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  {/* Shoe Image Frame */}
                  <div
                    className="relative aspect-[4/3] w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="w-full h-full block cursor-pointer"
                    >
                      <ShoeVisual
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </button>

                    {/* Optional status corner tag (without percentage) */}
                    {product.offerLabel && (
                      <div className="absolute top-2.5 left-2.5 flex flex-col items-end gap-1 pointer-events-none">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#38332e]/85 text-white">
                          {product.offerLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                    <div>
                      <div className="text-[11px] sm:text-xs" style={{ color: 'var(--fg-muted)' }}>
                        {product.category}
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="text-start w-full mt-0.5 cursor-pointer"
                      >
                        <h3 className="font-display text-sm sm:text-base font-extrabold leading-snug line-clamp-1">
                          {product.name}
                        </h3>
                      </button>

                      {style === 'boutique-wide' && (
                        <p className="text-xs mt-1.5 line-clamp-2" style={{ color: 'var(--fg-muted)' }}>
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span
                          className="text-base sm:text-lg font-extrabold tabular-nums"
                          style={{ color: 'var(--accent)' }}
                        >
                          {formatMoney(product.price, settings.currency)}
                        </span>
                        {product.oldPrice && product.oldPrice > product.price && (
                          <span
                            className="text-[11px] sm:text-xs line-through tabular-nums"
                            style={{ color: 'var(--fg-muted)' }}
                          >
                            {formatMoney(product.oldPrice, settings.currency)}
                          </span>
                        )}
                      </div>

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
                        aria-label={`أضف ${product.name} للسلة`}
                        className="p-2 sm:px-3 sm:py-1.5 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: '#ffffff',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">أضف</span>
                      </button>
                    </div>
                  </div>
                </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
