import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, Trash2, Eye, Plus } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';
import { ProductArtwork } from '../components/store/ProductArtwork';
import { StatusBadge } from '../components/auth/StatusBadge';

const TABS = [
  { id: 'PENDING', label: 'Pending Approval' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: 'ALL', label: 'All Products' },
];

export function AdminDashboardPage() {
  const { products, loading, removeProduct } = useProducts();
  const { metaMap, getProductStatus, approveProduct, rejectProduct, cleanupProduct } = useStore();
  const toast = useToast();
  const [tab, setTab] = useState('PENDING');

  const allProducts = useMemo(() => {
    return products.map((p) => {
      const meta = metaMap[String(p.prodId)] || {};
      return {
        ...p,
        brand: meta.brand || '',
        description: meta.description || '',
        imageUrl: meta.imageUrl || '',
        sellerName: meta.sellerName || 'RohitStore Seller',
        rejectionReason: meta.rejectionReason || '',
        status: getProductStatus(p.prodId),
      };
    });
  }, [products, metaMap, getProductStatus]);

  const counts = useMemo(() => {
    return allProducts.reduce(
      (acc, p) => {
        acc.ALL += 1;
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      },
      { ALL: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 }
    );
  }, [allProducts]);

  const visibleProducts = useMemo(() => {
    if (tab === 'ALL') return allProducts;
    return allProducts.filter((p) => p.status === tab);
  }, [allProducts, tab]);

  const handleReject = (product) => {
    const reason = window.prompt(
      `Optional reason for rejecting "${product.name}":`,
      product.rejectionReason || ''
    );
    if (reason === null) return;
    rejectProduct(product.prodId, product.name, reason);
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Permanently delete "${product.name}" (#${product.prodId}) from backend?`)) {
      return;
    }
    try {
      await removeProduct(product.prodId, product.name);
      cleanupProduct(product.prodId);
    } catch (err) {
      toast.error(err.friendly?.title || 'Delete failed', err.friendly?.message || 'Could not delete product.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200/90 pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-teal-800">
            Admin Approval Queue
          </p>
          <h1 className="font-heading mt-1 text-2xl font-bold tracking-tight text-zinc-900">
            Product Approvals
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            Review seller submissions before they appear publicly on RohitStore.
          </p>
        </div>

        <Link to="/add-product" className="btn-outline text-xs">
          <Plus className="h-4 w-4" />
          Add Direct Listing
        </Link>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="box-card p-4">
          <p className="text-xs text-amber-700">Waiting Review</p>
          <p className="font-heading mt-1 text-2xl font-bold text-amber-700">{counts.PENDING}</p>
        </div>
        <div className="box-card p-4">
          <p className="text-xs text-teal-800">Approved (Live)</p>
          <p className="font-heading mt-1 text-2xl font-bold text-teal-800">{counts.APPROVED}</p>
        </div>
        <div className="box-card p-4">
          <p className="text-xs text-rose-700">Rejected</p>
          <p className="font-heading mt-1 text-2xl font-bold text-rose-700">{counts.REJECTED}</p>
        </div>
        <div className="box-card p-4">
          <p className="text-xs text-zinc-500">Total Products</p>
          <p className="font-heading mt-1 text-2xl font-bold text-zinc-900">{counts.ALL}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-teal-800 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
              }`}
            >
              {t.label} ({counts[t.id]})
            </button>
          );
        })}
      </div>

      {/* Product Review List */}
      {loading ? (
        <div className="box-card py-14 text-center text-sm text-zinc-500">Loading products...</div>
      ) : visibleProducts.length === 0 ? (
        <div className="box-card py-14 text-center">
          <p className="font-heading text-base font-semibold text-zinc-800">
            No products in {tab === 'ALL' ? 'catalog' : tab.toLowerCase()}
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            {tab === 'PENDING'
              ? 'All seller submissions have been reviewed.'
              : 'Nothing to display in this tab right now.'}
          </p>
        </div>
      ) : (
        <div className="box-card divide-y divide-zinc-100 overflow-hidden">
          {visibleProducts.map((product) => (
            <div
              key={product.prodId}
              className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-zinc-200">
                <ProductArtwork product={product} className="h-full w-full" iconClassName="h-7 w-7" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/product/${encodeURIComponent(product.prodId)}`}
                    className="font-heading truncate text-sm font-semibold text-zinc-900 hover:text-teal-800"
                  >
                    {product.name}
                  </Link>
                  <StatusBadge status={product.status} />
                </div>
                <p className="mt-0.5 text-xs text-zinc-500">
                  ID #{product.prodId} · Seller: <strong className="text-zinc-700">{product.sellerName}</strong> ·{' '}
                  <strong className="text-zinc-900">{formatPrice(product.price)}</strong>
                </p>
                {product.rejectionReason && product.status === 'REJECTED' && (
                  <p className="mt-1 text-xs text-rose-700">Note: {product.rejectionReason}</p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/product/${encodeURIComponent(product.prodId)}`}
                  className="btn-outline py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Inspect
                </Link>

                {product.status !== 'APPROVED' && (
                  <button
                    type="button"
                    onClick={() => approveProduct(product.prodId, product.name)}
                    className="btn-blue py-1.5 text-xs"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                )}

                {product.status !== 'REJECTED' && (
                  <button
                    type="button"
                    onClick={() => handleReject(product)}
                    className="btn-outline py-1.5 text-xs text-amber-800 hover:bg-amber-50"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  className="btn-red py-1.5 text-xs"
                  aria-label={`Delete ${product.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
