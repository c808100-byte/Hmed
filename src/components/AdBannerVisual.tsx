import { ArrowLeft, Sparkles } from 'lucide-react';
import { StoreSettings } from '../types';

interface AdBannerVisualProps {
  settings: StoreSettings;
  onClick?: () => void;
  compactPreview?: boolean;
}

const DESIGN_META: Record<
  string,
  {
    bgStyle: string;
    textColor: string;
    mutedColor: string;
    badgeBg: string;
    badgeFg: string;
    ringColor: string;
    shoeSrc: string;
  }
> = {
  'design:boutique-gold': {
    bgStyle: 'linear-gradient(125deg, #2b2318 0%, #4e3d28 52%, #7f6644 100%)',
    textColor: '#faf7f2',
    mutedColor: '#e6dccb',
    badgeBg: '#dcb54e',
    badgeFg: '#221a10',
    ringColor: 'rgba(220, 181, 78, 0.25)',
    shoeSrc: '/src/assets/images/shoe_sneaker_urban_1796235215906.jpg',
  },
  'design:sport-edition': {
    bgStyle: 'linear-gradient(125deg, #161c24 0%, #263447 55%, #3d526b 100%)',
    textColor: '#f3f6fa',
    mutedColor: '#c9d4e3',
    badgeBg: '#e4b85b',
    badgeFg: '#161c24',
    ringColor: 'rgba(228, 184, 91, 0.22)',
    shoeSrc: '/src/assets/images/shoe_runner_sport_1796235215865.jpg',
  },
  'design:classic-craft': {
    bgStyle: 'linear-gradient(125deg, #212b25 0%, #374b3f 55%, #4c6b57 100%)',
    textColor: '#f4f7f4',
    mutedColor: '#d0ddd4',
    badgeBg: '#ead8b1',
    badgeFg: '#212b25',
    ringColor: 'rgba(234, 216, 177, 0.24)',
    shoeSrc: '/src/assets/images/shoe_loafer_classic_1796235216257.jpg',
  },
};

export function AdBannerVisual({
  settings,
  onClick,
  compactPreview = false,
}: AdBannerVisualProps) {
  const src = settings.adBannerImage || 'design:boutique-gold';
  const isPresetDesign = src.startsWith('design:');
  const design = DESIGN_META[src] || DESIGN_META['design:boutique-gold'];

  if (!isPresetDesign) {
    // Custom uploaded advertisement image
    return (
      <div
        onClick={onClick}
        role={onClick ? 'button' : undefined}
        tabIndex={onClick ? 0 : undefined}
        onKeyDown={(e) => {
          if (onClick && (e.key === 'Enter' || e.key === ' ')) onClick();
        }}
        className={`relative rounded-3xl overflow-hidden border group ${
          compactPreview ? 'h-40 sm:h-48' : 'h-44 sm:h-64'
        } ${onClick ? 'cursor-pointer' : ''}`}
        style={{
          borderColor: 'var(--border-hairline)',
          backgroundColor: 'var(--bg-subtle)',
        }}
      >
        <img
          src={src}
          alt={settings.adBannerTitle || `إعلان ${settings.shopName}`}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />
        {(settings.adBannerBadge || settings.adBannerTitle) && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent flex items-end p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 w-full text-white">
              <div className="space-y-1">
                {settings.adBannerBadge && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                    style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{settings.adBannerBadge}</span>
                  </span>
                )}
                {settings.adBannerTitle && (
                  <div className="font-display text-base sm:text-xl font-extrabold leading-snug">
                    {settings.adBannerTitle}
                  </div>
                )}
              </div>
              {onClick && (
                <span
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: '#ffffff' }}
                >
                  <span>عرض التفاصيل</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Distinctive designed boutique promotional banner
  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) onClick();
      }}
      className={`relative rounded-3xl overflow-hidden border group ${
        compactPreview ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      } ${onClick ? 'cursor-pointer' : ''}`}
      style={{
        background: design.bgStyle,
        borderColor: 'var(--border-hairline)',
        color: design.textColor,
      }}
    >
      {/* Decorative architectural rings */}
      <div
        aria-hidden="true"
        className="absolute -left-12 -top-12 w-48 h-48 rounded-full border-2 pointer-events-none"
        style={{ borderColor: design.ringColor }}
      />
      <div
        aria-hidden="true"
        className="absolute right-1/3 -bottom-16 w-56 h-56 rounded-full border pointer-events-none"
        style={{ borderColor: design.ringColor }}
      />

      <div className="relative z-10 grid grid-cols-12 items-center gap-4 sm:gap-6">
        <div className="col-span-7 sm:col-span-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {settings.adBannerBadge && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold"
                style={{ backgroundColor: design.badgeBg, color: design.badgeFg }}
              >
                <Sparkles className="w-3 h-3" />
                <span>{settings.adBannerBadge}</span>
              </span>
            )}
            <span className="text-[11px] font-bold opacity-80">{settings.shopName}</span>
          </div>

          <h2
            className={`font-display font-extrabold leading-snug ${
              compactPreview ? 'text-base sm:text-lg' : 'text-lg sm:text-2xl'
            }`}
          >
            {settings.adBannerTitle || 'تشكيلة الموسم الجديدة بأفخم الخامات'}
          </h2>

          {settings.adBannerSubtitle && (
            <p
              className={`leading-relaxed line-clamp-2 ${
                compactPreview ? 'text-[11px]' : 'text-xs sm:text-sm'
              }`}
              style={{ color: design.mutedColor }}
            >
              {settings.adBannerSubtitle}
            </p>
          )}

          {onClick && (
            <div className="pt-1">
              <span
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-extrabold transition-transform group-hover:-translate-x-0.5"
                style={{ backgroundColor: design.badgeBg, color: design.badgeFg }}
              >
                <span>تصفح العروض الآن</span>
                <ArrowLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          )}
        </div>

        <div className="col-span-5 sm:col-span-4 flex justify-end">
          <div
            className={`relative w-full max-w-[190px] overflow-hidden rounded-2xl border-2 shadow-lg rotate-[-2deg] transition-transform duration-300 group-hover:rotate-0 ${
              compactPreview ? 'aspect-[4/3]' : 'aspect-[4/3] sm:aspect-[5/4]'
            }`}
            style={{ borderColor: design.badgeBg }}
          >
            <img
              src={design.shoeSrc}
              alt={settings.adBannerTitle || settings.shopName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
