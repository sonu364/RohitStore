import { Link } from 'react-router-dom';
import { Plus, Minus, ShoppingBag } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatPrice } from '../../utils/formatters';
import { ProductArtwork } from './ProductArtwork';

export function ProductCard({ product }) {
  const { addToCart, updateCartQty, getCartQty } = useStore();
  const qty = getCartQty(product.prodId);

  return (
    <article className="box-card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_10px_28px_-14px_rgba(15,23,42,0.2)]">
      <Link
        to={`/product/${encodeURIComponent(product.prodId)}`}
        className="block border-b border-zinc-100"
      >
        <ProductArtwork product={product} className="aspect-[4/3] w-full" iconClassName="h-11 w-11" />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-medium uppercase tracking-wider text-teal-800/80">
            {product.brand || 'Essential'}
          </span>
          <span className="font-mono text-[10px] text-zinc-400">#{product.prodId}</span>
        </div>

        <Link
          to={`/product/${encodeURIComponent(product.prodId)}`}
          className="font-heading mt-1 line-clamp-2 min-h-[2.5rem] text-[15px] font-semibold leading-snug text-zinc-900 transition-colors group-hover:text-teal-800"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3.5">
          <span className="text-base font-bold tabular-nums text-zinc-900">
            {formatPrice(product.price)}
          </span>

          {qty > 0 ? (
            <div className="inline-flex items-center rounded-lg border border-teal-800/30 bg-teal-50 p-0.5">
              <button
                type="button"
                onClick={() => updateCartQty(product.prodId, qty - 1)}
                aria-label="Decrease quantity"
                className="flex h-7 w-7 items-center justify-center rounded-md text-teal-900 hover:bg-white"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-xs font-bold tabular-nums text-teal-900">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(product.prodId, qty + 1)}
                aria-label="Increase quantity"
                className="flex h-7 w-7 items-center justify-center rounded-md text-teal-900 hover:bg-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product, 1)}
              className="btn-blue px-3 py-1.5 text-xs"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
