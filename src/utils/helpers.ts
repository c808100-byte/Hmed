import { CartItem, PaymentMethodId, StoreSettings } from '../types';

export function formatMoney(amount: number, currency = '₪'): string {
  const num = Number.isFinite(amount) ? amount : 0;
  return `${num.toLocaleString('en-US', { maximumFractionDigits: 2 })} ${currency}`;
}

export function getDiscountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function normalizeWhatsappNumber(raw: string, phonePrefix = '970'): string {
  const digits = raw.replace(/[^\d]/g, '');
  if (!digits) return '';
  const cleanPrefix = phonePrefix.replace(/[^\d]/g, '');
  if (!cleanPrefix) return digits;
  if (digits.startsWith(cleanPrefix)) return digits;
  if (digits.startsWith('0')) {
    return `${cleanPrefix}${digits.slice(1)}`;
  }
  return digits;
}

export function buildWhatsAppUrl(
  phone: string,
  message: string,
  phonePrefix = '970'
): string {
  const clean = normalizeWhatsappNumber(phone, phonePrefix);
  const encoded = encodeURIComponent(message);
  return clean ? `https://wa.me/${clean}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function getPaymentMethodLabel(method: PaymentMethodId): string {
  switch (method) {
    case 'jawwal_pay':
      return 'جوال بي (Jawwal Pay)';
    case 'wallet':
      return 'محفظة إلكترونية';
    case 'bank':
      return 'تحويل بنكي';
  }
}

export function buildOrderWhatsAppMessage(params: {
  settings: StoreSettings;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  customerCity: string;
  notes: string;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethodId;
  transferRef: string;
}): string {
  const {
    settings,
    orderCode,
    customerName,
    customerPhone,
    customerCity,
    notes,
    items,
    total,
    paymentMethod,
    transferRef,
  } = params;

  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.name} | مقاس ${item.size} | لون ${item.color} × ${item.qty} = ${formatMoney(item.price * item.qty, settings.currency)}`
  );

  return [
    `مرحباً ${settings.shopName}، طلب جديد رقم: ${orderCode}`,
    `------------------------`,
    `الزبون: ${customerName}`,
    `الجوال: ${customerPhone}`,
    `العنوان: ${customerCity}`,
    `طريقة الدفع: ${getPaymentMethodLabel(paymentMethod)}`,
    transferRef ? `مرجع التحويل: ${transferRef}` : null,
    `------------------------`,
    `الأصناف المطلوبة:`,
    ...lines,
    `------------------------`,
    `الإجمالي: ${formatMoney(total, settings.currency)}`,
    notes ? `ملاحظات: ${notes}` : null,
    `مرفق مع الرسالة صورة الموديل المختار وصورة إشعار التحويل.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function imageSourceToFile(
  src: string,
  filename: string
): Promise<File | null> {
  if (!src || src.startsWith('svg:')) return null;
  try {
    const response = await fetch(src);
    const blob = await response.blob();
    const ext = blob.type.includes('png') ? 'png' : 'jpg';
    const safeName = filename.endsWith(`.${ext}`) ? filename : `${filename}.${ext}`;
    return new File([blob], safeName, { type: blob.type || 'image/jpeg' });
  } catch {
    return null;
  }
}

export function triggerImageDownload(src: string, filename: string): void {
  if (!src || src.startsWith('svg:')) return;
  const link = document.createElement('a');
  link.href = src;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function copyImageToClipboard(src: string): Promise<boolean> {
  if (
    !src ||
    src.startsWith('svg:') ||
    typeof navigator === 'undefined' ||
    !navigator.clipboard ||
    typeof navigator.clipboard.write !== 'function' ||
    typeof ClipboardItem === 'undefined'
  ) {
    return false;
  }
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('load failed'));
      img.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width || 600;
    canvas.height = img.naturalHeight || img.height || 450;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((blob) => resolve(blob), 'image/png')
    );
    if (!pngBlob) return false;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    return true;
  } catch {
    return false;
  }
}

export async function compressImageToDataUrl(
  file: File,
  maxWidth = 900,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) {
        reject(new Error('ملف الصورة فارغ'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(result);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
