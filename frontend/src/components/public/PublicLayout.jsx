import { useState, useEffect } from "react";
import { Outlet, NavLink, Link, useLocation } from "react-router-dom";
import { usePublicProfile, usePublicSettings } from "../../hooks/useApi";
import {
  Menu,
  X,
  Github,
  Linkedin,
  Twitter,
  Globe,
  Youtube,
  Instagram,
  Download,
  Mail,
  Code2,
  ExternalLink,
  Heart,
  ArrowUp,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Nav items
// ---------------------------------------------------------------------------
const NAV_ITEMS = [
  { label: "Home",       to: "/" },
  { label: "Projects",   to: "/projects" },
  { label: "About",      to: "/about" },
  { label: "Skills",     to: "/skills" },
  { label: "Resume",     to: "/resume" },
  { label: "Contact",    to: "/contact" },
];

// ---------------------------------------------------------------------------
// Social icon mapping
// ---------------------------------------------------------------------------
function SocialIcon({ href, icon: Icon, label }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-200"
    >
      <Icon size={16} />
    </a>
  );
}

// ---------------------------------------------------------------------------
// Scroll-to-top button
// ---------------------------------------------------------------------------
function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 right-6 z-40 w-10 h-10 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5"
      aria-label="Scroll to top"
    >
      <ArrowUp size={18} />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Navbar
// ---------------------------------------------------------------------------
function Navbar({ profile, settings }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const location = useLocation();

  const siteName  = settings?.site_name  || profile?.full_name || "Portfolio";
  const cvUrl     = profile?.cv_url      || null;

  // Detect scroll for navbar shadow
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <header
      className={[
        "fixed top-0 inset-x-0 z-30 transition-all duration-300",
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100"
          : "bg-transparent",
      ].join(" ")}
    >
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow duration-200">
              <Code2 size={16} className="text-white" />
            </div>
            <span className="text-base font-bold text-gray-900 truncate max-w-[180px]">
              {siteName}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  [
                    "px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100",
                  ].join(" ")
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            {cvUrl && (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                <Download size={14} />
                Download CV
              </a>
            )}
            <Link to="/contact" className="btn btn-primary btn-sm">
              <Mail size={14} />
              Hire Me
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-all"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-xl">
          <div className="container-custom py-4 space-y-1">
            {NAV_ITEMS.map(({ label, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  [
                    "flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
                  ].join(" ")
                }
              >
                {label}
              </NavLink>
            ))}

            {/* Mobile CTA buttons */}
            <div className="flex gap-3 pt-3 border-t border-gray-100 mt-3">
              {cvUrl && (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline flex-1"
                >
                  <Download size={14} />
                  Download CV
                </a>
              )}
              <Link to="/contact" className="btn btn-primary flex-1">
                <Mail size={14} />
                Hire Me
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

// ---------------------------------------------------------------------------
// Footer
// ---------------------------------------------------------------------------
function Footer({ profile, settings }) {
  const siteName      = settings?.site_name      || profile?.full_name || "Portfolio";
  const siteTagline   = settings?.site_tagline   || profile?.short_description || "";
  const copyrightText = settings?.copyright_text || `© ${new Date().getFullYear()} ${profile?.full_name || siteName}. All rights reserved.`;

  return (
    <footer className="bg-gray-900 text-white">
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 w-fit">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-lg flex items-center justify-center">
                <Code2 size={16} className="text-white" />
              </div>
              <span className="text-base font-bold text-white">{siteName}</span>
            </Link>

            {siteTagline && (
              <p className="text-gray-400 text-sm leading-relaxed mb-5 max-w-xs">
                {siteTagline}
              </p>
            )}

            {/* Social links */}
            <div className="flex items-center gap-1 -ml-1">
              <SocialIcon href={profile?.github_url}    icon={Github}    label="GitHub" />
              <SocialIcon href={profile?.linkedin_url}  icon={Linkedin}  label="LinkedIn" />
              <SocialIcon href={profile?.twitter_url}   icon={Twitter}   label="Twitter" />
              <SocialIcon href={profile?.website_url}   icon={Globe}     label="Website" />
              <SocialIcon href={profile?.youtube_url}   icon={Youtube}   label="YouTube" />
              <SocialIcon href={profile?.instagram_url} icon={Instagram} label="Instagram" />
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
              Navigation
            </p>
            <ul className="space-y-2.5">
              {NAV_ITEMS.map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-sm text-gray-400 hover:text-white transition-colors duration-150 flex items-center gap-1.5 group w-fit"
                  >
                    <span className="w-0 group-hover:w-3 overflow-hidden transition-all duration-200 text-indigo-500">
                      →
                    </span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">
              Get In Touch
            </p>
            <div className="space-y-3">
              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-white transition-colors duration-150 group w-fit"
                >
                  <div className="w-7 h-7 rounded-lg bg-gray-800 group-hover:bg-indigo-900 flex items-center justify-center transition-colors">
                    <Mail size={13} className="text-gray-400 group-hover:text-indigo-400" />
                  </div>
                  {profile.email}
                </a>
              )}

              {profile?.location && (
                <p className="flex items-center gap-2.5 text-sm text-gray-400">
                  <div className="w-7 h-7 rounded-lg bg-gray-800 flex items-center justify-center">
                    <Globe size={13} className="text-gray-500" />
                  </div>
                  {profile.location}
                </p>
              )}

              {profile?.cv_url && (
                <a
                  href={profile.cv_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-sm text-gray-400 hover:text-indigo-400 transition-colors duration-150 group w-fit"
                >
                  <div className="w-7 h-7 rounded-lg bg-gray-800 group-hover:bg-indigo-900 flex items-center justify-center transition-colors">
                    <Download size={13} className="text-gray-400 group-hover:text-indigo-400" />
                  </div>
                  Download CV / Resume
                </a>
              )}

              <Link
                to="/contact"
                className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition-all duration-200 shadow hover:shadow-md"
              >
                <ExternalLink size={13} />
                Send a Message
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-500 text-center sm:text-left">
            {copyrightText}
          </p>
          <p className="text-xs text-gray-600 flex items-center gap-1.5">
            Built with{" "}
            <Heart size={11} className="text-red-500 fill-red-500" />
            {" "}using{" "}
            <span className="text-gray-500 font-medium">React</span>
            {" "}+{" "}
            <span className="text-gray-500 font-medium">Laravel</span>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// PublicLayout
// ---------------------------------------------------------------------------
export default function PublicLayout() {
  const { data: profileData } = usePublicProfile();
  const { data: settingsData } = usePublicSettings();

  const profile  = profileData?.data  ?? null;
  const settings = settingsData?.data ?? null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navbar */}
      <Navbar profile={profile} settings={settings} />

      {/* Page content with top padding to account for fixed navbar */}
      <main className="flex-1 pt-16">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer profile={profile} settings={settings} />

      {/* Scroll to top button */}
      <ScrollToTop />
    </div>
  );
}
