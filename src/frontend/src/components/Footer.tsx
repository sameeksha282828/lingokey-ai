export default function Footer() {
  const year = new Date().getFullYear();
  const utm = encodeURIComponent(
    typeof window !== "undefined" ? window.location.hostname : "",
  );

  return (
    <footer className="bg-card border-t border-border py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-accent font-display font-bold text-lg">
            LingoKey
          </span>
          <span className="text-muted-foreground text-sm">AI</span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <a
            href="https://caffeine.ai/support"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors duration-200"
            data-ocid="footer.about_link"
          >
            About
          </a>
          <a
            href="https://caffeine.ai/support"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors duration-200"
            data-ocid="footer.faq_link"
          >
            FAQ
          </a>
          <a
            href="https://caffeine.ai/support"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors duration-200"
            data-ocid="footer.support_link"
          >
            Support
          </a>
        </nav>
        <p className="text-xs text-muted-foreground">
          © {year}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${utm}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </footer>
  );
}
