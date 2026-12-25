import { useState, useEffect, useMemo } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingBag, Search, Plus, LogOut, User } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { useProducts } from '../../context/ProductsContext';

export function StoreNavbar() {
  const { cartCount, getProductStatus } = useStore();
  const { currentUser, isSeller, isAdmin, isUser, logout } = useAuth();
  const { products } = useProducts();
  const navigate = useNavigate();
  const location = useLocation();
  const [search, setSearch] = useState('');

  const pendingCount = useMemo(
    () => products.filter((p) => getProductStatus(p.prodId) === 'PENDING').length,
    [products, getProductStatus]
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearch(params.get('q') || '');
  }, [location.search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-teal-800' : 'text-zinc-600 hover:text-zinc-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-800 text-xs font-extrabold tracking-tight text-white">
            RS
          </span>
          <div className="leading-none">
            <span className="font-heading block text-[17px] font-extrabold tracking-tight text-zinc-900">
              RohitStore
            </span>
            <span className="block text-[10px] font-medium tracking-wide text-zinc-400">
              by Rohit Sawase
            </span>
          </div>
        </Link>

        {/* Search */}
        <form
          onSubmit={handleSubmit}
          className="relative order-3 w-full md:order-2 md:max-w-xs md:flex-1 lg:max-w-sm"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products, brands..."
            aria-label="Search products"
            className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pl-9 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </form>

        {/* Role-aware Navigation */}
        <nav className="order-2 flex flex-wrap items-center gap-4 md:order-3">
          <NavLink to="/" end className={navLinkClass}>
            Shop
          </NavLink>

          {isUser && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}

          {isSeller && (
            <>
              <NavLink to="/seller" className={navLinkClass}>
                Seller Panel
              </NavLink>
              <Link
                to="/add-product"
                className="hidden items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 hover:border-teal-700/40 hover:bg-teal-50 hover:text-teal-900 sm:inline-flex"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Product
              </Link>
            </>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                Admin Panel
                {pendingCount > 0 && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {pendingCount}
                  </span>
                )}
              </span>
            </NavLink>
          )}

          <Link
            to="/cart"
            className="inline-flex items-center gap-1.5 rounded-full bg-teal-800 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-900"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag</span>
            <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold leading-none">
              {cartCount}
            </span>
          </Link>

          {currentUser ? (
            <div className="flex items-center gap-2 border-l border-zinc-200 pl-3">
              <span className="hidden text-xs text-zinc-600 lg:inline">
                <strong className="text-zinc-900">{currentUser.name}</strong>{' '}
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-600">
                  {currentUser.role}
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                title="Sign out"
                aria-label="Sign out"
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
            >
              <User className="h-3.5 w-3.5" />
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
