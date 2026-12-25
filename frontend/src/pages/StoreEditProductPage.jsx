import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StoreProductForm } from '../components/store/StoreProductForm';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/api';

export function StoreEditProductPage() {
  const { prodId } = useParams();
  const navigate = useNavigate();
  const { fetchProductById, editProduct } = useProducts();
  const { metaMap, setProductMeta } = useStore();
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await fetchProductById(prodId);
      setProduct(data);
    } catch (err) {
      setLoadError(err.friendly || extractApiError(err));
    } finally {
      setLoading(false);
    }
  }, [fetchProductById, prodId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleUpdate = async (apiPayload, meta) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await editProduct(apiPayload);
      const nextMeta = isAdmin
        ? meta
        : { ...meta, status: 'PENDING', rejectionReason: '' };
      setProductMeta(apiPayload.prodId, nextMeta);
      if (!isAdmin) {
        toast.info('Resubmitted for approval', 'Admin will review your updated listing.');
        navigate('/seller');
      } else {
        navigate(`/product/${encodeURIComponent(apiPayload.prodId)}`);
      }
    } catch (err) {
      const friendly = err.friendly || extractApiError(err);
      setSubmitError(friendly);
      toast.error(friendly.title, friendly.message);
    } finally {
      setSubmitting(false);
    }
  };

  const existingMeta = product ? metaMap[String(product.prodId)] || {} : {};

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-lg">
        <Link
          to={isAdmin ? '/admin' : '/seller'}
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-teal-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </Link>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-zinc-900">
          Edit Product #{prodId}
        </h1>
        {!isAdmin && (
          <p className="mt-0.5 text-sm text-zinc-500">
            Saving changes will resubmit this product for Admin approval.
          </p>
        )}
      </div>

      {loading ? (
        <div className="box-card mx-auto max-w-lg py-12 text-center text-sm text-zinc-500">
          Loading...
        </div>
      ) : loadError ? (
        <div className="box-card mx-auto max-w-lg border-rose-200 bg-rose-50/70 p-6 text-center">
          <p className="text-sm font-bold text-rose-800">{loadError.title}</p>
          <p className="mt-1 text-xs text-rose-700">{loadError.message}</p>
          <Link to="/" className="btn-outline mt-4 text-xs">
            Back to Shop
          </Link>
        </div>
      ) : (
        <StoreProductForm
          mode="edit"
          initialValues={{
            prodId: product.prodId,
            name: product.name,
            price: String(Math.round(Number(product.price))),
            brand: existingMeta.brand || '',
            description: existingMeta.description || '',
            imageUrl: existingMeta.imageUrl || '',
          }}
          submitting={submitting}
          apiError={submitError}
          onSubmit={handleUpdate}
          onCancel={() => navigate(isAdmin ? '/admin' : '/seller')}
        />
      )}
    </div>
  );
}
