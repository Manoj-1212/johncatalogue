export function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="text-center">
          <div className="flex items-center gap-2 justify-center mb-4">
            <span className="font-display text-lg text-gold">JOHN</span>
            <span className="font-ui text-sm text-cream tracking-widest">TAILOR</span>
          </div>
          <p className="font-body text-sm text-muted mb-2">
            Crafted to your measure.
          </p>
          <p className="font-ui text-xs text-muted">
            <a
              href="mailto:bespoke@johntailor.com"
              className="text-gold hover:text-gold-light"
            >
              bespoke@johntailor.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
