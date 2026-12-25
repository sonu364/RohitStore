import { Outlet } from 'react-router-dom';
import { StoreNavbar } from './StoreNavbar';
import { StoreFooter } from './StoreFooter';

export function StoreLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7f5]">
      <StoreNavbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
        <Outlet />
      </main>
      <StoreFooter />
    </div>
  );
}
