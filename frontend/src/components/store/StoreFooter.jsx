import { Link } from 'react-router-dom';

export function StoreFooter() {
  return (
    <footer className="mt-14 border-t border-zinc-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:px-6">
        <p>
          © {new Date().getFullYear()}{' '}
          <span className="font-semibold text-zinc-800">RohitStore</span> — Crafted by{' '}
          <span className="font-semibold text-zinc-800">Rohit Sawase</span>
        </p>
        <div className="flex items-center gap-5">
          <Link to="/" className="transition-colors hover:text-teal-800">Shop</Link>
          <Link to="/cart" className="transition-colors hover:text-teal-800">Bag</Link>
          <Link to="/login" className="transition-colors hover:text-teal-800">Login</Link>
        </div>
      </div>
    </footer>
  );
}
