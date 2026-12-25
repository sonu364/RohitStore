import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatPrice } from '../utils/formatters';
import { ProductArtwork } from '../components/store/ProductArtwork';

export function OrdersPage() {
  const { orders: allOrders } = useStore();
  const { currentUser, isAdmin } = useAuth();
  const orders = isAdmin
    ? allOrders
    : allOrders.filter((o) => !o.userEmail || o.userEmail === currentUser?.email);

  if (orders.length === 0) {
    return (
      <div className="box-card py-16 text-center">
        <h1 className="font-heading text-lg font-bold text-zinc-900">No orders yet</h1>
        <p className="mt-1 text-sm text-zinc-500">Orders you place will appear here.</p>
        <Link to="/" className="btn-blue mt-5 text-xs">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="border-b border-zinc-200/90 pb-4">
        <h1 className="font-heading text-2xl font-bold tracking-tight text-zinc-900">
          My Orders
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">{orders.length} order(s) placed</p>
      </div>

      {orders.map((order) => (
        <article key={order.id} className="box-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 bg-zinc-50/80 px-5 py-3 text-xs">
            <div className="flex flex-wrap gap-5">
              <span>
                <span className="text-zinc-500">Order: </span>
                <strong className="font-mono text-zinc-900">{order.id}</strong>
              </span>
              <span>
                <span className="text-zinc-500">Placed: </span>
                <strong className="text-zinc-800">{formatDate(order.createdAt)}</strong>
              </span>
              <span>
                <span className="text-zinc-500">Total: </span>
                <strong className="tabular-nums text-zinc-900">{formatPrice(order.total)}</strong>
              </span>
            </div>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-semibold text-teal-800 ring-1 ring-inset ring-teal-700/20">
              {order.status}
            </span>
          </div>

          <div className="divide-y divide-zinc-100 px-5">
            {order.items.map((item) => (
              <div key={`${order.id}-${item.prodId}`} className="flex items-center gap-4 py-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200">
                  <ProductArtwork product={item} className="h-full w-full" iconClassName="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">{item.name}</p>
                  <p className="text-xs text-zinc-500">Qty: {item.qty}</p>
                </div>
                <p className="text-sm font-bold tabular-nums text-zinc-900">
                  {formatPrice(item.price * item.qty)}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-between gap-2 border-t border-zinc-100 bg-zinc-50/50 px-5 py-2.5 text-xs text-zinc-600">
            <span>
              {order.customer.name}, {order.customer.address}, {order.customer.city} - {order.customer.pincode}
            </span>
            <span className="font-medium text-zinc-700">{order.payment?.label}</span>
          </div>
        </article>
      ))}
    </div>
  );
}
