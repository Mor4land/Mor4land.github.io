import type { Lang } from './i18n';

export interface ProjectItem {
  id: string;
  year: string;
  title: string;
  role: Record<Lang, string>;
  summary: Record<Lang, string>;
  details: Record<Lang, string>;
  highlights: Record<Lang, string[]>;
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
}

export const projects: ProjectItem[] = [
  {
    id: 'miragediary',
    year: '2026',
    title: 'MirageDiary',
    role: {
      en: 'Fullstack Web · Product Architecture',
      ru: 'Fullstack Web · Архитектура продукта',
    },
    summary: {
      en: 'Active digital diary and personal workspace platform paired with a dedicated backend service.',
      ru: 'Действующая платформа электронного дневника и личного пространства с выделенным бэкенд-сервисом.',
    },
    details: {
      en: 'MirageDiary is an operational web product focused on clean daily workflows, structured entries, and reliable synchronization between the client interface and MirageDiary_Backend.',
      ru: 'MirageDiary — работающий веб-продукт с фокусом на чистый ежедневный интерфейс, структурированные записи и надёжную синхронизацию клиента с MirageDiary_Backend.',
    },
    highlights: {
      en: [
        'Decoupled client and backend repository architecture (MirageDiary + MirageDiary_Backend).',
        'Designed for fast daily interaction with low visual friction.',
        'Production-tested data flow and responsive layout across viewports.',
      ],
      ru: [
        'Разделённая архитектура клиента и сервера (MirageDiary + MirageDiary_Backend).',
        'Интерфейс оптимизирован под быструю ежедневную работу без визуального шума.',
        'Отлаженный в продакшене поток данных и адаптивная вёрстка.',
      ],
    },
    stack: ['TypeScript', 'Web UI', 'Backend API', 'State Sync'],
    repoUrl: 'https://github.com/Mor4land/MirageDiary',
  },
  {
    id: 'schedule113',
    year: '2026',
    title: 'Schedule113',
    role: {
      en: 'Interactive Web App · Scheduling System',
      ru: 'Интерактивное веб-приложение · Система расписания',
    },
    summary: {
      en: 'Live timetable and schedule companion built for instant clarity, fast filtering, and daily reliability.',
      ru: 'Работающий сервис расписания, созданный ради мгновенной читаемости, быстрой фильтрации и ежедневной надёжности.',
    },
    details: {
      en: 'Schedule113 streamlines recurring schedule lookup into a focused, high-contrast interface—eliminating clutter so users can check upcoming sessions in seconds.',
      ru: 'Schedule113 превращает поиск и просмотр расписания в быстрый, контрастный интерфейс без лишних шагов — нужные пары и слоты считываются за секунды.',
    },
    highlights: {
      en: [
        'Active, continuously running schedule service from the Antigravity workspace.',
        'Scannable hierarchy tuned for mobile and desktop check-ins.',
        'Fast client-side filtering and clean state persistence.',
      ],
      ru: [
        'Действующий проект из рабочего контекста Antigravity.',
        'Иерархия и типографика, заточенные под быструю проверку с телефона и десктопа.',
        'Мгновенная фильтрация на клиенте и сохранение выбранного контекста.',
      ],
    },
    stack: ['TypeScript', 'Frontend UI', 'Responsive Layout'],
  },
  {
    id: 'mcrs',
    year: '2026',
    title: 'mcrs',
    role: {
      en: 'Systems & Graphics · Rust / Bevy ECS',
      ru: 'Системы и графика · Rust / Bevy ECS',
    },
    summary: {
      en: 'Minecraft Java Edition implementation in Rust on Bevy ECS with modular crates for protocol, worldgen, and rendering.',
      ru: 'Реализация Minecraft Java Edition на Rust и Bevy ECS с модульными крейтами для протокола, генерации мира и рендера.',
    },
    details: {
      en: 'An ambitious modular Rust workspace splitting networking protocol, world data structures, terrain generation, and rendering into clean Bevy ECS crates—powering both a client and a server.',
      ru: 'Модульный Rust-воркспейс, разделяющий сетевой протокол, структуры данных мира, генерацию ландшафта и рендеринг на независимые крейты поверх Bevy ECS для клиента и сервера.',
    },
    highlights: {
      en: [
        'Modular crate boundaries: protocol, world data, worldgen, rendering, client, and server.',
        'Data-oriented ECS architecture built on Bevy.',
        'Zero-cost abstractions and strict Rust type safety across packet handling.',
      ],
      ru: [
        'Чёткое разделение на крейты: протокол, данные мира, генератор, рендер, клиент и сервер.',
        'Data-oriented ECS-архитектура на базе Bevy.',
        'Строгая типизация Rust для безопасного разбора сетевых пакетов и чанков.',
      ],
    },
    stack: ['Rust', 'Bevy ECS', '3D Rendering', 'Network Protocol'],
    repoUrl: 'https://github.com/Mor4land/mcrs',
  },
  {
    id: 'miragevisuals-site',
    year: '2026',
    title: 'MirageVisuals-Site',
    role: {
      en: 'Creative Web · Motion & Visual Showcase',
      ru: 'Креативный веб · Моушн и визуальная витрина',
    },
    summary: {
      en: 'TypeScript web showcase crafted for MirageVisuals with atmospheric dark styling and live deployment.',
      ru: 'Веб-витрина для MirageVisuals на TypeScript с атмосферной тёмной эстетикой и живым деплоем.',
    },
    details: {
      en: 'Built as the public web flagship for the MirageVisuals ecosystem, pairing dark visual direction with responsive TypeScript components and deployed on Vercel.',
      ru: 'Публичная веб-витрина экосистемы MirageVisuals: тёмное визуальное направление, адаптивные TypeScript-компоненты и продакшн-деплой на Vercel.',
    },
    highlights: {
      en: [
        'Live production deployment on Vercel.',
        'Cohesive dark visual language tailored to the MirageVisuals brand.',
        'Clean TypeScript frontend architecture.',
      ],
      ru: [
        'Живой продакшн-деплой на Vercel.',
        'Цельная тёмная визуальная система в эстетике MirageVisuals.',
        'Аккуратная фронтенд-архитектура на TypeScript.',
      ],
    },
    stack: ['TypeScript', 'CSS', 'Vercel', 'Visual UI'],
    repoUrl: 'https://github.com/Mor4land/MirageVisuals-Site',
    liveUrl: 'https://project-v6ks2.vercel.app',
  },
  {
    id: 'miragestudio',
    year: '2026',
    title: 'miragestudio',
    role: {
      en: 'Creative Tooling · TypeScript',
      ru: 'Креативный тулинг · TypeScript',
    },
    summary: {
      en: 'Interactive TypeScript studio environment exploring modular web tooling and visual workflows.',
      ru: 'Интерактивная студийная среда на TypeScript для веб-инструментов и визуальных сценариев.',
    },
    details: {
      en: 'A TypeScript-based creative studio workspace focused on interactive controls, modular layout composition, and fast iteration.',
      ru: 'Веб-студия на TypeScript с фокусом на интерактивные контролы, модульную композицию и быструю итерацию.',
    },
    highlights: {
      en: [
        'Modular TypeScript codebase designed for visual experimentation.',
        'Responsive interactive workspace layout.',
      ],
      ru: [
        'Модульная кодовая база на TypeScript для визуальных экспериментов.',
        'Отзывчивый интерактивный интерфейс рабочего пространства.',
      ],
    },
    stack: ['TypeScript', 'Interactive UI', 'Web Tooling'],
    repoUrl: 'https://github.com/Mor4land/miragestudio',
  },
];
