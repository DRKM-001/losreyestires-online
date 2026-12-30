import Link from 'next/link';
import { Phone, MessageCircle, Store, Truck } from 'lucide-react';
import { PageHero, heroBtn } from '@/components/layout/PageHero';
import { ProductImage } from '@/components/shop/ProductImage';
import { generatePageMetadata } from '@/lib/metadata';
import { site } from '@/lib/site';
import { listStock, money, stockImage, type ShopStockItem } from '@/lib/store';

export const metadata = generatePageMetadata({
  title: 'In Stock at Our Shop — Wheels Ready Today',
  description: 'Wheels on our shelves at Los Reyes Tires in El Cajon: Method, Eagle Alloys, Curva and more. Call or text to order; we can mount them today or arrange shipping.',
  path: '/shop/in-stock',
});

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

const short = (s: string | null) => (s ?? '').match(/\d{3}\s*\/\s*\d{2}\s*Z?R\s*\d{2}/i)?.[0].replace(/\s/g, '').toUpperCase() ?? (s ?? '').match(/\d+(?:\.\d+)?\s*x\s*\d+(?:\.\d+)?/i)?.[0].replace(/\s/g, '') ?? s ?? '';
const isTire = (i: ShopStockItem) => i.kind === 'new_tire' || i.kind === 'used_tire';
const nameOf = (i: ShopStockItem) => [i.brand, i.model].filter(Boolean).join(' ') || i.part_number || (isTire(i) ? 'Tire' : 'Wheel');
const detailOf = (i: ShopStockItem) =>
  isTire(i)
    ? [i.load_speed, i.tire_type, i.kind === 'used_tire' ? (i.tread_32 != null ? `Used · ${i.tread_32}/32" tread` : 'Used') : 'New'].filter(Boolean).join(' · ')
    : [i.bolt_patterns?.join(' / ') || (i.bolt_patterns && !i.bolt_patterns.length ? 'Undrilled' : null), i.offset, i.finish].filter(Boolean).join(' · ');
const waText = (i: ShopStockItem) =>
  `Hi! I'm interested in the ${nameOf(i)} ${short(i.size)}${i.bolt_patterns?.length ? ` ${i.bolt_patterns.join('/')}` : ''}${i.part_number ? ` (part ${i.part_number})` : ''} you have in stock. Is it still available?`;

