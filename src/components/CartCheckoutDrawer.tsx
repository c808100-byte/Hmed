import { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ImagePlus,
  Landmark,
  MessageCircle,
  Minus,
  Plus,
  Share2,
  Smartphone,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, PaymentMethodId, StoreSettings } from '../types';
import { ShoeVisual } from './ShoeVisual';
import {
  buildOrderWhatsAppMessage,
  buildWhatsAppUrl,
  compressImageToDataUrl,
  copyImageToClipboard,
  formatMoney,
  getPaymentMethodLabel,
  imageSourceToFile,
  normalizeWhatsappNumber,
  triggerImageDownload,
} from '../utils/helpers';

interface CartCheckoutDrawerProps {
  open: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onSubmitOrder: (order: OrderRecord) => void;
}

export function CartCheckoutDrawer({
  open,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
}: CartCheckoutDrawerProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('jawwal_pay');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [transferRef, setTransferRef] = useState('');
  const [notes, setNotes] = useState('');
  const [sentToRole, setSentToRole] = useState<'owner' | 'supervisor'>(
    settings.showSupervisorContact ? 'supervisor' : 'owner'
  );
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [shareNote, setShareNote] = useState('');
  const [sharing, setSharing] = useState(false);

  if (!open) return null;

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(''), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleReceiptUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressImageToDataUrl(file, 900, 0.78);
      setReceiptDataUrl(compressed);
      setReceiptFileName(file.name);
    } catch {
      setErrorMsg('تعذر تحميل صورة الإشعار، يرجى اختيار صورة صالحة.');
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('السلة فارغة، أضف حذاءً أولاً.');
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !customerCity.trim()) {
      setErrorMsg('يرجى تعبئة الاسم ورقم الجوال والمدينة لإتمام التوصيل.');
      return;
    }
    if (!receiptDataUrl) {
      setErrorMsg('يرجى إرفاق صورة إشعار التحويل قبل تأكيد الطلب.');
      return;
    }

    const effectiveRole: 'owner' | 'supervisor' =
      settings.showOwnerContact && settings.showSupervisorContact
        ? sentToRole
        : settings.showOwnerContact && !settings.showSupervisorContact
        ? 'owner'
        : 'supervisor';

    const orderCode = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      id: `order-${Date.now()}`,
      orderCode,
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerCity: customerCity.trim(),
      notes: notes.trim(),
      items: [...items],
      total,
      paymentMethod,
      transferRef: transferRef.trim(),
      receiptImageDataUrl: receiptDataUrl,
      receiptFileName: receiptFileName || 'اشعار-التحويل.jpg',
      sentToRole: effectiveRole,
      status: 'pending_review',
    };

    onSubmitOrder(newOrder);
    setConfirmedOrder(newOrder);
    setReceiptDataUrl('');
    setReceiptFileName('');
    setTransferRef('');
    setNotes('');
  };

  const targetPhone =
    confirmedOrder?.sentToRole === 'owner'
      ? settings.ownerWhatsapp
      : settings.supervisorWhatsapp;
  const targetName =
    confirmedOrder?.sentToRole === 'owner'
      ? settings.ownerName
      : settings.supervisorName;

  const formattedSupervisorPhone = normalizeWhatsappNumber(
    settings.supervisorWhatsapp,
    settings.phonePrefix
  );
  const formattedOwnerPhone = normalizeWhatsappNumber(
    settings.ownerWhatsapp,
    settings.phonePrefix
  );
  const formattedTargetPhone = normalizeWhatsappNumber(
    targetPhone,
    settings.phonePrefix
  );

  const waMessage = confirmedOrder
    ? buildOrderWhatsAppMessage({
        settings,
        orderCode: confirmedOrder.orderCode,
        customerName: confirmedOrder.customerName,
        customerPhone: confirmedOrder.customerPhone,
        customerCity: confirmedOrder.customerCity,
        notes: confirmedOrder.notes,
        items: confirmedOrder.items,
        total: confirmedOrder.total,
        paymentMethod: confirmedOrder.paymentMethod,
        transferRef: confirmedOrder.transferRef,
      })
    : '';

  const waUrl = confirmedOrder
    ? buildWhatsAppUrl(targetPhone, waMessage, settings.phonePrefix)
    : '#';

  const handleShareWithModelImages = async () => {
    if (!confirmedOrder) return;
    setShareNote('');
    setSharing(true);
    try {
      const files: File[] = [];
      const seenImages = new Set<string>();
      for (let i = 0; i < confirmedOrder.items.length; i++) {
        const item = confirmedOrder.items[i];
        if (!item.image || seenImages.has(item.image)) continue;
        seenImages.add(item.image);
        const file = await imageSourceToFile(item.image, `model-${i + 1}`);
        if (file) files.push(file);
      }
      if (confirmedOrder.receiptImageDataUrl) {
        const receiptFile = await imageSourceToFile(
          confirmedOrder.receiptImageDataUrl,
          `receipt-${confirmedOrder.orderCode}`
        );
        if (receiptFile) files.push(receiptFile);
      }

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        files.length > 0 &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files })
      ) {
        await navigator.share({
          title: `${settings.shopName} — ${confirmedOrder.orderCode}`,
          text: waMessage,
          files,
        });
        setShareNote('تم فتح مشاركة الصور والرسالة بدون روابط.');
      } else {
        const firstImg = confirmedOrder.items.find((i) => !i.image.startsWith('svg:'))?.image;
        const copiedImg = firstImg ? await copyImageToClipboard(firstImg) : false;
        setShareNote(
          copiedImg
            ? 'تم نسخ صورة الموديل نفسها؛ افتح محادثة واتساب أدناه وألصق الصورة مباشرة.'
            : 'متصفحك لا يدعم مشاركة الملفات تلقائياً؛ يمكنك حفظ صورة الموديل أعلاه وإرسالها عبر زر واتساب أدناه.'
        );
      }
    } catch {
      setShareNote('يمكنك إرسال الرسالة مباشرة عبر زر واتساب أدناه وحفظ صورة الموديل.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="سلة المشتريات والدفع"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg h-full flex flex-col border-r shadow-2xl overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div>
            <h2 className="font-display text-lg font-extrabold">
              {confirmedOrder ? 'تم استلام طلبك بنجاح' : 'سلة المشتريات والدفع'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--fg-muted)' }}>
              {confirmedOrder
                ? `رقم الطلب: ${confirmedOrder.orderCode}`
                : 'العملة المعتمدة: الشيكل (₪) · إرفاق إشعار التحويل'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmedOrder(null);
              onClose();
            }}
            aria-label="إغلاق السلة"
            className="p-2 rounded-lg cursor-pointer hover:opacity-75"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div
                className="p-4 border text-sm space-y-2"
                style={{
                  backgroundColor: 'var(--ok-bg)',
                  color: 'var(--ok-fg)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div className="font-extrabold">
                  تم حفظ الطلب ({confirmedOrder.orderCode}) مع صورة الإشعار
                </div>
                <p className="text-xs leading-relaxed">
                  اضغط على زر الواتساب أدناه لإرسال تفاصيل الطلب إلى {targetName}
                  {formattedTargetPhone ? ` (+${formattedTargetPhone})` : ''}، وأرفق صورة الإشعار مباشرة في المحادثة لتسريع التأكيد والشحن.
                </p>
              </div>

              <div
                className="p-4 border space-y-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-card)',
                }}
              >
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--fg-muted)' }}>طريقة الدفع</span>
                  <span className="font-bold">
                    {getPaymentMethodLabel(confirmedOrder.paymentMethod)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--fg-muted)' }}>الإجمالي المدفوع</span>
                  <span className="font-extrabold tabular-nums">
                    {formatMoney(confirmedOrder.total, settings.currency)}
                  </span>
                </div>

                {/* Selected Shoe Model Images Ready for WhatsApp */}
                <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="text-xs font-bold" style={{ color: 'var(--fg-muted)' }}>
                    صور الموديلات المختارة للإرسال مع الرسالة:
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {confirmedOrder.items.map((item, idx) => (
                      <div
                        key={item.key}
                        className="p-2 border space-y-1.5"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: 'var(--radius-btn)',
                        }}
                      >
                        <div className="aspect-[4/3] overflow-hidden rounded">
                          <ShoeVisual src={item.image} alt={item.name} className="w-full h-full" />
                        </div>
                        <div className="text-[11px] font-bold truncate">{item.name}</div>
                        {!item.image.startsWith('svg:') && (
                          <button
                            type="button"
                            onClick={() =>
                              triggerImageDownload(item.image, `${item.name}-${idx + 1}.jpg`)
                            }
                            className="w-full py-1 px-2 text-[11px] font-bold border inline-flex items-center justify-center gap-1 cursor-pointer hover:opacity-80"
                            style={{
                              borderColor: 'var(--border-hairline)',
                              borderRadius: '6px',
                            }}
                          >
                            <Download className="w-3 h-3" />
                            <span>حفظ الصورة</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                  <div className="text-xs font-bold mb-2" style={{ color: 'var(--fg-muted)' }}>
                    صورة الإشعار المرفقة ({confirmedOrder.receiptFileName})
                  </div>
                  <img
                    src={confirmedOrder.receiptImageDataUrl}
                    alt="صورة إشعار التحويل"
                    className="w-full max-h-44 object-contain border rounded-lg bg-white"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  />
                </div>
              </div>

              {shareNote && (
                <div
                  className="p-3 text-xs font-bold border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-soft-fg)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {shareNote}
                </div>
              )}

              <button
                type="button"
                disabled={sharing}
                onClick={handleShareWithModelImages}
                className="w-full py-3 px-5 text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--accent-strong)',
                  color: 'var(--accent-fg)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                <Share2 className="w-4 h-4" />
                <span>
                  {sharing
                    ? 'جاري تجهيز الصور...'
                    : 'مشاركة صور الموديلات والإشعار مع الرسالة'}
                </span>
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  const firstImg = confirmedOrder.items.find(
                    (i) => !i.image.startsWith('svg:')
                  )?.image;
                  if (firstImg) void copyImageToClipboard(firstImg);
                }}
                className="w-full py-3.5 px-5 text-sm font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center justify-center gap-2 transition-colors"
                style={{ borderRadius: 'var(--radius-btn)' }}
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>
                  إرسال الطلب عبر واتساب إلى {targetName}
                  {formattedTargetPhone ? ` (+${formattedTargetPhone})` : ''}
                </span>
              </a>

              <button
                type="button"
                onClick={() => {
                  setConfirmedOrder(null);
                  onClose();
                }}
                className="w-full py-2.5 px-4 text-sm font-bold border cursor-pointer"
                style={{
                  borderColor: 'var(--border-hairline)',
                  borderRadius: 'var(--radius-btn)',
                }}
              >
                العودة للمتجر
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="font-bold text-base">السلة فارغة حالياً</p>
              <p className="text-sm" style={{ color: 'var(--fg-muted)' }}>
                اختر حذاءً من المتجر أو العروض لإضافته إلى سلتك.
              </p>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handlePlaceOrder} className="space-y-6">
              {/* Items list */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="p-3 border flex items-center gap-3"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  >
                    <div
                      className="w-16 h-16 overflow-hidden shrink-0 border"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <ShoeVisual src={item.image} alt={item.name} className="w-full h-full" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold truncate">{item.name}</div>
                      <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--fg-muted)' }}>
                        مقاس {item.size} · {item.color}
                      </div>
                      <div className="text-sm font-extrabold mt-1 tabular-nums">
                        {formatMoney(item.price * item.qty, settings.currency)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="إنقاص الكمية"
                        className="w-7 h-7 flex items-center justify-center border cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: '6px',
                        }}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="زيادة الكمية"
                        className="w-7 h-7 flex items-center justify-center border cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          borderRadius: '6px',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label="حذف الصنف"
                        className="p-1.5 text-red-600 cursor-pointer hover:opacity-75"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment Method Selection */}
              <div className="space-y-3">
                <div className="text-sm font-extrabold">1. اختر وسيلة التحويل (بالشيكل)</div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'jawwal_pay' as const, label: 'جوال بي', Icon: Smartphone },
                    { id: 'wallet' as const, label: 'محفظة', Icon: Wallet },
                    { id: 'bank' as const, label: 'بنك', Icon: Landmark },
                  ].map(({ id, label, Icon }) => {
                    const active = paymentMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setPaymentMethod(id)}
                        className="p-3 border flex flex-col items-center gap-1.5 text-xs font-bold cursor-pointer transition-colors"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor: active ? 'var(--accent-strong)' : 'var(--bg-canvas)',
                          color: active ? 'var(--accent-fg)' : 'var(--fg-primary)',
                          borderColor: active ? 'var(--accent-strong)' : 'var(--border-hairline)',
                        }}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Account Transfer Details Box */}
                <div
                  className="p-4 border space-y-2 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {paymentMethod === 'jawwal_pay' && (
                    <>
                      <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--fg-muted)' }}>حساب جوال بي:</span>
                        <span className="font-bold">{settings.jawwalPayName}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span style={{ color: 'var(--fg-muted)' }}>رقم جوال بي:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold" dir="ltr">
                            {settings.jawwalPayNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.jawwalPayNumber, 'jp')}
                            className="p-1 border rounded cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                            aria-label="نسخ الرقم"
                          >
                            {copiedField === 'jp' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {paymentMethod === 'wallet' && (
                    <>
                      <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--fg-muted)' }}>المحفظة:</span>
                        <span className="font-bold">{settings.walletName}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span style={{ color: 'var(--fg-muted)' }}>رقم المحفظة:</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-num font-bold" dir="ltr">
                            {settings.walletNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.walletNumber, 'wl')}
                            className="p-1 border rounded cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                            aria-label="نسخ رقم المحفظة"
                          >
                            {copiedField === 'wl' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {paymentMethod === 'bank' && (
                    <>
                      <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--fg-muted)' }}>البنك:</span>
                        <span className="font-bold">{settings.bankName}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: 'var(--fg-muted)' }}>اسم الحساب:</span>
                        <span className="font-bold">{settings.bankAccountHolder}</span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <span style={{ color: 'var(--fg-muted)' }}>رقم الآيبان:</span>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono-num text-xs font-bold truncate" dir="ltr">
                            {settings.bankIban}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(settings.bankIban, 'bk')}
                            className="p-1 border rounded cursor-pointer shrink-0"
                            style={{ borderColor: 'var(--border-hairline)' }}
                            aria-label="نسخ الآيبان"
                          >
                            {copiedField === 'bk' ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Upload Receipt Image */}
              <div className="space-y-2">
                <div className="text-sm font-extrabold">2. إرفاق صورة إشعار التحويل</div>
                <label
                  className="block p-4 border-2 border-dashed text-center cursor-pointer transition-opacity hover:opacity-85"
                  style={{
                    borderColor: receiptDataUrl ? 'var(--ok-fg)' : 'var(--border-hairline)',
                    backgroundColor: 'var(--bg-canvas)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReceiptUpload}
                    className="sr-only"
                  />
                  {receiptDataUrl ? (
                    <div className="space-y-2">
                      <img
                        src={receiptDataUrl}
                        alt="معاينة إشعار التحويل"
                        className="max-h-40 mx-auto object-contain rounded"
                      />
                      <div className="text-xs font-bold" style={{ color: 'var(--ok-fg)' }}>
                        تم إرفاق الإشعار: {receiptFileName} (اضغط لتغيير الصورة)
                      </div>
                    </div>
                  ) : (
                    <div className="py-3 flex flex-col items-center gap-1.5">
                      <ImagePlus className="w-6 h-6" style={{ color: 'var(--fg-muted)' }} />
                      <span className="text-sm font-bold">اضغط لرفع صورة إشعار التحويل</span>
                      <span className="text-xs" style={{ color: 'var(--fg-muted)' }}>
                        لقطة شاشة من جوال بي، المحفظة، أو التطبيق البنكي
                      </span>
                    </div>
                  )}
                </label>

                <input
                  type="text"
                  value={transferRef}
                  onChange={(e) => setTransferRef(e.target.value)}
                  placeholder="رقم مرجع الحوالة (اختياري)"
                  className="w-full px-3 py-2 text-sm border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />
              </div>

              {/* Customer Info + Recipient Selection */}
              <div className="space-y-2.5">
                <div className="text-sm font-extrabold">3. بيانات التوصيل وإرسال الواتساب</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="الاسم الكامل *"
                    className="w-full px-3 py-2 text-sm border"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      borderRadius: 'var(--radius-btn)',
                    }}
                  />
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={`رقم الجوال (مفتاح ${settings.phonePrefix || 'دولي'}) *`}
                      className="w-full px-3 py-2 text-sm border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={customerCity}
                  onChange={(e) => setCustomerCity(e.target.value)}
                  placeholder="المدينة والعنوان التفصيلي *"
                  className="w-full px-3 py-2 text-sm border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="ملاحظات إضافية (اختياري)"
                  className="w-full px-3 py-2 text-sm border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                />

                {settings.showOwnerContact && settings.showSupervisorContact ? (
                  <div className="pt-1 space-y-2">
                    <div className="text-xs font-bold" style={{ color: 'var(--fg-muted)' }}>
                      إرسال إشعار الطلب عبر واتساب إلى:
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setSentToRole('owner')}
                        className="py-2 px-3 text-xs font-bold border cursor-pointer text-start"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor:
                            sentToRole === 'owner' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          color:
                            sentToRole === 'owner' ? 'var(--accent-soft-fg)' : 'var(--fg-primary)',
                          borderColor:
                            sentToRole === 'owner' ? 'var(--accent)' : 'var(--border-hairline)',
                        }}
                      >
                        <div className="truncate">المالك: {settings.ownerName}</div>
                        {formattedOwnerPhone && (
                          <div className="text-[11px] font-mono-num opacity-80 mt-0.5" dir="ltr">
                            +{formattedOwnerPhone}
                          </div>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSentToRole('supervisor')}
                        className="py-2 px-3 text-xs font-bold border cursor-pointer text-start"
                        style={{
                          borderRadius: 'var(--radius-btn)',
                          backgroundColor:
                            sentToRole === 'supervisor' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          color:
                            sentToRole === 'supervisor'
                              ? 'var(--accent-soft-fg)'
                              : 'var(--fg-primary)',
                          borderColor:
                            sentToRole === 'supervisor'
                              ? 'var(--accent)'
                              : 'var(--border-hairline)',
                        }}
                      >
                        <div className="truncate">المشرف: {settings.supervisorName}</div>
                        {formattedSupervisorPhone && (
                          <div className="text-[11px] font-mono-num opacity-80 mt-0.5" dir="ltr">
                            +{formattedSupervisorPhone}
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  (settings.showOwnerContact || settings.showSupervisorContact) && (
                    <div
                      className="p-3 border flex items-center justify-between gap-2 text-xs"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                        borderRadius: 'var(--radius-btn)',
                      }}
                    >
                      <div className="min-w-0">
                        <div style={{ color: 'var(--fg-muted)' }}>
                          واتساب {settings.showSupervisorContact ? 'المشرف' : 'المالك'} لاستلام الطلب:
                        </div>
                        <div className="font-bold mt-0.5 truncate">
                          {settings.showSupervisorContact
                            ? settings.supervisorName
                            : settings.ownerName}{' '}
                          {(settings.showSupervisorContact
                            ? formattedSupervisorPhone
                            : formattedOwnerPhone) && (
                            <span className="font-mono-num" dir="ltr">
                              (+
                              {settings.showSupervisorContact
                                ? formattedSupervisorPhone
                                : formattedOwnerPhone}
                              )
                            </span>
                          )}
                        </div>
                      </div>
                      <a
                        href={buildWhatsAppUrl(
                          settings.showSupervisorContact
                            ? settings.supervisorWhatsapp
                            : settings.ownerWhatsapp,
                          `مرحباً، لدي استفسار قبل إتمام طلب في ${settings.shopName}.`,
                          settings.phonePrefix
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 text-[11px] font-bold bg-emerald-600 text-white inline-flex items-center gap-1 shrink-0 hover:bg-emerald-700"
                        style={{ borderRadius: 'var(--radius-btn)' }}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>مراسلة</span>
                      </a>
                    </div>
                  )
                )}
              </div>

              {errorMsg && (
                <div
                  className="p-3 text-xs font-bold border"
                  style={{
                    backgroundColor: 'var(--bad-bg)',
                    color: 'var(--bad-fg)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: 'var(--radius-btn)',
                  }}
                >
                  {errorMsg}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer Checkout CTA */}
        {!confirmedOrder && items.length > 0 && (
          <div
            className="p-5 border-t space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="flex items-center justify-between text-base font-extrabold">
              <span>المجموع الإجمالي</span>
              <span className="text-xl tabular-nums">
                {formatMoney(total, settings.currency)}
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3.5 px-5 text-sm font-extrabold cursor-pointer transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent-strong)',
                color: 'var(--accent-fg)',
                borderRadius: 'var(--radius-btn)',
              }}
            >
              تأكيد الطلب وإرفاق الإشعار
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
