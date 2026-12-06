'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { FiArrowUpLeft, FiSearch, FiShoppingBag, FiX } from 'react-icons/fi';

type Product = {
  _id: string;
  name: string;
  gallery?: string[];
  variant?: { price: number; isActive?: boolean }[];
};

type SearchResponse = { data?: { items?: Product[] } };

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('fa-IR').format(price)} تومان`;

function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const resultsId = 'header-search-results';
  const searchHref = `/shop?q=${encodeURIComponent(query.trim())}`;

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(-1);
  }, []);

  useEffect(() => {
    if (open && window.matchMedia('(max-width: 767px)').matches) {
      mobileInputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab' || !window.matchMedia('(max-width: 767px)').matches) return;

      const dialog = rootRef.current?.querySelector('[role="dialog"]');
      const focusable = dialog
        ? Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href]'))
            .filter((element) => element.getClientRects().length > 0)
        : [];
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, close]);

  useEffect(() => {
    const term = query.trim();
    if (!open || term.length < 2) {
      setProducts([]);
      setLoading(false);
      setError(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(false);
      try {
        const response = await fetch(
          `/api/products?q=${encodeURIComponent(term)}&limit=6`,
          { signal: controller.signal },
        );
        if (!response.ok) throw new Error('Search failed');
        const result = (await response.json()) as SearchResponse;
        setProducts(result.data?.items ?? []);
        setActiveIndex(-1);
      } catch {
        if (!controller.signal.aborted) {
          setProducts([]);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, open]);

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && products.length) {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % products.length);
    } else if (event.key === 'ArrowUp' && products.length) {
      event.preventDefault();
      setActiveIndex((index) => (index <= 0 ? products.length - 1 : index - 1));
    } else if (event.key === 'Enter' && activeIndex >= 0 && products[activeIndex]) {
      event.preventDefault();
      window.location.href = `/shop?q=${encodeURIComponent(products[activeIndex].name)}`;
    }
  }

  function handleChange(value: string) {
    setQuery(value);
    setActiveIndex(-1);
  }

  function ResultList() {
    return (
      <div id={resultsId} role="listbox" aria-label="نتایج محصولات" className="min-h-0 flex-1 overflow-y-auto p-2 md:max-h-[min(58vh,27rem)] md:flex-none">
        {query.trim().length < 2 ? (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-gold-soft)] text-2xl text-[var(--accent-gold)]">
              <FiSearch aria-hidden="true" />
            </span>
            <p className="text-sm font-semibold text-[var(--text-primary)]">محصول مورد نظرت را پیدا کن</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">نام محصول یا دسته‌بندی را جست‌وجو کن</p>
          </div>
        ) : loading ? (
          <div role="status" aria-label="در حال جست‌وجو" className="space-y-2 p-1">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex animate-pulse items-center gap-3 rounded-xl p-2">
                <span className="h-14 w-14 shrink-0 rounded-xl bg-[var(--bg-subtle)]" />
                <span className="flex-1 space-y-2">
                  <span className="block h-3 w-2/3 rounded bg-[var(--bg-subtle)]" />
                  <span className="block h-3 w-1/3 rounded bg-[var(--bg-subtle)]" />
                </span>
              </div>
            ))}
          </div>
        ) : error ? (
          <p role="status" className="px-4 py-10 text-center text-sm text-red-700">
            جست‌وجو با مشکل روبه‌رو شد. کمی بعد دوباره تلاش کن.
          </p>
        ) : products.length ? (
          <>
            <p className="px-3 pb-1 pt-2 text-xs font-medium text-[var(--text-muted)]">محصولات پیشنهادی</p>
            <div className="space-y-1">
              {products.map((product, index) => {
                const prices = product.variant
                  ?.filter((variant) => variant.isActive !== false)
                  .map((variant) => variant.price);
                const price = prices?.length ? Math.min(...prices) : undefined;
                return (
                  <Link
                    id={`header-search-option-${index}`}
                    key={product._id}
                    href={`/shop?q=${encodeURIComponent(product.name)}`}
                    role="option"
                    aria-selected={activeIndex === index}
                    onClick={close}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`group flex items-center gap-3 rounded-xl p-2 transition-colors ${activeIndex === index ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]'}`}
                  >
                    {product.gallery?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.gallery[0]} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-[var(--bg-subtle)] object-cover" />
                    ) : (
                      <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface)] text-xl text-[var(--text-muted)]">
                        <FiShoppingBag />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-[var(--text-primary)]">{product.name}</span>
                      {price !== undefined && <span className="mt-1 block text-xs text-[var(--text-secondary)]">{formatPrice(price)}</span>}
                    </span>
                    <FiArrowUpLeft aria-hidden="true" className="me-1 shrink-0 text-base text-[var(--text-muted)] transition group-hover:-translate-x-0.5 group-hover:text-[var(--text-primary)]" />
                  </Link>
                );
              })}
            </div>
            <Link href={searchHref} onClick={close} className="mt-2 flex min-h-11 items-center justify-center rounded-xl border-t border-[var(--border-subtle)] px-3 pt-2 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface)]">
              دیدن همهٔ نتایج برای «{query.trim()}»
              <FiArrowUpLeft aria-hidden="true" className="ms-2" />
            </Link>
          </>
        ) : (
          <div className="px-5 py-10 text-center">
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-surface)] text-xl text-[var(--text-muted)]"><FiSearch aria-hidden="true" /></span>
            <p className="text-sm font-semibold text-[var(--text-primary)]">نتیجه‌ای پیدا نشد</p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">املای عبارت را بررسی کن یا کلمهٔ دیگری بنویس.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative z-50">
      <form action="/shop" role="search" className="hidden h-12 w-full items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 transition focus-within:border-[var(--accent-gold)] focus-within:bg-white focus-within:shadow-[0_0_0_3px_var(--accent-gold-soft)] md:flex">
        <FiSearch aria-hidden="true" className="shrink-0 text-xl text-[var(--text-muted)]" />
        <input
          type="search"
          name="q"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(event) => { handleChange(event.target.value); setOpen(true); }}
          onKeyDown={onInputKeyDown}
          placeholder="جست‌وجو در میان محصولات..."
          autoComplete="off"
          minLength={2}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={resultsId}
          aria-activedescendant={activeIndex >= 0 ? `header-search-option-${activeIndex}` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-muted)]"
        />
        {query && <button type="button" onClick={() => handleChange('')} aria-label="پاک کردن جست‌وجو" className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"><FiX aria-hidden="true" /></button>}
        <span aria-hidden="true" className="hidden rounded-md border border-[var(--border-card)] bg-white px-2 py-1 text-[10px] text-[var(--text-muted)] xl:block">جست‌وجو</span>
      </form>

      <button type="button" aria-label="باز کردن جست‌وجوی محصولات" aria-expanded={open} onClick={() => setOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-white text-lg text-[var(--text-secondary)] transition hover:border-[var(--accent-gold)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] md:hidden">
        <FiSearch aria-hidden="true" />
      </button>

      {open && (
        <>
          <button type="button" aria-label="بستن جست‌وجو" onClick={close} className="fixed inset-0 z-[90] hidden cursor-default bg-black/25 md:block" />
          <section role="dialog" aria-modal="true" aria-label="جست‌وجوی محصولات" className="fixed inset-0 z-[100] flex flex-col bg-white md:absolute md:inset-x-auto md:inset-y-auto md:end-0 md:top-[calc(100%+0.75rem)] md:block md:w-[min(34rem,calc(100vw-2rem))] md:overflow-hidden md:rounded-2xl md:border md:border-[var(--border-subtle)] md:shadow-[0_24px_70px_rgba(28,26,24,0.2)]">
            <div className="border-b border-[var(--border-subtle)] bg-white px-4 pb-4 pt-[max(1rem,env(safe-area-inset-top))] md:hidden">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-base font-bold text-[var(--text-primary)]">جست‌وجو</span>
                <button type="button" onClick={close} aria-label="بستن جست‌وجو" className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-surface)] text-lg text-[var(--text-secondary)]"><FiX aria-hidden="true" /></button>
              </div>
              <form action="/shop" role="search" className="flex h-12 items-center gap-3 rounded-xl border border-[var(--border-card)] bg-[var(--bg-surface)] px-3 focus-within:border-[var(--accent-gold)] focus-within:bg-white">
                <FiSearch aria-hidden="true" className="shrink-0 text-xl text-[var(--text-muted)]" />
                <input ref={mobileInputRef} type="search" name="q" value={query} onChange={(event) => handleChange(event.target.value)} onKeyDown={onInputKeyDown} placeholder="نام محصول یا دسته‌بندی..." autoComplete="off" minLength={2} role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls={resultsId} aria-activedescendant={activeIndex >= 0 ? `header-search-option-${activeIndex}` : undefined} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[var(--text-muted)] md:text-sm" />
                {query && <button type="button" onClick={() => handleChange('')} aria-label="پاک کردن جست‌وجو" className="rounded-full p-1.5 text-[var(--text-muted)]"><FiX aria-hidden="true" /></button>}
              </form>
            </div>
            <div className="hidden items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3 md:flex">
              <p className="text-sm font-semibold text-[var(--text-primary)]">{query.trim().length >= 2 ? 'نتایج جست‌وجو' : 'شروع جست‌وجو'}</p>
              <button type="button" onClick={close} aria-label="بستن جست‌وجو" className="flex h-8 w-8 items-center justify-center rounded-lg text-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"><FiX aria-hidden="true" /></button>
            </div>
            {ResultList()}
          </section>
        </>
      )}
    </div>
  );
}

export default HeaderSearch;
