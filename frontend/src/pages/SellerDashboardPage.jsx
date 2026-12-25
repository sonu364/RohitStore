import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPrice } from '../utils/formatters';
import { ProductArtwork } from '../components/store/ProductArtwork';
import { StatusBadge } from '../components/auth/StatusBadge';

export function SellerDashboardPage() {
  const { products, loading, removeProduct } = useProducts();
  const { metaMap, getProductStatus, cleanupProduct } = useStore();
  const { currentUser } = useAuth();
  const toast = useToast();

  const sellerProducts = useMemo(() => {
    return products
      .map((p) => {
        const meta = metaMap[String(p.prodId)] || {};
        return {
          ...p,
          brand: meta.brand || '',
          imageUrl: meta.imageUrl || '',
          sellerEmail: meta.sellerEmail || '',
          rejectionReason: meta.rejectionReason || '',
          status: getProductStatus(p.prodId),
        };
      })
      .filter((p) => !p.sellerEmail || p.sellerEmail === currentUser?.email);
  }, [products, metaMap, getProductStatus, currentUser]);

  const counts = useMemo(() => {
    return sellerProducts.reduce(
      (acc, p) => {
        acc.total += 1;
        acc[p.status] = (acc[p.status] || 0) + 1;
        return acc;
      },
      { total: 0, PENDING: 0, APPROVED: 0, REJECTED: 0 }
    );
  }, [sellerProducts]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" (#${product.prodId})?`)) return;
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
            Seller Workspace
          </p>
          <h1 className="font-heading mt-1 text-2xl font-bold tracking-tight text-zinc-900">
            My Listings
          </h1>
          <p className="mt-0.5 text-sm text-zinc-500">
            New products are sent to Admin for approval before going live on the store.
          </p>
        </div>

        <Link to="/add-product" className="btn-blue text-xs">
          <Plus className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {/* Summary Counts */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="box-card p-4">
          <p className="text-xs text-zinc-500">Total Listings</p>
          <p className="font-heading mt-1 text-2xl font-bold text-zinc-900">{counts.total}</p>
        </div>
        <div className="box-card p-4">
          <p className="text-xs text-amber-700">Pending Approval</p>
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
      </div>

      {loading ? (
        <div className="box-card py-14 text-center text-sm text-zinc-500">Loading listings...</div>
      ) : sellerProducts.length === 0 ? (
        <div className="box-card py-14 text-center">
          <p className="font-heading text-base font-semibold text-zinc-800">
            You haven’t added any products yet
          </p>
          <p className="mt-1 text-sm text-zinc-500">Submit your first product for Admin review.</p>
          <Link to="/add-product" className="btn-blue mt-4 text-xs">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      ) : (
        <div className="box-card divide-y divide-zinc-100 overflow-hidden">
          {sellerProducts.map((product) => (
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
                  ID #{product.prodId}
                  {product.brand ? ` · ${product.brand}` : ''}
                  {' · '}
                  <strong className="text-zinc-800">{formatPrice(product.price)}</strong>
                </p>
                {product.status === 'REJECTED' && product.rejectionReason && (
                  <p className="mt-1 rounded bg-rose-50 px-2.5 py-1 text-xs text-rose-700">
                    Admin note: {product.rejectionReason}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/product/${encodeURIComponent(product.prodId)}`}
                  className="btn-outline py-1.5 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View
                </Link>
                <Link
                  to={`/product/${encodeURIComponent(product.prodId)}/edit`}
                  className="btn-outline py-1.5 text-xs"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  className="btn-red py-1.5 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
