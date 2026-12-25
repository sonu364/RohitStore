import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from './ToastContext';

const CART_KEY = 'rohitstore-cart';
const META_KEY = 'rohitstore-product-meta';
const ORDERS_KEY = 'rohitstore-orders';

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const toast = useToast();
  const [cart, setCart] = useState(() => readStorage(CART_KEY, []));
  const [metaMap, setMetaMap] = useState(() => readStorage(META_KEY, {}));
  const [orders, setOrders] = useState(() => readStorage(ORDERS_KEY, []));

  useEffect(() => writeStorage(CART_KEY, cart), [cart]);
  useEffect(() => writeStorage(META_KEY, metaMap), [metaMap]);
  useEffect(() => writeStorage(ORDERS_KEY, orders), [orders]);

  const setProductMeta = useCallback((prodId, meta) => {
    const key = String(prodId);
    setMetaMap((prev) => ({
      ...prev,
      [key]: { ...(prev[key] || {}), ...meta },
    }));
  }, []);

  /**
   * Returns approval status for a product.
   * Pre-existing products without a status default to APPROVED so existing items remain visible.
   */
  const getProductStatus = useCallback(
    (prodId) => {
      const meta = metaMap[String(prodId)];
      return meta?.status || 'APPROVED';
    },
    [metaMap]
  );

  const approveProduct = useCallback(
    (prodId, name) => {
      const key = String(prodId);
      setMetaMap((prev) => ({
        ...prev,
        [key]: {
          ...(prev[key] || {}),
          status: 'APPROVED',
          rejectionReason: '',
          reviewedAt: new Date().toISOString(),
        },
      }));
      toast.success('Product approved', `${name || `#${prodId}`} is now live on the store.`);
    },
    [toast]
  );

  const rejectProduct = useCallback(
    (prodId, name, reason = '') => {
      const key = String(prodId);
      setMetaMap((prev) => ({
        ...prev,
        [key]: {
          ...(prev[key] || {}),
          status: 'REJECTED',
          rejectionReason: reason.trim(),
          reviewedAt: new Date().toISOString(),
        },
      }));
      toast.warning('Product rejected', `${name || `#${prodId}`} was sent back to the seller.`);
    },
    [toast]
  );

  const cleanupProduct = useCallback((prodId) => {
    const idNum = Number(prodId);
    const key = String(prodId);
    setCart((prev) => prev.filter((item) => Number(item.prodId) !== idNum));
    setMetaMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const addToCart = useCallback(
    (product, qty = 1) => {
      const idNum = Number(product.prodId);
      setCart((prev) => {
        const existing = prev.find((item) => Number(item.prodId) === idNum);
        if (existing) {
          return prev.map((item) =>
            Number(item.prodId) === idNum
              ? { ...item, qty: Math.min(99, item.qty + qty) }
              : item
          );
        }
        return [...prev, { prodId: idNum, qty: Math.max(1, Math.min(99, qty)) }];
      });
      toast.success('Added to bag', `${product.name} added.`);
    },
    [toast]
  );

  const updateCartQty = useCallback((prodId, qty) => {
    const idNum = Number(prodId);
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => Number(item.prodId) !== idNum));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        Number(item.prodId) === idNum ? { ...item, qty: Math.min(99, qty) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((prodId) => {
    const idNum = Number(prodId);
    setCart((prev) => prev.filter((item) => Number(item.prodId) !== idNum));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const getCartQty = useCallback(
    (prodId) => cart.find((item) => Number(item.prodId) === Number(prodId))?.qty || 0,
    [cart]
  );

  const placeOrder = useCallback(
    ({ items, subtotal, delivery, total, customer, payment, userEmail }) => {
      const order = {
        id: `RS-${Date.now().toString().slice(-6)}`,
        createdAt: new Date().toISOString(),
        status: payment.method === 'COD' ? 'Confirmed (COD)' : 'Paid',
        userEmail: userEmail || '',
        items,
        subtotal,
        delivery,
        total,
        customer,
        payment,
      };
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      toast.success('Order placed', `Order ${order.id} confirmed.`);
      return order;
    },
    [toast]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const value = useMemo(
    () => ({
      cart,
      metaMap,
      orders,
      cartCount,
      setProductMeta,
      getProductStatus,
      approveProduct,
      rejectProduct,
      cleanupProduct,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getCartQty,
      placeOrder,
    }),
    [
      cart,
      metaMap,
      orders,
      cartCount,
      setProductMeta,
      getProductStatus,
      approveProduct,
      rejectProduct,
      cleanupProduct,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      getCartQty,
      placeOrder,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
