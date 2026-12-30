import Link from 'next/link';
import { ArrowRight, Store } from 'lucide-react';
import { listStock } from '@/lib/store';

/** "Also on our shelves": links the online store to the shop's own call-to-order stock. */
export async function InStockBanner() {
  const items = await listStock();
  if (!items.length) return null;
  const qty = items.reduce((n, i) => n + i.qty, 0);
  return (
    <div className="container-x pt-8">
      <Link href="/shop/in-stock" className="group flex items-center gap-4 rounded-xl border border-blaze-500/30 bg-white p-4 shadow-card hover:border-blaze-500">
        <Store className="h-8 w-8 flex-none text-blaze-500" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-display text-xl font-bold uppercase leading-tight text-stone-850">In stock at our shop: {qty} wheels</span>
          <span className="block text-sm text-stone-750">{items.length} styles on our shelves in El Cajon. Call to order; we mount same day or arrange shipping.</span>
        </span>
        <ArrowRight className="h-5 w-5 flex-none text-blaze-500 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </Link>
    </div>
  );
}
