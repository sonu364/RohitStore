import { useState } from 'react';
import { Package } from 'lucide-react';

export function ProductArtwork({ product, className = '', iconClassName = 'h-12 w-12' }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(product?.imageUrl) && !imgFailed;

  if (showImage) {
    return (
      <div className={`flex items-center justify-center overflow-hidden bg-zinc-50 ${className}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center bg-[#f0f2ef] text-zinc-400 ${className}`}>
      <Package
        className={`transition-transform duration-300 group-hover:scale-105 ${iconClassName}`}
        strokeWidth={1.3}
      />
      <span className="mt-2 text-[11px] font-medium tracking-wide text-zinc-400">
        No image
      </span>
    </div>
  );
}
