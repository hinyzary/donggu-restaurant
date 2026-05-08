'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: '기분별 추천', emoji: '✨' },
  { href: '/explore', label: '전체 맛집', emoji: '🗺️' },
  { href: '/my-restaurant', label: '나만의 맛집', emoji: '📝' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="navbar">
      <Link href="/" className="navbar-brand">
        <span className="brand-emoji">🍽️</span>
        <span className="brand-text">동구 맛집 탐방</span>
      </Link>
      <ul className="navbar-links">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={pathname === item.href ? 'active' : ''}
            >
              <span>{item.emoji}</span>
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
