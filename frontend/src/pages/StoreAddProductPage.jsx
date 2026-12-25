import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { StoreProductForm } from '../components/store/StoreProductForm';
import { useProducts } from '../context/ProductsContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractApiError } from '../services/api';

export function StoreAddProductPage() {
  const { products, addProduct } = useProducts();
  const { setProductMeta } = useStore();
  const { currentUser, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const existingIds = useMemo(() => products.map((p) => p.prodId), [products]);

  const handleCreate = async (apiPayload, meta) => {
    setSubmitting(true);
    setApiError(null);
    try {
      await addProduct(apiPayload);
      const status = isAdmin ? 'APPROVED' : 'PENDING';
      setProductMeta(apiPayload.prodId, {
        ...meta,
        status,
        sellerName: currentUser?.name || 'RohitStore Seller',
        sellerEmail: currentUser?.email || '',
        rejectionReason: '',
        submittedAt: new Date().toISOString(),
      });
      if (status === 'PENDING') {
        toast.info('Sent for approval', 'Admin must approve this product before it appears in the store.');
        navigate('/seller');
      } else {
        navigate('/admin');
      }
    } catch (err) {
      const friendly = err.friendly || extractApiError(err);
      setApiError(friendly);
      toast.error(friendly.title, friendly.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-lg">
        <Link
          to={isAdmin ? '/admin' : '/seller'}
          className="mb-2 inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-teal-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to {isAdmin ? 'Admin Panel' : 'Seller Panel'}
        </Link>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-zinc-900">
          Add Product
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          {isAdmin
            ? 'Direct admin listings are approved immediately.'
            : 'Seller submissions are saved as Pending Approval until an Admin approves them.'}
        </p>
      </div>

      <StoreProductForm
        mode="create"
        existingIds={existingIds}
        submitting={submitting}
        apiError={apiError}
        onSubmit={handleCreate}
        onCancel={() => navigate(isAdmin ? '/admin' : '/seller')}
      />
    </div>
  );
}