export default async function InStockPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const all = await listStock();
  const rims = [...new Set(all.map((i) => i.rim).filter((r): r is number => !!r))].sort((a, b) => a - b);
  const bolts = [...new Set(all.flatMap((i) => i.bolt_patterns ?? []))].sort();
  const items = all
    .filter((i) => !sp.size || String(i.rim) === sp.size)
    .filter((i) => !sp.bolt || (i.bolt_patterns ?? []).includes(sp.bolt));
  const href = (k: 'size' | 'bolt', v?: string) => {
    const p = new URLSearchParams(Object.entries(sp).filter((e): e is [string, string] => !!e[1]));
    if (v) p.set(k, v); else p.delete(k);
    const q = p.toString();
    return `/shop/in-stock${q ? `?${q}` : ''}`;
  };
  const chip = (on: boolean) => `rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'border-blaze-500 bg-blaze-500 text-white' : 'border-sand-300 bg-white text-stone-750 hover:border-blaze-500 hover:text-blaze-600'}`;

  return (
    <main className="min-h-screen bg-sand-50">
      <PageHero chip="On our shelves" title={<>In stock at <span className="display-italic text-blaze-500">our shop</span></>}
        lede="Wheels and tires sitting in our El Cajon shop right now. These aren't sold online: call or text us to order. We'll mount and balance them same day, or arrange shipping for you.">
        <a href={site.phoneHref} className={heroBtn.primary}><Phone className="h-5 w-5" aria-hidden="true" /> Call {site.phone}</a>
        <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hi! I saw your in-stock wheels on the website. Can you help me?')}`} className={heroBtn.wa}><MessageCircle className="h-5 w-5" aria-hidden="true" /> WhatsApp</a>
      </PageHero>

      <section className="container-x py-8 sm:py-10">
        <div className="mb-6 grid gap-3 rounded-xl border border-blaze-500/30 bg-white p-4 shadow-card sm:grid-cols-2">
          <p className="flex items-start gap-3 text-sm text-stone-750">
            <Store className="mt-0.5 h-5 w-5 flex-none text-blaze-500" aria-hidden="true" />
            <span><strong className="text-stone-850">Call to order.</strong> These are our own shop stock, not the online store, so there&apos;s no cart. Quantities change fast; call or text to hold a set.</span>
          </p>
          <p className="flex items-start gap-3 text-sm text-stone-750">
            <Truck className="mt-0.5 h-5 w-5 flex-none text-blaze-500" aria-hidden="true" />
            <span><strong className="text-stone-850">Shipping is arranged by us.</strong> Pick up and mount at the shop, or ask us for a shipping quote to your address.</span>
          </p>
        </div>

        {all.length ? (
          <div className="mb-6 flex flex-col gap-3">
            <div className="flex flex-wrap gap-2">
              <Link href={href('size')} className={chip(!sp.size)}>All sizes</Link>
              {rims.map((r) => (
                <Link key={r} href={href('size', String(r))} className={chip(sp.size === String(r))}>{r}&quot;</Link>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href={href('bolt')} className={chip(!sp.bolt)}>Any bolt pattern</Link>
              {bolts.map((b) => (
                <Link key={b} href={href('bolt', b)} className={chip(sp.bolt === b)}>{b}</Link>
              ))}
            </div>
            <p className="text-sm text-stone-750/70">{items.length} {items.length === 1 ? 'item' : 'items'} · {items.reduce((n, i) => n + i.qty, 0)} in stock</p>
          </div>
        ) : null}

        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((i) => (
              <article key={i.id} className="flex flex-col overflow-hidden rounded-xl border border-sand-200 bg-white shadow-card">
                <div className="relative aspect-[4/3] bg-sand-100">
                  <ProductImage src={stockImage(i.image)} alt={nameOf(i)} kind={isTire(i) ? 'tire' : 'wheel'} className="h-full w-full object-contain p-6" />
                  <span className="absolute left-3 top-3 clip-slash bg-stone-850 px-2.5 py-1 text-[11px] font-bold uppercase tracking-widest text-sand-50">In our shop</span>
                  <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-stone-850 shadow">{i.qty} in stock</span>
                </div>
                <div className="flex flex-1 flex-col gap-1 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-stone-750/60">{i.brand ?? (isTire(i) ? 'Tire' : 'Wheel')}</p>
                  <h2 className="font-display text-xl font-bold uppercase leading-tight text-stone-850">{i.model ?? nameOf(i)} <span className="text-blaze-600">{short(i.size)}</span></h2>
                  <p className="text-sm text-stone-750">{detailOf(i)}</p>
                  {i.part_number ? <p className="font-mono text-xs text-stone-750/60">{i.part_number}</p> : null}
                  <div className="mt-auto flex items-baseline gap-2 pt-3">
                    <span className="font-display text-2xl font-bold text-stone-850">{i.price_cents != null ? money(i.price_cents) : 'Call for price'}</span>
                    {i.price_cents != null ? <span className="text-xs text-stone-750/70">each</span> : null}
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blaze-600">Call to order · shipping arranged by us</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <a href={site.phoneHref} className="inline-flex items-center justify-center gap-1.5 rounded-md bg-blaze-500 px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-white hover:bg-blaze-600"><Phone className="h-4 w-4" aria-hidden="true" /> Call</a>
                    <a href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(waText(i))}`} className="inline-flex items-center justify-center gap-1.5 rounded-md bg-wa-500 px-3 py-2.5 text-sm font-bold uppercase tracking-wide text-ink-950 hover:bg-wa-600"><MessageCircle className="h-4 w-4" aria-hidden="true" /> Text</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-sand-200 bg-white p-10 text-center text-stone-750">
            {all.length ? 'Nothing in stock matches. Try another size or bolt pattern.' : 'Call us for what we have on the shelves today.'} <a href={site.phoneHref} className="font-semibold text-blaze-600">{site.phone}</a>
          </div>
        )}
      </section>
    </main>
  );
}
