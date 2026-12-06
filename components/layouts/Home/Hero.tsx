import Image from 'next/image';
import Link from 'next/link';
import { FiArrowLeft, FiArrowUpLeft } from 'react-icons/fi';

function Hero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate min-h-[680px] overflow-hidden bg-[#21170f] text-white sm:min-h-[720px] lg:min-h-[min(820px,calc(100svh-76px))]"
    >
      <Image
        src="/images/hero-campaign.png"
        alt="مدل با لباس مجلسی دست‌دوز در فضایی الهام‌گرفته از معماری ایرانی"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-[34%_center] sm:object-center"
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(270deg,rgba(24,16,10,0.9)_0%,rgba(24,16,10,0.76)_34%,rgba(24,16,10,0.24)_69%,rgba(24,16,10,0.04)_100%)] max-sm:bg-[linear-gradient(0deg,rgba(24,16,10,0.94)_0%,rgba(24,16,10,0.7)_42%,rgba(24,16,10,0.04)_100%)]"
      />

      <div
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-[48%] border-r border-white/10 lg:block"
        aria-hidden="true"
      >
        <span className="absolute right-10 top-12 h-20 w-px bg-[#d6b47c]/70" />
        <span className="absolute bottom-12 right-10 h-20 w-px bg-[#d6b47c]/70" />
      </div>

      <div className="mx-auto flex min-h-[680px] max-w-[1360px] items-end px-5 pb-12 pt-24 sm:min-h-[720px] sm:px-8 sm:pb-16 lg:min-h-[min(820px,calc(100svh-76px))] lg:items-center lg:px-16 lg:py-20">
        <div className="relative w-full max-w-[590px] lg:me-8">
          <div className="mb-6 flex items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-[#ead5b3] sm:text-xs">
            <span className="h-px w-9 bg-[#d6b47c]" />
            <span>رانیس استایل · کالکشن تازه</span>
          </div>

          <h1
            id="home-hero-title"
            className="max-w-[560px] text-[2.65rem] font-bold leading-[1.55] tracking-tight sm:text-6xl sm:leading-[1.45] lg:text-[4.4rem]"
          >
            زیبایی، در جزئیاتی‌ست که{' '}
            <span className="text-[#e4c38f]">به تن میکنید!</span>
          </h1>

          <p className="mt-5 max-w-[430px] text-sm leading-8 text-white/75 sm:mt-6 sm:text-base sm:leading-9">
            برای لحظه‌هایی که می‌خواهید به‌یادماندنی باشید؛ انتخابی از پوشاک
            زنانه با طراحی ظریف و اصیل.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4">
            <Link
              href="/shop"
              className="group inline-flex min-h-14 items-center gap-7 rounded-full bg-[#e5c798] px-6 text-sm font-semibold text-[#24190f] transition-colors hover:bg-[#f0d8b0] focus-visible:outline-white sm:px-7"
            >
              دیدن کالکشن
              <FiArrowLeft
                aria-hidden="true"
                className="text-lg transition-transform group-hover:-translate-x-1"
              />
            </Link>
            <Link
              href="/categories"
              className="inline-flex min-h-14 items-center gap-2 rounded-full border border-white/35 px-6 text-sm font-medium text-white transition-colors hover:border-white hover:bg-white/10 sm:px-7"
            >
              دسته‌بندی‌ها
              <FiArrowUpLeft aria-hidden="true" className="text-base" />
            </Link>
          </div>

          <div className="mt-12 flex items-center gap-3 text-xs text-white/65 sm:mt-16">
            <span className="h-px w-8 bg-[#d6b47c]" />
            <span>برای استایلی که از شما شروع می‌شود</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
