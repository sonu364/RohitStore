import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="box-card mx-auto max-w-md px-6 py-14 text-center">
      <p className="font-heading text-4xl font-extrabold text-zinc-300">404</p>
      <h1 className="font-heading mt-2 text-lg font-bold text-zinc-900">Page not found</h1>
      <p className="mt-1 text-sm text-zinc-500">
        The page you requested does not exist on RohitStore.
      </p>
      <Link to="/" className="btn-blue mt-5 text-xs">
        Back to Shop
      </Link>
    </div>
  );
}
