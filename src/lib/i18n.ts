import { sq } from './locales/sq.ts';
import { tr } from './locales/tr.ts';

export type Language = keyof typeof dictionaries;

const dictionaries = {
  en: {
    // Common
    backToTop: 'Back to top',
    // Brand
    brand: 'FINKI Hub',
    // Community
    community: {
      activeMembers: 'Active members',
      channelsEmpty: 'No public channels are visible right now.',
      description:
        'Get quick updates, find the right subject channel, and stay connected with the student community in one place.',
      discordTitle: 'Discord',
      features: [
        'Information commands (/help, /faq, /link, /prompt)',
        'Announcements from bulletin board, SIC, ads, and more',
        'Channels for all subjects and relevant topics',
        'Easy contact with Student Parliament',
      ],
      joinButton: 'Join Us',
      liveDescription:
        'See who is around and which public channels are visible right now.',
      liveTitle: 'Live server widget',
      membersShownLabel: 'Members shown',
      noMembers: 'No visible members right now.',
      onlineLabel: 'Online now',
      openButton: 'Open in Discord',
      publicChannelsLabel: 'Public channels',
      subtitle: 'The main student server for everything around FCSE',
      title: 'Discord Community',
      totalMembersLabel: 'Members',
      voiceChannels: 'Voice channels',
      widgetError:
        'Live Discord data is temporarily unavailable. The invite link still works.',
      widgetLoading: 'Loading Discord activity...',
    },
    // Contributions
    contribute: {
      description:
        'Have an idea, found a problem, or want to add new functionality? Contribute to our projects on GitHub!',
      githubButton: 'View on GitHub',
      subtitle: 'Help us improve the platform',
      title: 'Contributions Welcome',
    },
    discord: 'Discord',
    // Footer
    footer: {
      disclaimer:
        'FINKI Hub is an independent student organization unaffiliated with FCSE or UKIM.',
      otherPlatforms: 'Other platforms',
    },
    // Hero
    hero: {
      badge1: 'Student Initiative',
      badge2: 'Open Source',
      cta: 'Explore Platforms',
      ctaSecondary: 'Join Discord',
      subtitle:
        'A student initiative building tools and resources for students of FCSE. By students, for students.',
      title: 'FINKI Hub',
      titleAccent: 'independent student organization',
    },
    metadata: {
      description:
        'An independent student organization building tools and resources for students of FCSE.',
      title: 'FINKI Hub',
    },
    // Header
    nav: {
      closeMenu: 'Close menu',
      community: 'Community',
      contribute: 'Contribute',
      languageGroup: 'Language',
      openMenu: 'Open menu',
      platforms: 'Platforms',
      projects: 'Projects',
    },
    // Quick Overview
    overview: {
      cards: [
        {
          description:
            'An independent initiative led by students for students. Not officially affiliated with FCSE.',
          title: 'Student Organization',
        },
        {
          description:
            'We create useful tools and resources to make studying and staying informed easier.',
          title: 'Tools & Resources',
        },
        {
          description:
            'Active community with bots, subject channels, and direct communication.',
          title: 'Discord Community',
        },
        {
          description:
            'Stay up to date with the latest news, announcements, and events from FCSE.',
          title: 'Latest Information',
        },
      ],
      title: 'At a Glance',
    },
    // Platforms
    platforms: {
      discordButton: 'Discord',
      items: [
        {
          description:
            'Browse detailed information about FCSE courses — syllabi, materials, and more.',
          name: 'Courses',
          url: 'https://courses.finki-hub.com',
        },
        {
          description:
            "Explore completed bachelor's or master's theses, search by topic, mentor, or year.",
          name: 'Theses',
          url: 'https://theses.finki-hub.com',
        },
        {
          description:
            'Watch recorded lectures and study sessions for FCSE courses.',
          name: 'Recordings',
          url: 'https://recordings.finki-hub.com',
        },
        {
          description:
            'Browse current and historical FCSE class timetables in one place.',
          name: 'Schedules',
          url: 'https://timetables.finki-hub.com',
        },
        {
          description:
            'Check whether exam season or midterm week is underway at FCSE and when it starts or ends.',
          name: 'Exams',
          url: 'https://dalieispitna.finki-hub.com',
        },
        {
          description:
            'Fill in and print a payment slip for FCSE and UKIM fees, or copy the details for e-banking.',
          name: 'Payments',
          url: 'https://payments.finki-hub.com',
        },
        {
          description:
            'Private tutoring and guided study support for FCSE students.',
          name: 'Learnify',
          url: 'https://learnify.mk',
        },
        {
          description:
            'Open a disposable Ubuntu environment in your browser, with a terminal and file browser.',
          name: 'Shell',
          url: 'https://shell.finki-hub.com',
        },
        {
          description: 'A student chat app powered by the FINKI Hub chatbot.',
          name: 'Chat',
          url: 'https://chat.finki-hub.com',
        },
      ],
      subtitle: 'Web platforms built for students of FCSE',
      title: 'Platforms',
      visitButton: 'Visit',
    },
    // Projects
    projects: {
      detailsButton: 'Tech Stack',
      items: [
        {
          description:
            'The core system - scrapes public FCSE pages and structures data.',
          details:
            'Automated collection of announcements, schedules, news, and other public information from FCSE websites.',
          name: 'services-scraper',
          tags: ['Node.js', 'TypeScript'],
        },
        {
          description:
            'Discord bot with commands for quick access to information and notifications.',
          details:
            'Use /help, /faq, /link, /prompt commands. Receive notifications for bulletin board, SIC, and internships.',
          name: 'discord-bot',
          tags: ['Node.js', 'TypeScript', 'discord.js'],
        },
        {
          description:
            'RAG-based chatbot for intelligent answers to questions.',
          details:
            'Uses retrieval-augmented generation to answer questions based on collected data.',
          name: 'chat-bot',
          tags: ['Python', 'FastAPI', 'LangChain'],
        },
      ],
      moreProjects: 'View all projects on GitHub',
      repoButton: 'Repo',
      subtitle: 'Main tools built by the community',
      title: 'Projects',
    },
    skipToContent: 'Skip to main content',
    theme: {
      dark: 'Dark',
      light: 'Light',
      toggle: 'Toggle theme',
    },
  },
  mk: {
    // Common
    backToTop: 'Врати се горе',
    // Brand
    brand: 'ФИНКИ Хаб',
    // Community
    community: {
      activeMembers: 'Активни членови',
      channelsEmpty: 'Моментално нема видливи јавни канали.',
      description:
        'Следи важни известувања, најди го точниот канал за предмет и остани поврзан со студентската заедница на едно место.',
      discordTitle: 'Дискорд',
      features: [
        'Информациони команди (/help, /faq, /link, /prompt)',
        'Соопштенија од огласна табла, СИЦ, огласи и друго',
        'Канали за сите предмети и релевантни теми',
        'Лесен контакт со ФСС',
      ],
      joinButton: 'Приклучи се',
      liveDescription:
        'Види кој е активен и кои јавни канали се видливи во моментот.',
      liveTitle: 'Преглед на серверот во живо',
      membersShownLabel: 'Прикажани членови',
      noMembers: 'Моментално нема видливи членови.',
      onlineLabel: 'Онлајн',
      openButton: 'Отвори во Дискорд',
      publicChannelsLabel: 'Јавни канали',
      subtitle: 'Главниот студентски сервер за сè поврзано со ФИНКИ',
      title: 'Дискорд заедница',
      totalMembersLabel: 'Членови',
      voiceChannels: 'Гласовни канали',
      widgetError:
        'Податоците во живо од Дискорд моментално не се достапни. Линкот за покана сe уште работи.',
      widgetLoading: 'Се вчитува Discord активноста...',
    },
    // Contributions
    contribute: {
      description:
        'Имаш идеја, најде проблем или сакаш да додадеш нова функционалност? Придонеси на нашите проекти на GitHub!',
      githubButton: 'Погледни на GitHub',
      subtitle: 'Помогни ни да ја подобриме платформата',
      title: 'Придонеси се добредојдени',
    },
    discord: 'Дискорд',
    // Footer
    footer: {
      disclaimer:
        'ФИНКИ Хаб е независна студентска организација која не е поврзана со ФИНКИ или УКИМ.',
      otherPlatforms: 'Други платформи',
    },
    // Hero
    hero: {
      badge1: 'Студентска иницијатива',
      badge2: 'Open Source',
      cta: 'Истражи платформи',
      ctaSecondary: 'Приклучи се на Дискорд',
      subtitle:
        'Студентска иницијатива која гради алатки и ресурси за студентите на ФИНКИ. Од студенти, за студенти.',
      title: 'ФИНКИ Хаб',
      titleAccent: 'независна студентска организација',
    },
    metadata: {
      description:
        'Независна студентска организација која гради алатки и ресурси за студентите на ФИНКИ.',
      title: 'ФИНКИ Хаб',
    },
    // Header
    nav: {
      closeMenu: 'Затвори мени',
      community: 'Заедница',
      contribute: 'Придонеси',
      languageGroup: 'Јазик',
      openMenu: 'Отвори мени',
      platforms: 'Платформи',
      projects: 'Проекти',
    },
    // Quick Overview
    overview: {
      cards: [
        {
          description:
            'Независна иницијатива водена од студенти за студенти. Не сме официјално поврзани со ФИНКИ.',
          title: 'Студентска организација',
        },
        {
          description:
            'Создаваме корисни алатки и ресурси за полесно студирање и информирање.',
          title: 'Алатки и ресурси',
        },
        {
          description:
            'Активна заедница со ботови, канали по предмети и директна комуникација.',
          title: 'Дискорд заедница',
        },
        {
          description:
            'Биди во тек со најновите вести, огласи и настани од ФИНКИ.',
          title: 'Најнови информации',
        },
      ],
      title: 'На кратко',
    },
    // Platforms
    platforms: {
      discordButton: 'Дискорд',
      items: [
        {
          description:
            'Прегледај детални информации за предметите на ФИНКИ — наставни програми, материјали и повеќе.',
          name: 'Предмети',
          url: 'https://courses.finki-hub.com',
        },
        {
          description:
            'Истражи завршни дипломски или магистерски трудови, пребарувај по тема, ментор или година.',
          name: 'Трудови',
          url: 'https://theses.finki-hub.com',
        },
        {
          description:
            'Гледај снимени предавања и сесии за учење за предметите на ФИНКИ.',
          name: 'Снимки',
          url: 'https://recordings.finki-hub.com',
        },
        {
          description:
            'Прегледај тековни и претходни распореди на часови на ФИНКИ.',
          name: 'Распореди',
          url: 'https://timetables.finki-hub.com',
        },
        {
          description:
            'Провери дали е во тек испитна сесија или колоквиумска недела на ФИНКИ и кога почнува или завршува.',
          name: 'Испити',
          url: 'https://dalieispitna.finki-hub.com',
        },
        {
          description:
            'Пополни и испечати уплатница за ФИНКИ и УКИМ или копирај ги податоците за е-банкарство.',
          name: 'Уплатници',
          url: 'https://payments.finki-hub.com',
        },
        {
          description:
            'Приватни часови и насочена поддршка за учење за студенти на ФИНКИ.',
          name: 'Learnify',
          url: 'https://learnify.mk',
        },
        {
          description:
            'Отвори привремена Ubuntu околина во прелистувачот со терминал и прелистувач на датотеки.',
          name: 'Школка',
          url: 'https://shell.finki-hub.com',
        },
        {
          description:
            'Апликација за разговор за студенти, поддржана од чат-ботот на ФИНКИ Хаб.',
          name: 'Чат',
          url: 'https://chat.finki-hub.com',
        },
      ],
      subtitle: 'Веб платформи создадени за студентите на ФИНКИ',
      title: 'Платформи',
      visitButton: 'Посети',
    },
    // Projects
    projects: {
      detailsButton: 'Технологии',
      items: [
        {
          description:
            'Јадрото на системот - скенира јавни ФИНКИ страници и структурира податоци.',
          details:
            'Автоматизирано собирање на огласи, распоред, вести и други јавни информации од веб страниците на ФИНКИ.',
          name: 'services-scraper',
          tags: ['Node.js', 'TypeScript'],
        },
        {
          description:
            'Дискорд бот со команди за брз пристап до информации и нотификации.',
          details:
            'Користи /help, /faq, /link, /prompt команди. Прима нотификации за огласна табла, SIC и пракси.',
          name: 'discord-bot',
          tags: ['Node.js', 'TypeScript', 'discord.js'],
        },
        {
          description:
            'RAG-базиран chatbot за интелигентни одговори на прашања.',
          details:
            'Користи retrieval-augmented generation за да одговара на прашања базирани на собраните податоци.',
          name: 'chat-bot',
          tags: ['Python', 'FastAPI', 'LangChain'],
        },
      ],
      moreProjects: 'Погледни ги сите проекти на GitHub',
      repoButton: 'Repo',
      subtitle: 'Главни алатки создадени од заедницата',
      title: 'Проекти',
    },
    skipToContent: 'Прескокни до главната содржина',
    theme: {
      dark: 'Темна',
      light: 'Светла',
      toggle: 'Промени тема',
    },
  },
  sq,
  tr,
} as const;

export type Translations = Localized<typeof dictionaries.en>;

type Localized<T> = T extends string
  ? string
  : { readonly [Key in keyof T]: Localized<T[Key]> };

export const translations: Record<Language, Translations> = dictionaries;

export const languageNames = {
  en: 'English',
  mk: 'Македонски',
  sq: 'Shqip',
  tr: 'Türkçe',
} as const satisfies Record<Language, string>;

export const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(translations, value);
