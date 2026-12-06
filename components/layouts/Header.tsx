import Image from 'next/image';
import Link from 'next/link';
import { FiShoppingBag } from 'react-icons/fi';
import { LuUserRound } from 'react-icons/lu';
import HeaderSearch from '../features/HeaderSearch';

const LINKS = [
  { title: 'صفحه اصلی', href: '/' },
  { title: 'فروشگاه', href: '/shop' },
  { title: 'دسته‌بندی‌ها', href: '/categories' },
  { title: 'درباره ما', href: '/about' },
  { title: 'تماس با ما', href: '/contact' },
];

const iconLinkClass =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline sm:h-10 sm:w-10 sm:text-xl';

function Header() {
  return (
    <header className="border-b border-[var(--border-subtle)] bg-white">
      <div className="mx-auto flex min-h-[68px] max-w-[1360px] items-center justify-between gap-2 px-4 py-2.5 sm:min-h-[76px] sm:gap-4 sm:px-6 sm:py-3 lg:gap-6 lg:px-8">
        <Link
          href="/"
          aria-label="رانیس استایل، صفحه اصلی"
          className="flex shrink-0 items-center gap-2 sm:gap-2.5"
        >
          <Image
            src="/images/logo.webp"
            alt=""
            width={42}
            height={42}
            className="h-9 w-9 object-contain sm:h-[42px] sm:w-[42px]"
          />
          <span className="whitespace-nowrap text-xl font-black leading-none tracking-tight text-[var(--text-primary)] sm:text-[23px]">
            رانیس{' '}
            <span className="text-[10px] font-normal tracking-normal text-[var(--text-secondary)]">
              استایل
            </span>
          </span>
        </Link>

        <nav
          aria-label="منوی اصلی"
          className="hidden shrink-0 items-center gap-5 text-[13px] font-medium text-[var(--text-secondary)] xl:flex 2xl:gap-7"
        >
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap py-2 transition-colors hover:text-[var(--text-primary)]"
            >
              {link.title}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex min-w-0 items-center gap-1 sm:gap-2.5">
          <div className="w-10 sm:w-11 md:w-56 lg:w-64">
            <HeaderSearch />
          </div>
          <Link href="/" aria-label="سبد خرید" className={iconLinkClass}>
            <FiShoppingBag aria-hidden="true" />
          </Link>
          <Link href="/" aria-label="حساب کاربری" className={iconLinkClass}>
            <LuUserRound aria-hidden="true" />
          </Link>
        </div>
      </div>

      <nav
        aria-label="منوی اصلی"
        className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-[var(--border-subtle)] px-3 py-2.5 text-[13px] font-medium text-[var(--text-secondary)] sm:gap-x-4 sm:px-6 xl:hidden"
      >
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] sm:text-[13px]"
          >
            {link.title}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export default Header;
