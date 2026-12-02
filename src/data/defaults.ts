import { ComfortToneId, LayoutStyleId, ShoeProduct, StoreSettings } from '../types';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_footwear_showcase_1796235214763.jpg';

export const STUDIO_IMAGE_PRESETS: { label: string; path: string }[] = [
  { label: 'سنيكرز جلد أبيض ورملي', path: '/src/assets/images/shoe_sneaker_urban_1796235215906.jpg' },
  { label: 'حذاء رياضي فحمي وذهبي', path: '/src/assets/images/shoe_runner_sport_1796235215865.jpg' },
  { label: 'لوفر شمواه إسبريسو', path: '/src/assets/images/shoe_loafer_classic_1796235216257.jpg' },
  { label: 'بوت تشيلسي جلد أسود', path: '/src/assets/images/shoe_boot_chelsea_1796235215410.jpg' },
  { label: 'حذاء يومي زيتوني وكريمي', path: '/src/assets/images/shoe_slipon_canvas_1796235216256.jpg' },
  { label: 'رسم استوديو: سنيكرز أبيض', path: 'svg:sneaker' },
  { label: 'رسم استوديو: حذاء رسمي', path: 'svg:loafer' },
  { label: 'رسم استوديو: بوت شتوي', path: 'svg:boot' },
];

export const LAYOUT_PATTERNS: {
  id: LayoutStyleId;
  name: string;
  desc: string;
}[] = [
  {
    id: 'boutique-classic',
    name: 'نمط البوتيك الكلاسيكي',
    desc: 'بانر عروض الأسبوع مع شبكة الموديلات ومقاسات مدمجة على الصورة',
  },
  {
    id: 'boutique-wide',
    name: 'نمط المعرض المزدوج',
    desc: 'بطاقات عرض واسعة بعمودين مع إبراز الوصف وزر طلب مباشر',
  },
  {
    id: 'boutique-editorial',
    name: 'نمط الواجهة التحريرية',
    desc: 'تقسيم جانبي أنيق للبانر مع إبراز ثنائي لأقوى العروض في الأعلى',
  },
  {
    id: 'boutique-compact',
    name: 'نمط الكتالوج السريع',
    desc: 'عرض مدمج بـ 4 أعمدة لتصفح أكبر عدد من الموديلات في شاشة واحدة',
  },
];

export const COMFORT_TONES: {
  id: ComfortToneId;
  name: string;
  desc: string;
  previewBg: string;
  previewAccent: string;
}[] = [
  {
    id: 'pure-white',
    name: 'أبيض نقي',
    desc: 'خلفية بيضاء نظيفة وواضحة لإبراز المنتجات',
    previewBg: '#ffffff',
    previewAccent: '#7f6644',
  },
  {
    id: 'soft-sand',
    name: 'رملي دافئ ناعم',
    desc: 'درجة هادئة مريحة للعين بدون سطوع حاد',
    previewBg: '#f4f1ea',
    previewAccent: '#7f6644',
  },
  {
    id: 'calm-sage',
    name: 'أخضر مريمية هادئ',
    desc: 'لون نباتي لطيف يمنح تصفحاً مريحاً ومستقراً',
    previewBg: '#eff3ef',
    previewAccent: '#4c6b57',
  },
  {
    id: 'mist-slate',
    name: 'أزرق ضبابي مريح',
    desc: 'درجة ضبابية هادئة بتباين مريح للقراءة',
    previewBg: '#eff2f6',
    previewAccent: '#445c7a',
  },
  {
    id: 'soft-night',
    name: 'ليلي هادئ للعين',
    desc: 'وضع ليلي ناعم منخفض الإضاءة للتصفح المسائي',
    previewBg: '#15171a',
    previewAccent: '#c2a575',
  },
];

export const SHOP_ICON_PRESETS: { id: string; label: string }[] = [
  { id: 'shoe', label: 'أيقونة سنيكرز' },
  { id: 'classic', label: 'أيقونة حذاء رسمي' },
  { id: 'bag', label: 'أيقونة حقيبة متجر' },
  { id: 'crown', label: 'أيقونة تاج الفخامة' },
  { id: 'letter', label: 'أول حرف من الاسم' },
];

