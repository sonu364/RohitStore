import { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/formatters';
import { ProductArtwork } from '../components/store/ProductArtwork';

const FREE_DELIVERY_THRESHOLD = 499;
const DELIVERY_FEE = 49;

export function CartPage() {
  const { products } = useProducts();
  const { cart, metaMap, updateCartQty, removeFromCart, placeOrder } = useStore();
  const { currentUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('cart'); // cart | checkout | success
  const [placedOrder, setPlacedOrder] = useState(null);
  const [formError, setFormError] = useState('');

  const [customer, setCustomer] = useState({
    name: currentUser?.name || '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
  });

  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI | CARD | COD
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });

  const cartItems = useMemo(() => {
    const map = new Map(products.map((p) => [Number(p.prodId), p]));
    return cart
      .map((entry) => {
        const prod = map.get(Number(entry.prodId));
        if (!prod) return null;
        const meta = metaMap[String(prod.prodId)] || {};
        return {
          ...prod,
          brand: meta.brand || '',
          imageUrl: meta.imageUrl || '',
          qty: entry.qty,
        };
      })
      .filter(Boolean);
  }, [cart, products, metaMap]);

  const subtotal = cartItems.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;

  const handleCheckoutSubmit = (e) => {
    e.preventDefault();
    if (!customer.name.trim() || !/^\d{10}$/.test(customer.phone.trim())) {
      setFormError('Enter your full name and a valid 10-digit mobile number.');
      return;
    }
    if (!customer.address.trim() || !customer.city.trim() || !/^\d{6}$/.test(customer.pincode.trim())) {
      setFormError('Enter your complete delivery address, city, and 6-digit pincode.');
      return;
    }

    let paymentDetails = { method: paymentMethod, label: 'Cash on Delivery' };

    if (paymentMethod === 'UPI') {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setFormError('Enter a valid UPI ID (example: name@upi).');
        return;
      }
      paymentDetails = { method: 'UPI', label: `UPI (${upiId.trim()})` };
    } else if (paymentMethod === 'CARD') {
      const digits = card.number.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(digits)) {
        setFormError('Enter a valid 16-digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(card.expiry.trim())) {
        setFormError('Enter expiry date in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(card.cvv.trim())) {
        setFormError('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      paymentDetails = {
        method: 'CARD',
        label: `Card ending in ${digits.slice(-4)}`,
      };
    }

    setFormError('');
    const order = placeOrder({
      items: cartItems.map(({ prodId, name, brand, price, qty, imageUrl }) => ({
        prodId,
        name,
        brand,
        price,
        qty,
        imageUrl,
      })),
      subtotal,
      delivery,
      total,
      customer,
      payment: paymentDetails,
      userEmail: currentUser?.email || '',
    });
    setPlacedOrder(order);
    setStep('success');
  };

  if (step === 'success' && placedOrder) {
    return (
      <div className="box-card mx-auto max-w-lg space-y-4 p-6 text-center">
        <h1 className="text-xl font-bold text-emerald-700">Order Confirmed!</h1>
        <p className="text-sm text-slate-600">
          Order ID: <strong className="font-mono">{placedOrder.id}</strong>
        </p>
        <div className="rounded border border-zinc-200 bg-slate-50 p-4 text-left text-xs space-y-1.5 text-slate-700">
          <p><strong>Deliver to:</strong> {placedOrder.customer.name}, {placedOrder.customer.address}, {placedOrder.customer.city} - {placedOrder.customer.pincode}</p>
          <p><strong>Mobile:</strong> {placedOrder.customer.phone}</p>
          <p><strong>Payment:</strong> {placedOrder.payment.label} ({placedOrder.status})</p>
          <p><strong>Total Amount:</strong> {formatPrice(placedOrder.total)}</p>
        </div>
        <div className="flex justify-center gap-2 pt-2">
          <Link to="/orders" className="btn-outline text-xs">
            View Orders
          </Link>
          <Link to="/" className="btn-blue text-xs">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="box-card py-16 text-center">
        <h1 className="text-lg font-bold text-slate-800">Your Cart is Empty</h1>
        <p className="mt-1 text-sm text-slate-500">Add items to it now.</p>
        <Link to="/" className="btn-blue mt-4">
          Shop Now
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {/* Left column: Cart items OR Checkout & Payment form */}
      <div className="lg:col-span-2">
        {step === 'cart' ? (
          <div className="box-card divide-y divide-slate-200">
            <div className="px-5 py-3.5">
              <h1 className="text-base font-bold text-slate-900">
                My Cart ({cartItems.reduce((s, i) => s + i.qty, 0)})
              </h1>
            </div>

            {cartItems.map((item) => (
              <div key={item.prodId} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <Link
                  to={`/product/${encodeURIComponent(item.prodId)}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded border border-zinc-200"
                >
                  <ProductArtwork product={item} className="h-full w-full" iconClassName="h-8 w-8" />
                </Link>

                <div className="min-w-0 flex-1">
                  <Link
                    to={`/product/${encodeURIComponent(item.prodId)}`}
                    className="text-sm font-medium text-slate-900 hover:text-teal-800"
                  >
                    {item.name}
                  </Link>
                  {item.brand && <p className="text-xs text-slate-500">{item.brand}</p>}
                  <p className="mt-1 text-base font-bold text-slate-900">{formatPrice(item.price)}</p>

                  <div className="mt-2.5 flex items-center gap-4">
                    <div className="inline-flex items-center rounded border border-slate-300">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.prodId, item.qty - 1)}
                        className="h-7 w-7 text-sm font-bold text-slate-700 hover:bg-slate-100"
                      >
                        -
                      </button>
                      <span className="w-8 text-center text-xs font-medium">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.prodId, item.qty + 1)}
                        className="h-7 w-7 text-sm font-bold text-slate-700 hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.prodId)}
                      className="text-xs font-medium uppercase text-slate-600 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-xs text-slate-400">Subtotal</p>
                  <p className="text-base font-bold text-slate-900">
                    {formatPrice(item.price * item.qty)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <form onSubmit={handleCheckoutSubmit} className="box-card space-y-5 p-5">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3">
              <h1 className="text-base font-bold text-slate-900">Delivery &amp; Payment</h1>
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="text-xs font-medium text-teal-800 hover:underline"
              >
                Back to Cart
              </button>
            </div>

            {formError && (
              <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                {formError}
              </div>
            )}

            {/* 1. Delivery Address */}
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase text-slate-500">1. Delivery Address</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Full Name *</label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">10-Digit Mobile *</label>
                  <input
                    type="tel"
                    maxLength={10}
                    placeholder="9876543210"
                    value={customer.phone}
                    onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value.replace(/\D/g, '') }))}
                    className="form-input"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-700">Street Address *</label>
                <textarea
                  rows={2}
                  placeholder="House no., building, area"
                  value={customer.address}
                  onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                  className="form-input resize-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">City *</label>
                  <input
                    type="text"
                    placeholder="Pune"
                    value={customer.city}
                    onChange={(e) => setCustomer((c) => ({ ...c, city: e.target.value }))}
                    className="form-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="411001"
                    value={customer.pincode}
                    onChange={(e) => setCustomer((c) => ({ ...c, pincode: e.target.value.replace(/\D/g, '') }))}
                    className="form-input"
                  />
                </div>
              </div>
            </div>

            {/* 2. Payment Method */}
            <div className="space-y-3 border-t border-zinc-200 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xs font-bold uppercase text-slate-500">2. Payment Options</h2>
                <span className="text-[11px] text-slate-400">Simulated payment (no real charge)</span>
              </div>

              <div className="space-y-2 text-sm">
                <label className="flex cursor-pointer items-center gap-2 rounded border border-zinc-200 p-3 hover:bg-slate-50">
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={paymentMethod === 'UPI'}
                    onChange={() => setPaymentMethod('UPI')}
                  />
                  <span className="font-medium">UPI (PhonePe / GPay / Paytm)</span>
                </label>
                {paymentMethod === 'UPI' && (
                  <div className="pl-6">
                    <input
                      type="text"
                      placeholder="Enter UPI ID (e.g. rohit@ybl)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="form-input max-w-xs"
                    />
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2 rounded border border-zinc-200 p-3 hover:bg-slate-50">
                  <input
                    type="radio"
                    name="payment"
                    value="CARD"
                    checked={paymentMethod === 'CARD'}
                    onChange={() => setPaymentMethod('CARD')}
                  />
                  <span className="font-medium">Credit / Debit / ATM Card</span>
                </label>
                {paymentMethod === 'CARD' && (
                  <div className="grid max-w-md gap-2.5 pl-6 sm:grid-cols-2">
                    <input
                      type="text"
                      maxLength={19}
                      placeholder="Card Number (16 digits)"
                      value={card.number}
                      onChange={(e) =>
                        setCard((c) => ({
                          ...c,
                          number: e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 16)
                            .replace(/(.{4})/g, '$1 ')
                            .trim(),
                        }))
                      }
                      className="form-input sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Name on Card"
                      value={card.name}
                      onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                      className="form-input sm:col-span-2"
                    />
                    <input
                      type="text"
                      maxLength={5}
                      placeholder="MM/YY"
                      value={card.expiry}
                      onChange={(e) => setCard((c) => ({ ...c, expiry: e.target.value }))}
                      className="form-input"
                    />
                    <input
                      type="password"
                      maxLength={4}
                      placeholder="CVV"
                      value={card.cvv}
                      onChange={(e) => setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, '') }))}
                      className="form-input"
                    />
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2 rounded border border-zinc-200 p-3 hover:bg-slate-50">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                  />
                  <span className="font-medium">Cash on Delivery</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn-orange w-full py-2.5">
              {paymentMethod === 'COD'
                ? `Confirm Order (${formatPrice(total)})`
                : `Pay ${formatPrice(total)}`}
            </button>
          </form>
        )}
      </div>

      {/* Right column: Price Summary */}
      <aside className="box-card h-fit p-5">
        <h2 className="border-b border-zinc-200 pb-3 text-xs font-bold uppercase text-slate-500">
          Price Details
        </h2>
        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Price ({cartItems.reduce((s, i) => s + i.qty, 0)} items)</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Delivery</span>
            <span className={delivery === 0 ? 'font-medium text-emerald-700' : ''}>
              {delivery === 0 ? 'Free' : formatPrice(delivery)}
            </span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-3 text-base font-bold text-slate-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>
        </div>

        {step === 'cart' && (
          <button
            type="button"
            onClick={() => {
              if (!isAuthenticated) {
                navigate('/login', { state: { from: '/cart' } });
                return;
              }
              setCustomer((c) => ({ ...c, name: c.name || currentUser?.name || '' }));
              setStep('checkout');
            }}
            className="btn-orange mt-5 w-full py-2.5"
          >
            {isAuthenticated ? 'Proceed to Payment' : 'Sign in to Checkout'}
          </button>
        )}
      </aside>
    </div>
  );
}
