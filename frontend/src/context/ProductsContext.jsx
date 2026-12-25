import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { productService } from '../services/productService';
import { extractApiError } from '../services/api';
import { useToast } from './ToastContext';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const toast = useToast();

  const refreshProducts = useCallback(
    async ({ silent = false, showSuccessToast = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);

      try {
        const data = await productService.getAllProducts();
        setProducts(data);
        setError(null);
        if (showSuccessToast) {
          toast.success(
            'Catalog refreshed',
            `Loaded ${data.length} product${data.length === 1 ? '' : 's'}.`
          );
        }
        return data;
      } catch (err) {
        const friendly = err.friendly || extractApiError(err);
        setError(friendly);
        if (showSuccessToast) {
          toast.error(friendly.title, friendly.message);
        }
        return null;
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    refreshProducts();
  }, [refreshProducts]);

  const fetchProductById = useCallback(async (prodId) => {
    return productService.getProductById(prodId);
  }, []);

  const addProduct = useCallback(
    async (payload) => {
      await productService.createProduct(payload);
      await refreshProducts({ silent: true });
      toast.success('Product saved', `${payload.name} (#${payload.prodId}) added.`);
    },
    [refreshProducts, toast]
  );

  const editProduct = useCallback(
    async (payload) => {
      await productService.updateProduct(payload);
      await refreshProducts({ silent: true });
      toast.success('Product updated', `Saved changes to ${payload.name}.`);
    },
    [refreshProducts, toast]
  );

  const removeProduct = useCallback(
    async (prodId, productName) => {
      await productService.deleteProduct(prodId);
      await refreshProducts({ silent: true });
      toast.success('Product deleted', `${productName || `#${prodId}`} removed.`);
    },
    [refreshProducts, toast]
  );

  const value = useMemo(
    () => ({
      products,
      loading,
      refreshing,
      error,
      refreshProducts,
      fetchProductById,
      addProduct,
      editProduct,
      removeProduct,
    }),
    [
      products,
      loading,
      refreshing,
      error,
      refreshProducts,
      fetchProductById,
      addProduct,
      editProduct,
      removeProduct,
    ]
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used inside ProductsProvider');
  return ctx;
}