export const AD_BANNER_PRESETS: { id: string; label: string; desc: string }[] = [
  {
    id: 'design:boutique-gold',
    label: 'تصميم البوتيك الذهبي',
    desc: 'تصميم دافئ بإطار هندسي وصورة عرض مميزة',
  },
  {
    id: 'design:sport-edition',
    label: 'تصميم الإصدار الرياضي',
    desc: 'خلفية داكنة عصرية تبرز الحذاء الرياضي',
  },
  {
    id: 'design:classic-craft',
    label: 'تصميم الكلاسيك الفاخر',
    desc: 'أسلوب تحريري هادئ للأحذية الكلاسيكية',
  },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  shopName: 'متجر خطوة للأحذية',
  shopTagline: 'خصومات تتجدد باستمرار – الكمية محدودة',
  tickerText:
    'تعليمات الطلب: جميع الأسعار بالشيكل (₪) · اختر الموديل والمقاس المناسب · حوّل عبر جوال بي أو المحفظة أو التحويل البنكي · يرجى إرفاق صورة إشعار التحويل عند إتمام الطلب لتسريع التأكيد والشحن',
  currency: '₪',
  phonePrefix: '970',
  heroTitle: 'الأناقة الحقيقية وعروض دائماً',
  heroSubtitle: 'أجمل الموديلات وأسعار مناسبة للجميع بالشيكل',
  categories: ['سنيكرز', 'رياضي', 'كلاسيكي', 'أحذية شتوية'],
  ownerName: 'أبو أحمد (المالك)',
  ownerPin: '1234',
  ownerWhatsapp: '970599123456',
  showOwnerContact: false,
  supervisorName: 'إدارة المبيعات (المشرف)',
  supervisorWhatsapp: '970568123456',
  showSupervisorContact: true,
  supervisors: [
    {
      id: 'sup-1',
      name: 'المشرف العام',
      pin: '1111',
      whatsapp: '970568123456',
      canManageModels: true,
      canManageOrders: true,
    },
  ],
  jawwalPayName: 'متجر خطوة للأحذية',
  jawwalPayNumber: '0599123456',
  walletName: 'محفظة PalPay / ريفلكت',
  walletNumber: '0568123456',
  bankName: 'بنك فلسطين',
  bankAccountHolder: 'متجر خطوة للتجارة والأحذية',
  bankIban: 'PS00PALS0451001234567890',
  layoutStyle: 'boutique-classic',
  comfortTone: 'pure-white',
  customAccent: '',
  customBg: '',
  shopIcon: 'shoe',
  showAdBanner: true,
  adBannerImage: 'design:boutique-gold',
  adBannerBadge: 'إعلان مميز',
  adBannerTitle: 'تشكيلة الموسم الجديدة بأفخم الخامات',
  adBannerSubtitle: 'تصاميم مختارة بعناية وجودة عالية بالشيكل · اطلب الآن',
};

export const DEFAULT_PRODUCTS: ShoeProduct[] = [
  {
    id: 'shoe-1',
    name: 'أوربان كورت جلد طبيعي',
    brand: 'خطوة سيجنتشر',
    category: 'سنيكرز',
    price: 240,
    oldPrice: 295,
    isOffer: true,
    offerLabel: 'جديد',
    sizes: [40, 41, 42, 43, 44],
    colors: ['أبيض رملي', 'بيج'],
    stock: 14,
    image: '/src/assets/images/shoe_sneaker_urban_1796235215906.jpg',
    description: 'حذاء سنيكرز من الجلد الطبيعي الناعم بنعل مطاطي مريح للاستخدام اليومي الطويل.',
    featured: true,
  },
  {
    id: 'shoe-2',
    name: 'فيول رانر فحمي ذهبي',
    brand: 'أكتيف برو',
    category: 'رياضي',
    price: 210,
    oldPrice: 260,
    isOffer: true,
    offerLabel: 'عرض خاص',
    sizes: [39, 40, 41, 42, 43, 44, 45],
    colors: ['فحمي / ذهبي', 'أسود'],
    stock: 18,
    image: '/src/assets/images/shoe_runner_sport_1796235215865.jpg',
    description: 'حذاء جري شبكي خفيف الوزن بوسادة امتصاص صدمات مزدوجة وتثبيت محكم للكعب.',
    featured: true,
  },
  {
    id: 'shoe-3',
    name: 'لوفر إسبريسو شمواه',
    brand: 'ميلانو كرافت',
    category: 'كلاسيكي',
    price: 310,
    isOffer: false,
    sizes: [40, 41, 42, 43, 44],
    colors: ['بني إسبريسو', 'جملي'],
    stock: 9,
    image: '/src/assets/images/shoe_loafer_classic_1796235216257.jpg',
    description: 'لوفر كلاسيكي مخيط يدوياً من الشمواه الفاخر مع بطانة جلدية كاملة ونعل مرن.',
    featured: true,
  },
  {
    id: 'shoe-4',
    name: 'تشيلسي بوت جلد مطفي',
    brand: 'نورديك شوز',
    category: 'أحذية شتوية',
    price: 290,
    oldPrice: 350,
    isOffer: true,
    offerLabel: 'تخفيض شتوي',
    sizes: [40, 41, 42, 43, 44, 45],
    colors: ['أسود مطفي'],
    stock: 7,
    image: '/src/assets/images/shoe_boot_chelsea_1796235215410.jpg',
    description: 'بوت تشيلسي مقاوم للرطوبة من الجلد الطبيعي المحبب مع مطاط جانبي مريح للارتداء السريع.',
    featured: false,
  },
  {
    id: 'shoe-5',
    name: 'سوييد كاجوال زيتوني',
    brand: 'خطوة سيجنتشر',
    category: 'سنيكرز',
    price: 185,
    isOffer: false,
    sizes: [38, 39, 40, 41, 42, 43],
    colors: ['زيتوني', 'كحلي'],
    stock: 21,
    image: '/src/assets/images/shoe_slipon_canvas_1796235216256.jpg',
    description: 'تصميم يومي عصري من الشمواه الزيتوني ونعل كريمي خفيف مناسب للمشي والعمل.',
    featured: false,
  },
  {
    id: 'shoe-6',
    name: 'إصدار الاستوديو الكلاسيكي',
    brand: 'تراث',
    category: 'كلاسيكي',
    price: 225,
    oldPrice: 270,
    isOffer: true,
    offerLabel: 'كمية محدودة',
    sizes: [40, 41, 42, 43],
    colors: ['أسود كلاسيكي', 'بني داكن'],
    stock: 6,
    image: 'svg:loafer',
    description: 'حذاء رسمي أنيق مناسب للمناسبات والعمل مع نعل طبي مريح للوقوف الطويل.',
    featured: false,
  },
];
