import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { useLanguage } from '@/hooks/useLanguage';
import { useTheme } from '@/hooks/useTheme';
import { DISCORD_URL, GITHUB_URL } from '@/lib/constants';

import { ActionLink } from './header/ActionLink';
import { LanguageSelect } from './header/LanguageSelect';
import { LearnifyButton } from './header/LearnifyButton';
import { ThemeToggleButton } from './header/ThemeToggleButton';
import { DiscordIcon } from './icons/DiscordIcon';
import { GithubIcon } from './icons/GithubIcon';

export const Header = () => {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navLinks = [
    { href: '#platforms', label: t.nav.platforms },
    { href: '#projects', label: t.nav.projects },
    { href: '#community', label: t.nav.community },
    { href: '#contribute', label: t.nav.contribute },
  ];

  const isDarkTheme = theme === 'dark';
  const themeLabel = isDarkTheme ? t.theme.dark : t.theme.light;

  return (
    <>
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-background focus:px-4 focus:py-3 focus:text-foreground focus:shadow-lg focus-visible:ring-2 focus-visible:ring-ring"
        href="#main-content"
      >
        {t.skipToContent}
      </a>
      <header
        className={`fixed top-0 left-0 right-[var(--removed-body-scroll-bar-size,0px)] z-50 transition-[padding,background-color,border-color,backdrop-filter] duration-300 ${
          isScrolled ? 'glass py-3' : 'bg-transparent py-5'
        }`}
      >
        <div className="container flex items-center justify-between">
          {/* Logo */}
          <button
            className="flex items-center gap-2 group"
            onClick={() => {
              scrollTo({ behavior: 'auto', top: 0 });
            }}
            type="button"
          >
            <img
              alt="FINKI Hub Logo"
              className="w-12 h-12 object-contain"
              src="/logo.png"
            />
            <span className="font-semibold text-lg group-hover:text-primary transition-colors">
              {t.brand}
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-4 xl:gap-8">
            {navLinks.map((link) => (
              <a
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                href={link.href}
                key={link.href}
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right side actions */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3">
            <LearnifyButton />
            <ActionLink
              className="gap-2"
              href={GITHUB_URL}
              icon={<GithubIcon className="w-4 h-4" />}
              label={<span className="hidden xl:inline">GitHub</span>}
            />
            <LanguageSelect
              label={t.nav.languageGroup}
              language={language}
              setLanguage={setLanguage}
            />
            <ThemeToggleButton
              isDarkTheme={isDarkTheme}
              themeLabel={themeLabel}
              toggleLabel={t.theme.toggle}
              toggleTheme={toggleTheme}
            />
            <ActionLink
              className="gap-2"
              href={DISCORD_URL}
              icon={<DiscordIcon className="w-4 h-4" />}
              label={<span className="hidden xl:inline">{t.discord}</span>}
              variant="default"
            />
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <LearnifyButton
              className="min-h-11 max-[359px]:hidden"
              pill
            />

            {/* Mobile menu button */}
            <button
              aria-controls="mobile-navigation"
              aria-expanded={isMobileMenuOpen}
              aria-label={isMobileMenuOpen ? t.nav.closeMenu : t.nav.openMenu}
              className="h-11 w-11 hover:bg-secondary rounded-lg transition-colors"
              onClick={() => {
                setIsMobileMenuOpen(!isMobileMenuOpen);
              }}
              type="button"
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className="lg:hidden glass border-t border-border mt-3 max-h-[calc(100dvh_-_7rem)] overflow-y-auto overscroll-contain"
          hidden={!isMobileMenuOpen}
          id="mobile-navigation"
        >
          <nav className="container py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <a
                className="flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                href={link.href}
                key={link.href}
                onClick={() => {
                  setIsMobileMenuOpen(false);
                }}
              >
                {link.label}
              </a>
            ))}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-border">
              <ActionLink
                className="min-h-11 gap-2"
                href={DISCORD_URL}
                icon={<DiscordIcon className="w-4 h-4" />}
                label={t.discord}
                variant="default"
              />
              <LearnifyButton className="min-h-11" />
              <ActionLink
                className="min-h-11 gap-2"
                href={GITHUB_URL}
                icon={<GithubIcon className="w-4 h-4" />}
                label="GitHub"
              />
            </div>
            <LanguageSelect
              label={t.nav.languageGroup}
              language={language}
              mobile
              setLanguage={setLanguage}
            />
            <ThemeToggleButton
              isDarkTheme={isDarkTheme}
              mobile
              themeLabel={themeLabel}
              toggleLabel={t.theme.toggle}
              toggleTheme={toggleTheme}
            />
          </nav>
        </div>
      </header>
    </>
  );
};
