'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, Illustration } from './Icons';

const links = [
  { href: '/', label: 'Dashboard', icon: 'home' },
  { href: '/tasks', label: 'Tasks', icon: 'checkc' },
];

export default function Sidebar() {
  const path = usePathname();
  const isOn = (h: string) => (h === '/' ? path === '/' : path.startsWith(h));
  return (
    <>
      {/* Mobile / tablet: bottom tab bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-2 border-t border-line bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            aria-current={isOn(l.href) ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium ${isOn(l.href) ? 'text-brand' : 'text-mute'}`}
          >
            <Icon n={l.icon} className="h-6 w-6" /> {l.label}
          </Link>
        ))}
      </nav>
      {/* Desktop: right sidebar */}
      <aside className="card hidden lg:block">
        <nav className="flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium ${isOn(l.href) ? 'bg-soft text-brand' : 'text-mute hover:bg-soft'}`}
            >
              <Icon n={l.icon} className="h-5 w-5" /> {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-24 text-center">
          <Illustration className="mx-auto w-40" />
          <p className="mt-2 text-xs italic text-mute">
            Plan. Organise. Achieve.
          </p>
        </div>
      </aside>
    </>
  );
}
