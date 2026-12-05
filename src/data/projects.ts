import type { Lang } from './i18n';

export type EffectMode = 'lens' | 'field' | 'wave';

export interface ArchNode {
  label: string;
  layer: Record<Lang, string>;
  detail: Record<Lang, string>;
  x: number;
  y: number;
}

export interface ProjectItem {
  id: string;
  year: string;
  title: string;
  role: Record<Lang, string>;
  summary: Record<Lang, string>;
  details: Record<Lang, string>;
  highlights: Record<Lang, string[]>;
  stack: string[];
  defaultEffect: EffectMode;
  nodes: ArchNode[];
  edges: [number, number][];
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
    defaultEffect: 'lens',
    nodes: [
      {
        label: 'Diary UI',
        layer: { en: 'Presentation', ru: 'Интерфейс' },
        detail: { en: 'Entry editor, timeline view, responsive layout', ru: 'Редактор записей, лента, адаптивная сетка' },
        x: 0.18,
        y: 0.5,
      },
      {
        label: 'State & Sync',
        layer: { en: 'Client Core', ru: 'Клиентское ядро' },
        detail: { en: 'Optimistic updates & session state', ru: 'Оптимистичные обновления и состояние сессии' },
        x: 0.44,
        y: 0.28,
      },
      {
        label: 'MirageDiary_Backend',
        layer: { en: 'API Service', ru: 'Бэкенд-сервис' },
        detail: { en: 'Decoupled REST endpoints & auth', ru: 'Отдельный бэкенд-сервис и авторизация' },
        x: 0.72,
        y: 0.5,
      },
      {
        label: 'Entry Store',
        layer: { en: 'Persistence', ru: 'Хранилище' },
        detail: { en: 'Structured daily records & metadata', ru: 'Структурированные записи и метаданные' },
        x: 0.44,
        y: 0.74,
      },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0]],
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
    defaultEffect: 'wave',
    nodes: [
      {
        label: 'Schedule Feed',
        layer: { en: 'Data Source', ru: 'Источник данных' },
        detail: { en: 'Normalized timetable slots & updates', ru: 'Нормализованные слоты расписания и обновления' },
        x: 0.18,
        y: 0.5,
      },
      {
        label: 'Filter Engine',
        layer: { en: 'Client Logic', ru: 'Логика фильтрации' },
        detail: { en: 'Instant group, day & parity resolution', ru: 'Мгновенный фильтр по группе, дню и неделе' },
        x: 0.5,
        y: 0.28,
      },
      {
        label: 'Timetable View',
        layer: { en: 'UI Layer', ru: 'Слой интерфейса' },
        detail: { en: 'High-contrast mobile & desktop cards', ru: 'Контрастные карточки под телефон и десктоп' },
        x: 0.82,
        y: 0.5,
      },
      {
        label: 'Local Cache',
        layer: { en: 'Persistence', ru: 'Локальный кэш' },
        detail: { en: 'Remembers selected group & preferences', ru: 'Сохранение выбранной группы и настроек' },
        x: 0.5,
        y: 0.74,
      },
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 1]],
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
        'Modular crate boundaries: crates/* workspace with bevy_ecs 0.20, tokio, and glam.',
        'Data-oriented ECS architecture separating worldgen, protocol, and rendering.',
        'Zero-cost abstractions and strict Rust type safety across packet handling.',
      ],
      ru: [
        'Модульный воркспейс crates/* на bevy_ecs 0.20, tokio и glam.',
        'Data-oriented ECS-архитектура, разделяющая генератор мира, протокол и рендер.',
        'Строгая типизация Rust для безопасного разбора сетевых пакетов и чанков.',
      ],
    },
    stack: ['Rust', 'Bevy ECS', 'Tokio', 'Glam'],
    defaultEffect: 'field',
    nodes: [
      {
        label: 'tokio / protocol',
        layer: { en: 'Networking', ru: 'Сетевой слой' },
        detail: { en: 'Async packet codec & server/client transport', ru: 'Асинхронный кодек пакетов и транспорт' },
        x: 0.18,
        y: 0.3,
      },
      {
        label: 'bevy_ecs',
        layer: { en: 'ECS Core', ru: 'Ядро ECS' },
        detail: { en: 'Entity-Component-System tick & scheduling', ru: 'Тики, компоненты и планировщик систем' },
        x: 0.5,
        y: 0.5,
      },
      {
        label: 'world_data / gen',
        layer: { en: 'World Engine', ru: 'Движок мира' },
        detail: { en: 'Chunk storage, biomes & noise terrain', ru: 'Хранение чанков, биомы и генерация рельефа' },
        x: 0.18,
        y: 0.72,
      },
      {
        label: 'render / glam',
        layer: { en: 'Renderer', ru: 'Рендеринг' },
        detail: { en: 'Chunk meshing & math pipeline', ru: 'Мешинг чанков и математический пайплайн' },
        x: 0.82,
        y: 0.5,
      },
    ],
    edges: [[0, 1], [2, 1], [1, 3], [0, 2]],
    repoUrl: 'https://github.com/Mor4land/mcrs',
  },
  {
    id: 'miragevisuals-site',
    year: '2026',
    title: 'MirageVisuals-Site',
    role: {
      en: 'Creative Web · Next.js 16 & Motion',
      ru: 'Креативный веб · Next.js 16 и Моушн',
    },
    summary: {
      en: 'Next.js 16 + Framer Motion + Lenis + Prisma web showcase crafted for MirageVisuals and deployed on Vercel.',
      ru: 'Веб-витрина для MirageVisuals на Next.js 16, Framer Motion, Lenis и Prisma с продакшн-деплоем на Vercel.',
    },
    details: {
      en: 'Built as the public web flagship for the MirageVisuals ecosystem, pairing smooth Lenis scrolling and Framer Motion transitions with NextAuth and Prisma persistence.',
      ru: 'Публичная веб-витрина экосистемы MirageVisuals: плавный скролл на Lenis, анимации Framer Motion, авторизация NextAuth и база данных на Prisma.',
    },
    highlights: {
      en: [
        'Next.js 16 + React 19 + Tailwind CSS v4 frontend.',
        'Smooth scroll & motion choreography via Lenis and Framer Motion.',
        'Prisma ORM + NextAuth backend integration deployed on Vercel.',
      ],
      ru: [
        'Фронтенд на Next.js 16, React 19 и Tailwind CSS v4.',
        'Плавный скролл и переходы на Lenis + Framer Motion.',
        'Бэкенд-интеграция с Prisma ORM и NextAuth на Vercel.',
      ],
    },
    stack: ['Next.js 16', 'Framer Motion', 'Lenis', 'Prisma'],
    defaultEffect: 'lens',
    nodes: [
      {
        label: 'Next.js 16 / UI',
        layer: { en: 'App Router', ru: 'App Router' },
        detail: { en: 'React 19 pages & Tailwind v4 styling', ru: 'Страницы на React 19 и стили Tailwind v4' },
        x: 0.18,
        y: 0.32,
      },
      {
        label: 'Lenis + Motion',
        layer: { en: 'Motion Layer', ru: 'Слой анимации' },
        detail: { en: 'Smooth scroll & Framer Motion choreography', ru: 'Плавный скролл и переходы Framer Motion' },
        x: 0.18,
        y: 0.7,
      },
      {
        label: 'NextAuth',
        layer: { en: 'Auth', ru: 'Авторизация' },
        detail: { en: 'Session & credential handling', ru: 'Сессии и проверка доступа' },
        x: 0.52,
        y: 0.5,
      },
      {
        label: 'Prisma / Vercel',
        layer: { en: 'Data & Edge', ru: 'Данные и хостинг' },
        detail: { en: 'Schema-driven DB & production deploy', ru: 'Схема БД и продакшн-деплой на Vercel' },
        x: 0.82,
        y: 0.5,
      },
    ],
    edges: [[0, 1], [0, 2], [2, 3], [1, 3]],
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
    defaultEffect: 'wave',
    nodes: [
      {
        label: 'Studio Canvas',
        layer: { en: 'Viewport', ru: 'Сцена' },
        detail: { en: 'Interactive visual preview surface', ru: 'Интерактивная область предпросмотра' },
        x: 0.22,
        y: 0.5,
      },
      {
        label: 'Inspector',
        layer: { en: 'Controls', ru: 'Инспектор' },
        detail: { en: 'Modular parameter & state controls', ru: 'Модульные контролы параметров и состояния' },
        x: 0.52,
        y: 0.3,
      },
      {
        label: 'Export Pipeline',
        layer: { en: 'Output', ru: 'Экспорт' },
        detail: { en: 'Structured visual output & presets', ru: 'Структурированный вывод и пресеты' },
        x: 0.8,
        y: 0.5,
      },
    ],
    edges: [[0, 1], [1, 2], [0, 2]],
    repoUrl: 'https://github.com/Mor4land/miragestudio',
  },
];
