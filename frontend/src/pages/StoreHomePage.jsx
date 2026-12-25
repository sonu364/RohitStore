import { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/store/ProductCard';

export function StoreHomePage() {
  const { products, loading, refreshing, error, refreshProducts } = useProducts();
  const { metaMap, getProductStatus } = useStore();
  const { isSeller, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('default');

  const query = searchParams.get('q') || '';

  // Only APPROVED products appear on the public storefront
  const approvedProducts = useMemo(() => {
    return products
      .filter((p) => getProductStatus(p.prodId) === 'APPROVED')
      .map((p) => {
        const meta = metaMap[String(p.prodId)] || {};
        return {
          ...p,
          brand: meta.brand || '',
          description: meta.description || '',
          imageUrl: meta.imageUrl || '',
        };
      });
  }, [products, metaMap, getProductStatus]);

  const pendingCount = useMemo(
    () => products.filter((p) => getProductStatus(p.prodId) === 'PENDING').length,
    [products, getProductStatus]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? approvedProducts.filter((item) =>
          `${item.name} ${item.brand} ${item.prodId}`.toLowerCase().includes(q)
        )
      : [...approvedProducts];

    if (sortBy === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
    if (sortBy === 'name-asc') list.sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return list;
  }, [approvedProducts, query, sortBy]);

  return (
    <div className="space-y-6">
      {/* Subtle admin notification when listings wait for review */}
      {isAdmin && pendingCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <span>
            <strong>{pendingCount}</strong> product{pendingCount === 1 ? ' is' : 's are'} waiting for your approval before going live.
          </span>
          <Link to="/admin" className="font-semibold underline hover:opacity-80">
            Review in Admin Panel →
          </Link>
        </div>
      )}

      {/* Clean Collection Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200/90 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-teal-800">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-700" />
            Store Catalog
          </p>
          <h1 className="font-heading mt-1 text-2xl font-bold tracking-tight text-zinc-900 sm:text-[28px]">
            {query ? `Results for “${query}”` : 'All Products'}
          </h1>
          {!loading && !error && (
            <p className="mt-0.5 text-sm text-zinc-500">
              {filteredProducts.length} approved item{filteredProducts.length === 1 ? '' : 's'}
              {' '}· Free delivery above ₹499
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {query && (
            <button
              type="button"
              onClick={() => setSearchParams({}, { replace: true })}
              className="btn-outline py-1.5 text-xs"
            >
              Clear Search
            </button>
          )}
          <button
            type="button"
            onClick={() => refreshProducts({ silent: true, showSuccessToast: true })}
            disabled={refreshing || loading}
            className="btn-outline px-2.5 py-2"
            title="Refresh catalog"
            aria-label="Refresh catalog"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="form-input w-auto py-1.5 text-xs font-medium"
          >
            <option value="default">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* States */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="box-card overflow-hidden">
              <div className="aspect-[4/3] animate-pulse bg-zinc-200/70" />
              <div className="space-y-2.5 p-4">
                <div className="h-3 w-16 animate-pulse rounded bg-zinc-200" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200" />
                <div className="mt-4 flex justify-between">
                  <div className="h-5 w-20 animate-pulse rounded bg-zinc-200" />
                  <div className="h-8 w-16 animate-pulse rounded bg-zinc-200" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="box-card border-rose-200 bg-rose-50/70 p-8 text-center">
          <p className="font-heading text-base font-bold text-rose-800">{error.title}</p>
          <p className="mt-1 text-sm text-rose-700/90">{error.message}</p>
          <button
            type="button"
            disabled={refreshing}
            onClick={() => refreshProducts({ silent: true, showSuccessToast: true })}
            className="btn-outline mt-5 text-xs"
          >
            {refreshing ? 'Retrying...' : 'Retry Connection'}
          </button>
        </div>
      ) : approvedProducts.length === 0 ? (
        <div className="box-card py-16 text-center">
          <p className="font-heading text-base font-semibold text-zinc-800">
            No approved products live yet
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            {pendingCount > 0
              ? `${pendingCount} product(s) are currently waiting for Admin approval.`
              : 'Sign in as a Seller to submit products for Admin approval.'}
          </p>
          {isSeller ? (
            <Link to="/add-product" className="btn-blue mt-5 text-xs">
              <Plus className="h-4 w-4" />
              Add Product
            </Link>
          ) : isAdmin ? (
            <Link to="/admin" className="btn-blue mt-5 text-xs">
              Open Admin Panel
            </Link>
          ) : (
            <Link to="/login" className="btn-blue mt-5 text-xs">
              Sign in as Seller / Admin
            </Link>
          )}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="box-card py-14 text-center">
          <p className="font-heading text-base font-semibold text-zinc-800">
            No matching products
          </p>
          <p className="mt-1 text-sm text-zinc-500">Try a different search keyword.</p>
          <button
            type="button"
            onClick={() => setSearchParams({}, { replace: true })}
            className="btn-outline mt-4 text-xs"
          >
            Show All Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.prodId} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
