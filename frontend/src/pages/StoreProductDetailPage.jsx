import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag,
  Pencil,
  Trash2,
  Truck,
  RotateCcw,
  ShieldCheck,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/api';
import { formatPrice } from '../utils/formatters';
import { ProductArtwork } from '../components/store/ProductArtwork';
import { StatusBadge } from '../components/auth/StatusBadge';

export function StoreProductDetailPage() {
  const { prodId } = useParams();
  const navigate = useNavigate();
  const { fetchProductById, removeProduct } = useProducts();
  const {
    metaMap,
    getProductStatus,
    approveProduct,
    rejectProduct,
    addToCart,
    cleanupProduct,
  } = useStore();
  const { currentUser, isAdmin, isSeller } = useAuth();
  const toast = useToast();

  const [rawProduct, setRawProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [deleting, setDeleting] = useState(false);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProductById(prodId);
      setRawProduct(data);
    } catch (err) {
      setError(err.friendly || extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchProductById, prodId]);

  useEffect(() => {
    setQty(1);
    loadProduct();
  }, [loadProduct]);

  const product = useMemo(() => {
    if (!rawProduct) return null;
    const meta = metaMap[String(rawProduct.prodId)] || {};
    return {
      ...rawProduct,
      brand: meta.brand || '',
      description: meta.description || '',
      imageUrl: meta.imageUrl || '',
      sellerName: meta.sellerName || 'RohitStore Seller',
      sellerEmail: meta.sellerEmail || '',
      rejectionReason: meta.rejectionReason || '',
      status: getProductStatus(rawProduct.prodId),
    };
  }, [rawProduct, metaMap, getProductStatus]);

  const canManage =
    isAdmin ||
    (isSeller &&
      product &&
      (!product.sellerEmail || product.sellerEmail === currentUser?.email));

  const canViewUnapproved = isAdmin || (isSeller && canManage);

  const handleDelete = async () => {
    if (!product) return;
    if (!window.confirm(`Delete "${product.name}" (ID #${product.prodId})?`)) return;

    setDeleting(true);
    try {
      await removeProduct(product.prodId, product.name);
      cleanupProduct(product.prodId);
      navigate(isAdmin ? '/admin' : isSeller ? '/seller' : '/');
    } catch (err) {
      toast.error(err.friendly?.title || 'Delete failed', err.friendly?.message || 'Could not delete product.');
    } finally {
      setDeleting(false);
    }
  };

  const handleReject = () => {
    const reason = window.prompt('Optional rejection reason for the seller:', '');
    if (reason === null) return;
    rejectProduct(product.prodId, product.name, reason);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, qty);
    navigate('/cart');
  };

  if (loading) {
    return <div className="box-card py-16 text-center text-sm text-zinc-500">Loading product...</div>;
  }

  if (error) {
    return (
      <div className="box-card border-rose-200 bg-rose-50/70 p-8 text-center">
        <p className="font-heading text-base font-bold text-rose-800">{error.title}</p>
        <p className="mt-1 text-sm text-rose-700">{error.message}</p>
        <Link to="/" className="btn-outline mt-5 text-xs">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (!product) return null;

  if (product.status !== 'APPROVED' && !canViewUnapproved) {
    return (
      <div className="box-card mx-auto max-w-md px-6 py-12 text-center">
        <StatusBadge status={product.status} />
        <h1 className="font-heading mt-3 text-lg font-bold text-zinc-900">
          Product not available yet
        </h1>
        <p className="mt-1.5 text-sm text-zinc-500">
          This listing is awaiting Admin approval before appearing in the store.
        </p>
        <Link to="/" className="btn-blue mt-5 text-xs">
          Back to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs text-zinc-500">
        <Link to="/" className="inline-flex items-center gap-1 font-medium hover:text-teal-800">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Shop
        </Link>
        <span>/</span>
        <span className="truncate text-zinc-800">{product.name}</span>
      </div>

      {/* Status notice for non-approved listings */}
      {product.status !== 'APPROVED' && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            product.status === 'PENDING'
              ? 'border-amber-200 bg-amber-50 text-amber-900'
              : 'border-rose-200 bg-rose-50 text-rose-900'
          }`}
        >
          <div>
            <StatusBadge status={product.status} />
            <span className="ml-2">
              {product.status === 'PENDING'
                ? 'This product is hidden from customers until an Admin approves it.'
                : product.rejectionReason
                  ? `Reason: ${product.rejectionReason}`
                  : 'This listing was rejected by Admin. Edit to resubmit.'}
            </span>
          </div>
          {isAdmin && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => approveProduct(product.prodId, product.name)}
                className="btn-blue py-1.5 text-xs"
              >
                <Check className="h-3.5 w-3.5" />
                Approve
              </button>
              <button type="button" onClick={handleReject} className="btn-red py-1.5 text-xs">
                <X className="h-3.5 w-3.5" />
                Reject
              </button>
            </div>
          )}
        </div>
      )}

      <div className="box-card grid gap-8 p-6 md:grid-cols-2 md:p-9">
        <div className="group overflow-hidden rounded-xl border border-zinc-200/80 bg-zinc-50">
          <ProductArtwork product={product} className="aspect-square w-full" iconClassName="h-20 w-20" />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-800">
              {product.brand || 'RohitStore'}
            </span>
            <div className="flex items-center gap-2">
              {canViewUnapproved && <StatusBadge status={product.status} />}
              <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-500">
                ID #{product.prodId}
              </span>
            </div>
          </div>

          <h1 className="font-heading mt-2 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {product.name}
          </h1>
          <p className="mt-1 text-xs text-zinc-500">Sold by {product.sellerName}</p>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold tabular-nums text-zinc-900">
              {formatPrice(product.price)}
            </span>
            <span className="text-xs font-medium text-teal-700">Inclusive of all taxes</span>
          </div>

          {product.description && (
            <p className="mt-5 border-t border-zinc-200/80 pt-4 text-sm leading-relaxed text-zinc-600">
              {product.description}
            </p>
          )}

          {/* Customer Shopping Controls */}
          {product.status === 'APPROVED' && (
            <>
              <div className="mt-6 flex items-center gap-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-lg border border-zinc-300 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="h-8 w-8 rounded text-sm font-bold text-zinc-700 hover:bg-zinc-100"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-sm font-semibold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(99, q + 1))}
                    className="h-8 w-8 rounded text-sm font-bold text-zinc-700 hover:bg-zinc-100"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => addToCart(product, qty)}
                  className="btn-blue flex-1 py-2.5 sm:flex-none sm:px-7"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-orange flex-1 py-2.5 sm:flex-none sm:px-7"
                >
                  Buy Now
                </button>
              </div>
            </>
          )}

          <div className="mt-6 grid grid-cols-3 gap-2 rounded-lg border border-zinc-200/80 bg-[#f6f7f5] p-3.5 text-center text-[11px] font-medium text-zinc-600">
            <div className="flex flex-col items-center gap-1">
              <Truck className="h-4 w-4 text-teal-800" />
              Free above ₹499
            </div>
            <div className="flex flex-col items-center gap-1">
              <RotateCcw className="h-4 w-4 text-teal-800" />
              7-Day Returns
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-teal-800" />
              Admin Verified
            </div>
          </div>

          {canManage && (
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-zinc-200/80 pt-4">
              <span className="mr-1 text-xs text-zinc-400">Manage:</span>
              <Link
                to={`/product/${encodeURIComponent(product.prodId)}/edit`}
                className="btn-outline py-1.5 text-xs"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="btn-red py-1.5 text-xs"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
