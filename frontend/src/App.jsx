import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProductsProvider } from './context/ProductsContext';
import { StoreProvider } from './context/StoreContext';
import { StoreLayout } from './components/store/StoreLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { StoreHomePage } from './pages/StoreHomePage';
import { StoreProductDetailPage } from './pages/StoreProductDetailPage';
import { StoreAddProductPage } from './pages/StoreAddProductPage';
import { StoreEditProductPage } from './pages/StoreEditProductPage';
import { SellerDashboardPage } from './pages/SellerDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { LoginPage } from './pages/LoginPage';
import { CartPage } from './pages/CartPage';
import { OrdersPage } from './pages/OrdersPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <ProductsProvider>
          <StoreProvider>
            <BrowserRouter>
              <Routes>
                <Route element={<StoreLayout />}>
                  <Route index element={<StoreHomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/product/:prodId" element={<StoreProductDetailPage />} />
                  <Route path="/cart" element={<CartPage />} />

                  {/* Customer orders */}
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute allowedRoles={['user', 'admin']}>
                        <OrdersPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Seller dashboard */}
                  <Route
                    path="/seller"
                    element={
                      <ProtectedRoute allowedRoles={['seller']}>
                        <SellerDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Add / Edit Product (Seller & Admin) */}
                  <Route
                    path="/add-product"
                    element={
                      <ProtectedRoute allowedRoles={['seller', 'admin']}>
                        <StoreAddProductPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/product/:prodId/edit"
                    element={
                      <ProtectedRoute allowedRoles={['seller', 'admin']}>
                        <StoreEditProductPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin approval panel */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Friendly redirects */}
                  <Route path="/products" element={<Navigate to="/" replace />} />
                  <Route path="/products/new" element={<Navigate to="/add-product" replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </StoreProvider>
        </ProductsProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
