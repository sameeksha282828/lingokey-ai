import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bot,
  ChevronDown,
  Globe,
  LogIn,
  LogOut,
  MessageSquare,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/use-auth";

export default function NavBar() {
  const { isAuthenticated, isLoading, login, logout, identity } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const principalShort = `${identity?.getPrincipal().toText().slice(0, 10)}...`;

  const navTabs = [
    {
      to: "/ai",
      label: "AI Assistant",
      icon: Bot,
      match: (p: string) => p === "/ai",
    },
    {
      to: "/translate",
      label: "Translate",
      icon: Globe,
      match: (p: string) => p === "/translate",
    },
    {
      to: "/community",
      label: "Community",
      icon: MessageSquare,
      match: (p: string) => p.startsWith("/community"),
    },
  ];

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link
          to="/ai"
          className="flex items-center gap-2.5 group"
          data-ocid="nav.logo_link"
        >
          <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/30 flex items-center justify-center shadow-sm group-hover:bg-primary/25 transition-smooth">
            <Bot className="w-4.5 h-4.5 text-primary" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-foreground">
            Lingo<span className="text-primary">Key</span>
            <span className="text-muted-foreground font-normal text-xs ml-1 tracking-normal">
              AI
            </span>
          </span>
        </Link>

        {/* Center tabs — desktop */}
        <nav className="hidden sm:flex items-center h-full">
          {navTabs.map(({ to, label, icon: Icon, match }) => {
            const active = match(currentPath);
            return (
              <Link
                key={to}
                to={to}
                className={`relative flex items-center gap-2 px-4 h-16 text-sm font-medium transition-smooth border-b-2 ${
                  active
                    ? "text-primary border-primary"
                    : "text-muted-foreground border-transparent hover:text-foreground hover:border-border"
                }`}
                data-ocid={`nav.${label.toLowerCase().replace(" ", "_")}_tab`}
              >
                <Icon className={`w-4 h-4 ${active ? "text-primary" : ""}`} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth */}
        <div className="flex items-center gap-3">
          {isLoading && (
            <div className="w-8 h-8 rounded-full bg-secondary animate-pulse" />
          )}
          {!isLoading && !isAuthenticated && (
            <Button
              size="sm"
              onClick={() => login()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium shadow-sm"
              data-ocid="nav.login_button"
            >
              <LogIn className="w-4 h-4 mr-2" />
              Login
            </Button>
          )}
          {!isLoading && isAuthenticated && (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-secondary/50 hover:bg-secondary border border-border hover:border-primary/40 text-sm text-foreground transition-smooth"
                data-ocid="nav.profile_dropdown_button"
              >
                <div className="w-7 h-7 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center">
                  <User className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="hidden sm:inline text-muted-foreground text-xs font-mono truncate max-w-[80px]">
                  {principalShort}
                </span>
                <ChevronDown
                  className={`w-3 h-3 text-muted-foreground transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              {dropdownOpen && (
                <div
                  className="absolute right-0 mt-2 w-52 bg-card border border-border rounded-xl shadow-lg overflow-hidden z-50"
                  data-ocid="nav.profile_dropdown"
                >
                  <div className="px-4 py-2.5 border-b border-border bg-secondary/30">
                    <p className="text-xs text-muted-foreground">
                      Signed in as
                    </p>
                    <p className="text-xs font-mono text-foreground truncate">
                      {principalShort}
                    </p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-sm text-foreground hover:bg-secondary hover:text-primary transition-colors"
                    onClick={() => setDropdownOpen(false)}
                    data-ocid="nav.view_profile_link"
                  >
                    <User className="w-4 h-4 text-muted-foreground" />
                    View Profile
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setDropdownOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors border-t border-border"
                    data-ocid="nav.logout_button"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile bottom tabs */}
      <div className="sm:hidden flex border-t border-border bg-card">
        {navTabs.map(({ to, label, icon: Icon, match }) => {
          const active = match(currentPath);
          return (
            <Link
              key={to}
              to={to}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2.5 text-xs font-medium transition-smooth border-t-2 -mt-px ${
                active
                  ? "text-primary border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
              data-ocid={`nav.${label.toLowerCase().replace(" ", "_")}_tab_mobile`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
