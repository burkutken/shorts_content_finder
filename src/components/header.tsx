import Link from 'next/link';

export default function Header() {
  return (
    <header className="w-full text-center p-6 bg-primary text-primary-foreground">
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tighter font-headline uppercase">
        <Link href="/">Shorts Forge</Link>
      </h1>
      <p className="text-sm font-bold tracking-widest uppercase mt-1">
        Personal Content Workspace
      </p>
      <nav className="mt-4 text-sm font-bold tracking-widest uppercase">
          <ul className="flex justify-center gap-6">
            <li><Link href="/" className="hover:underline">Short-form</Link></li>
            <li><Link href="/longform" className="hover:underline">Long-form</Link></li>
            <li><Link href="/techtok" className="hover:underline">TechTok</Link></li>
          </ul>
      </nav>
    </header>
  );
}
