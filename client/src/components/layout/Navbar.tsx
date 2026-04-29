import { Link } from 'react-router-dom';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-8 h-18 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl text-gold font-400">JOHN</span>
          <span className="font-ui text-sm text-cream font-300 tracking-widest">
            TAILOR
          </span>
        </div>

        <div className="flex items-center gap-8 font-ui text-sm">
          <a href="#" className="text-muted hover:text-cream transition-colors">
            Our Story
          </a>
          <Link to="/admin/login" className="text-muted hover:text-cream transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </nav>
  );
}
