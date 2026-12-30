'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/app/providers/CartProvider';
import { saveOrder } from '@/app/services/orderService';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { User, Phone, MapPin, Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';

declare global {
  interface Window {
    PaystackPop: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [error, setError] = useState('');
  const [paymentReference, setPaymentReference] = useState('');

  useEffect(() => {
    if (items.length === 0 && !paymentSuccess) {
      router.push('/');
    }
  }, [items, router, paymentSuccess]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePaymentSuccess = async (response: any) => {
    const orderNum = `TAY-${Date.now().toString().slice(-4)}`;
    setOrderNumber(orderNum);
    setPaymentReference(response.reference || 'N/A');

    const orderData = {
      orderNumber: orderNum,
      customer: {
        name: formData.name,
        phone: formData.phone,
        email: formData.email,
        address: formData.address,
      },
      items: items.map((item) => ({
        name: item.name,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
        image: item.image,
      })),
      total,
      paymentReference: response.reference || 'N/A',
      status: 'pending' as const,
      notes: notes || '',
    };

    try {
      const result = await saveOrder(orderData);
      if (result.success) {
        localStorage.setItem(
          'lastOrder',
          JSON.stringify({
            orderNumber: orderNum,
            orderId: result.id,
            customerName: formData.name,
            total,
            timestamp: new Date().toISOString(),
          })
        );
        setPaymentSuccess(true);
        clearCart();
      } else {
        setError(`Payment received, but the order could not be saved. Please contact support.`);
      }
    } catch (err: any) {
      setError(`Payment received, but the order could not be saved. Please contact support.`);
    }
    setLoading(false);
  };

  const openPaystack = () => {
    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    if (!publicKey) {
      setError('Payment is not configured. Please contact support.');
      setLoading(false);
      return;
    }

    const handler = window.PaystackPop.setup({
      key: publicKey,
      email: formData.email,
      amount: Math.round(total * 100),
      currency: 'NGN',
      ref: `TAY-${Date.now()}`,
      metadata: {
        custom_fields: [
          { display_name: 'Customer Name', variable_name: 'customer_name', value: formData.name },
          { display_name: 'Phone', variable_name: 'phone', value: formData.phone },
          { display_name: 'Address', variable_name: 'address', value: formData.address },
        ],
      },
      callback: (response: any) => {
        setLoading(false);
        handlePaymentSuccess(response);
      },
      onClose: () => {
        setLoading(false);
      },
    });

    handler.openIframe();
  };

  const handlePaystackPayment = () => {
    if (!formData.name || !formData.phone || !formData.email || !formData.address) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);

    if (typeof window !== 'undefined' && window.PaystackPop) {
      openPaystack();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.async = true;
    script.onload = () => openPaystack();
    script.onerror = () => {
      setError('Could not load the payment gateway. Please try again.');
      setLoading(false);
    };
    document.body.appendChild(script);
  };

  // Success
  if (paymentSuccess) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-20 min-h-screen bg-canvas">
          <div className="container-page max-w-3xl">
            <div className="bg-surface rounded-xl border border-border p-6 sm:p-10 shadow-soft">
              <div className="text-center mb-8">
                <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={28} className="text-emerald-600" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-ink-900">
                  Order confirmed
                </h1>
                <p className="text-ink-500 mt-1.5">Thank you for your purchase.</p>
              </div>

              <dl className="bg-ink-50 rounded-lg p-4 mb-6 grid sm:grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-500">Order number</dt>
                  <dd className="text-lg font-semibold text-ink-900 mt-0.5">{orderNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-500">Payment reference</dt>
                  <dd className="text-sm font-mono text-ink-700 mt-1 break-all">
                    {paymentReference}
                  </dd>
                </div>
              </dl>

              <div className="border border-border rounded-lg p-4 mb-6">
                <h3 className="text-sm font-semibold text-ink-900 mb-3">Items</h3>
                <ul className="divide-y divide-border">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-2.5">
                      <div className="w-10 h-10 rounded-md overflow-hidden bg-ink-100 flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-900 truncate">{item.name}</p>
                        <p className="text-xs text-ink-500">
                          Size {item.size} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-ink-900 tabular-nums">
                        ₦{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="flex justify-between items-center border-t border-border mt-3 pt-3">
                  <span className="text-sm font-medium text-ink-700">Total</span>
                  <span className="text-lg font-semibold text-ink-900 tabular-nums">
                    ₦{total.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="bg-ink-50 rounded-lg p-4 mb-6 text-sm">
                <h3 className="font-semibold text-ink-900 mb-2">Delivery details</h3>
                <dl className="grid sm:grid-cols-2 gap-2 text-ink-700">
                  <div><dt className="inline text-ink-500">Name: </dt><dd className="inline">{formData.name}</dd></div>
                  <div><dt className="inline text-ink-500">Phone: </dt><dd className="inline">{formData.phone}</dd></div>
                  <div className="sm:col-span-2"><dt className="inline text-ink-500">Address: </dt><dd className="inline">{formData.address}</dd></div>
                  {notes && (
                    <div className="sm:col-span-2"><dt className="inline text-ink-500">Notes: </dt><dd className="inline">{notes}</dd></div>
                  )}
                </dl>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/order/${orderNumber}`}
                  className="flex-1 py-3 text-center text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
                >
                  Track order
                </Link>
                <a
                  href={`https://wa.me/2348163126734?text=${encodeURIComponent(
                    `Hi, I just placed order #${orderNumber}. My name is ${formData.name}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 text-center text-sm font-medium rounded-lg border border-border text-ink-700 hover:bg-ink-50 transition-colors"
                >
                  Contact on WhatsApp
                </a>
                <Link
                  href="/"
                  className="flex-1 py-3 text-center text-sm font-medium rounded-lg border border-border text-ink-700 hover:bg-ink-50 transition-colors"
                >
                  Back to home
                </Link>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // Form
  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen bg-canvas">
        <div className="container-page max-w-5xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900 transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Continue shopping
          </Link>

          <div className="grid md:grid-cols-5 gap-6">
            {/* Summary */}
            <aside className="md:col-span-2 md:order-2">
              <div className="bg-surface rounded-xl border border-border p-5 sticky top-24">
                <h2 className="text-base font-semibold text-ink-900 mb-4">Order summary</h2>
                <ul className="divide-y divide-border max-h-72 overflow-y-auto">
                  {items.map((item) => (
                    <li key={item.id} className="flex items-center gap-3 py-2.5">
                      <div className="w-12 h-12 rounded-md overflow-hidden bg-ink-100 flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-900 truncate">{item.name}</p>
                        <p className="text-xs text-ink-500">
                          {item.size} · ×{item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-ink-900 tabular-nums">
                        ₦{(item.price * item.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-border mt-3 pt-3 flex justify-between items-center">
                  <span className="text-sm font-medium text-ink-700">Total</span>
                  <span className="text-lg font-semibold text-ink-900 tabular-nums">
                    ₦{total.toLocaleString()}
                  </span>
                </div>
              </div>
            </aside>

            {/* Form */}
            <section className="md:col-span-3 md:order-1">
              <div className="bg-surface rounded-xl border border-border p-5 sm:p-6">
                <h2 className="text-xl font-semibold text-ink-900 mb-1">Checkout</h2>
                <p className="text-sm text-ink-500 mb-6">Enter your delivery details to continue.</p>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-lg mb-4">
                    {error}
                  </div>
                )}

                <div className="space-y-3">
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input
                      type="text"
                      name="name"
                      placeholder="Full name"
                      aria-label="Full name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                      required
                    />
                  </div>

                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone number"
                      aria-label="Phone number"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                      required
                    />
                  </div>

                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email address"
                      aria-label="Email address"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                      required
                    />
                  </div>

                  <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-3 text-ink-400" />
                    <input
                      type="text"
                      name="address"
                      placeholder="Delivery address"
                      aria-label="Delivery address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                      required
                    />
                  </div>

                  <textarea
                    name="notes"
                    placeholder="Delivery notes (optional)"
                    aria-label="Delivery notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={2}
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400 resize-none"
                  />

                  <button
                    type="button"
                    onClick={handlePaystackPayment}
                    disabled={!formData.name || !formData.phone || !formData.email || !formData.address || loading}
                    className="w-full py-3 mt-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {loading ? 'Processing…' : `Pay ₦${total.toLocaleString()}`}
                  </button>
                  <p className="text-xs text-ink-500 text-center pt-1">
                    Payments are processed securely by Paystack.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}