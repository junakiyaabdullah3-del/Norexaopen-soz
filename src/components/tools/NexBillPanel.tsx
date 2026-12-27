import { Check, Copy, Plus, Printer, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface LineItem {
  id: string;
  name: string;
  qty: number;
  price: number;
}

const GST_RATES = [0, 5, 12, 18, 28];

export function NexBillPanel() {
  const [shopName, setShopName] = useState('Sample Retail Counter');
  const [customerName, setCustomerName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [gstRate, setGstRate] = useState(18);
  const [invoiceNo, setInvoiceNo] = useState('INV-101');
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', name: 'Wireless Mouse', qty: 1, price: 650 },
    { id: '2', name: 'USB-C Cable', qty: 2, price: 180 },
  ]);
  const [copied, setCopied] = useState(false);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `${Date.now()}`, name: '', qty: 1, price: 0 },
    ]);
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const subtotal = items.reduce(
    (sum, item) => sum + Math.max(0, item.qty) * Math.max(0, item.price),
    0
  );
  const gstAmount = (subtotal * gstRate) / 100;
  const cgst = gstAmount / 2;
  const sgst = gstAmount / 2;
  const grandTotal = subtotal + gstAmount;

  const formatINR = (num: number) =>
    `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const buildWhatsAppText = () => {
    const lines = [
      `*${shopName.trim() || 'Shop Invoice'}*`,
      `Bill No: ${invoiceNo.trim() || 'INV-101'}`,
      customerName.trim() ? `Customer: ${customerName.trim()}` : '',
      `Date: ${new Date().toLocaleDateString('en-IN')}`,
      '-----------------------',
      ...items
        .filter((i) => i.name.trim() || i.price > 0)
        .map(
          (i) =>
            `${i.name.trim() || 'Item'} × ${i.qty} = ${formatINR(i.qty * i.price)}`
        ),
      '-----------------------',
      `Subtotal: ${formatINR(subtotal)}`,
      gstRate > 0 ? `GST (${gstRate}%): ${formatINR(gstAmount)}` : '',
      `*Total: ${formatINR(grandTotal)}*`,
      upiId.trim() ? `UPI ID: ${upiId.trim()}` : '',
      'Thank you for your business!',
    ];
    return lines.filter(Boolean).join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildWhatsAppText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#1D6BFF]">
          NexBill — Instant GST Counter Invoice & WhatsApp Slip
        </p>
        <span className="text-xs font-medium text-slate-600">
          Browser demo · Zero data stored online
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Invoice builder */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 block mb-1">Shop / Business Name</span>
              <input
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 block mb-1">Customer Name (optional)</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Walk-in customer"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 block mb-1">Bill Number</span>
              <input
                type="text"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-600 block mb-1">UPI ID (shown on slip)</span>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="shopname@upi"
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/35"
              />
            </label>
          </div>

          {/* Line items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Items</span>
              <button
                type="button"
                onClick={addItem}
                className="min-h-[34px] px-3 rounded-full bg-blue-50 hover:bg-blue-100 text-[#1D6BFF] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            {items.map((item) => (
              <div
                key={item.id}
                className="grid grid-cols-12 gap-2 items-center p-2 rounded-2xl bg-white border border-slate-200/80"
              >
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(item.id, { name: e.target.value })}
                  placeholder="Item name"
                  aria-label="Item name"
                  className="col-span-5 min-h-[38px] px-3 rounded-xl bg-slate-50 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/30"
                />
                <input
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(e) =>
                    updateItem(item.id, { qty: Math.max(1, Number(e.target.value) || 1) })
                  }
                  aria-label="Quantity"
                  className="col-span-2 min-h-[38px] px-2 rounded-xl bg-slate-50 text-xs sm:text-sm tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/30"
                />
                <input
                  type="number"
                  min={0}
                  value={item.price}
                  onChange={(e) =>
                    updateItem(item.id, { price: Math.max(0, Number(e.target.value) || 0) })
                  }
                  aria-label="Unit price"
                  className="col-span-4 min-h-[38px] px-2.5 rounded-xl bg-slate-50 text-xs sm:text-sm tabular-nums text-right focus:outline-none focus:ring-2 focus:ring-[#1D6BFF]/30"
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Remove item"
                  disabled={items.length === 1}
                  className="col-span-1 h-9 rounded-lg hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* GST rate pills */}
          <div>
            <span className="text-xs font-semibold text-slate-600 block mb-2">GST Rate</span>
            <div className="flex flex-wrap gap-1.5">
              {GST_RATES.map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setGstRate(rate)}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    gstRate === rate
                      ? 'bg-[#0B2358] text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'
                  }`}
                >
                  {rate}%
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Clean thermal-style receipt preview */}
        <div className="lg:col-span-5 p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="text-center pb-3 border-b border-dashed border-slate-300">
              <p className="font-display font-extrabold text-base text-[#0B172E]">
                {shopName.trim() || 'Shop Invoice'}
              </p>
              <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                {invoiceNo.trim() || 'INV-101'} · {new Date().toLocaleDateString('en-IN')}
              </p>
              {customerName.trim() ? (
                <p className="text-[11px] text-slate-600 mt-0.5">To: {customerName.trim()}</p>
              ) : null}
            </div>

            <div className="space-y-1.5 text-xs">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="truncate">
                    {item.name.trim() || 'Item'} × {item.qty}
                  </span>
                  <span className="tabular-nums font-medium shrink-0">
                    {formatINR(item.qty * item.price)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-dashed border-slate-300 space-y-1 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {gstRate > 0 ? (
                <>
                  <div className="flex justify-between text-slate-600">
                    <span>CGST ({gstRate / 2}%)</span>
                    <span className="tabular-nums">{formatINR(cgst)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>SGST ({gstRate / 2}%)</span>
                    <span className="tabular-nums">{formatINR(sgst)}</span>
                  </div>
                </>
              ) : null}
              <div className="flex justify-between text-base font-extrabold text-[#0B172E] pt-2 border-t border-slate-200">
                <span>Total</span>
                <span className="tabular-nums text-[#1D6BFF]">{formatINR(grandTotal)}</span>
              </div>
              {upiId.trim() ? (
                <p className="text-[11px] text-slate-500 pt-1 text-center">
                  Pay via UPI: <strong className="text-[#0B172E]">{upiId.trim()}</strong>
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() => void handleCopySummary()}
              className="min-h-[42px] px-3 rounded-full bg-[#1D6BFF] hover:bg-[#0B2358] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied Bill' : 'Copy WhatsApp'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-3 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0B172E] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Slip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
