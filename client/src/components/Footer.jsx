import React from 'react';
import { Link } from 'react-router-dom';
import logoImg from '../assets/logo.png';

const Footer = () => {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="grid w-full gap-8 px-4 py-10 sm:px-6 lg:px-8 md:grid-cols-4">
        {/* Brand Col */}
        <div>
          <span className="flex min-w-0 items-center gap-2.5">
            <img
              src={logoImg}
              alt="Passport Sathi Logo"
              className="h-10 w-10 rounded-md object-contain shrink-0"
            />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-sm font-bold tracking-tight text-foreground">
                Passport Sathi
              </span>
              <span className="block truncate text-[11px] text-muted-foreground">
                Passport Automation System
              </span>
            </span>
          </span>
          <p className="mt-3 max-w-xs text-sm text-muted-foreground leading-relaxed">
            A college-project simulation of a digital passport application workflow. Not an official government service.
          </p>
        </div>

        {/* Product Col */}
        <div>
          <h3 className="text-sm font-semibold text-foreground">Product</h3>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                About
              </Link>
            </li>
            <li>
              <Link to="/how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                How It Works
              </Link>
            </li>
            <li>
              <Link to="/track" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Track Application
              </Link>
            </li>
          </ul>
        </div>

        {/* Support Col */}
        <div>
          <h3 className="text-sm font-semibold text-foreground">Support</h3>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Help & FAQ
              </Link>
            </li>
            <li>
              <Link to="/about" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Architecture Notes
              </Link>
            </li>
            <li>
              <Link to="/faq" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Verification Guidelines
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal Col */}
        <div>
          <h3 className="text-sm font-semibold text-foreground">Legal & Privacy</h3>
          <ul className="mt-3 space-y-2">
            <li>
              <span className="text-sm text-muted-foreground">Privacy Policy (Simulated)</span>
            </li>
            <li>
              <span className="text-sm text-muted-foreground">Terms of Service</span>
            </li>
            <li>
              <span className="text-sm text-muted-foreground">Academic Portfolio Demo</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground sm:px-6">
        © 2026 Passport Sathi — Passport Automation System. Academic demonstration project.
      </div>
    </footer>
  );
};

export default Footer;
