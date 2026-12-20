import { siDiscord, siGithub } from 'simple-icons';

import { useLanguage } from '@/hooks/useLanguage';
import { DISCORD_URL, GITHUB_URL, LEARNIFY_URL } from '@/lib/constants';
import { platformIcons } from '@/lib/platform-icons';

const socials = [
  { href: GITHUB_URL, icon: siGithub },
  { href: DISCORD_URL, icon: siDiscord },
];

export const Footer = () => {
  const { language, t } = useLanguage();
  const collator = new Intl.Collator(language);
  const links = t.platforms.items
    .flatMap(({ name, url }, index) => {
      const icon = platformIcons[index];
      return icon && url !== LEARNIFY_URL
        ? { href: url, icon, label: name }
        : [];
    })
    .sort((a, b) => collator.compare(a.label, b.label));

  return (
    <footer
      className="mt-8 border-t bg-card [--primary:142_72%_29%] [--ring:var(--primary)] dark:[--primary:142_70%_45%] print:hidden"
      id="hub-footer"
    >
      <div className="mx-auto w-full max-w-[1280px] px-3 sm:px-6 grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 py-5 text-sm text-muted-foreground lg:grid-cols-[auto_1fr_auto]">
        <a
          className="-ms-1 inline-flex w-fit items-center gap-1.5 rounded-sm py-1 text-base font-bold tracking-tight text-foreground hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          href="https://finki-hub.com"
        >
          <img
            alt=""
            className="size-8 object-contain"
            height={32}
            src="/logo.png"
            width={32}
          />
          {t.brand}
        </a>
        <div className="col-span-full row-start-2 grid gap-1 text-pretty lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:border-s lg:ps-5">
          <p>{t.footer.disclaimer}</p>
        </div>
        <div className="col-start-2 row-start-1 flex items-center gap-2 lg:col-start-3">
          {socials.map(({ href, icon }) => (
            <a
              aria-label={icon.title}
              className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              href={href}
              key={href}
              rel="noopener noreferrer"
              target="_blank"
            >
              <svg
                aria-hidden="true"
                className="size-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d={icon.path} />
              </svg>
            </a>
          ))}
        </div>
        <nav
          aria-label={t.footer.otherPlatforms}
          className="col-span-full grid gap-y-1 lg:grid-cols-subgrid lg:items-center"
        >
          <span className="font-medium">{t.footer.otherPlatforms}</span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-foreground min-[23rem]:grid-cols-3 md:flex md:flex-wrap md:gap-x-6 lg:col-span-2 lg:ps-5">
            {links.map(({ href, icon: Icon, label }) => (
              <a
                className="inline-flex min-h-9 items-center gap-1.5 rounded-sm py-1.5 font-medium underline-offset-4 hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                href={href}
                key={href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Icon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
                {label}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </footer>
  );
};
