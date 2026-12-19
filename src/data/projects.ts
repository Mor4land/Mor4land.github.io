import type { Lang } from './i18n';

export interface ArchNode {
  label: string;
  detail: Record<Lang, string>;
}

export interface ProjectItem {
  id: string;
  year: string;
  title: string;
  role: Record<Lang, string>;
  summary: Record<Lang, string>;
  details: Record<Lang, string>;
  stack: string[];
  nodes: ArchNode[];
  repoUrl?: string;
  liveUrl?: string;
  botUrl?: string;
  botLabel?: string;
  previewImage?: string;
}

export const projects: ProjectItem[] = [
  {
    id: 'miragediary',
    year: '2026',
    title: 'MirageDiary',
    role: {
      en: 'School Diary · Bot & Backend',
      ru: 'Школьный дневник · Бот и бэкенд',
    },
    summary: {
      en: 'Active school diary ecosystem with a Telegram bot (@mydiaryschool_bot) and dedicated backend service.',
      ru: 'Работающая система школьного дневника с Telegram-ботом (@mydiaryschool_bot) и отдельным бэкенд-сервисом.',
    },
    details: {
      en: 'MirageDiary brings grades, homework, and daily school updates straight into Telegram via @mydiaryschool_bot, backed by MirageDiary_Backend.',
      ru: 'MirageDiary объединяет оценки, домашние задания и расписание в удобном Telegram-боте @mydiaryschool_bot с опорой на серверную часть MirageDiary_Backend.',
    },
    stack: ['Telegram Bot', 'Backend API', 'MirageDiary_Backend', 'State Sync'],
    nodes: [
      {
        label: '@mydiaryschool_bot',
        detail: { en: 'Telegram bot interface for grades & homework', ru: 'Telegram-бот для оценок, расписания и ДЗ' },
      },
      {
        label: 'MirageDiary_Backend',
        detail: { en: 'Decoupled backend API & synchronization', ru: 'Выделенный бэкенд-сервис и синхронизация' },
      },
      {
        label: 'Data Store',
        detail: { en: 'User sessions, diary entries & notifications', ru: 'Сессии пользователей, записи и уведомления' },
      },
    ],
    botUrl: 'https://t.me/mydiaryschool_bot',
    botLabel: '@mydiaryschool_bot',
  },
  {
    id: 'schedule113',
    year: '2026',
    title: 'Schedule113',
    role: {
      en: 'Telegram Bot · Schedule System',
      ru: 'Telegram-бот · Расписание',
    },
    summary: {
      en: 'Live Telegram schedule bot (@schedule113bot) built for fast daily lookup and instant updates.',
      ru: 'Работающий Telegram-бот с расписанием (@schedule113bot) для быстрого просмотра пар и обновлений.',
    },
    details: {
      en: 'Schedule113 (@schedule113bot) delivers up-to-date class schedules right in Telegram with fast group filtering and persistent user preferences.',
      ru: 'Schedule113 (@schedule113bot) отдаёт актуальное расписание прямо в Telegram — с быстрым выбором группы, дня и сохранением настроек.',
    },
    stack: ['Telegram Bot', 'Schedule Parser', 'Persistence'],
    nodes: [
      {
        label: '@schedule113bot',
        detail: { en: 'Interactive Telegram bot commands & inline menus', ru: 'Команды и inline-меню в Telegram-боте' },
      },
      {
        label: 'Schedule Engine',
        detail: { en: 'Group, day & week parity resolution', ru: 'Фильтрация по группе, дню и чётности недели' },
      },
      {
        label: 'User State',
        detail: { en: 'Remembers selected group & quick access', ru: 'Сохранение выбранной группы для быстрого доступа' },
      },
    ],
    botUrl: 'https://t.me/schedule113bot',
    botLabel: '@schedule113bot',
  },
  {
    id: 'mcrs',
    year: '2026',
    title: 'mcrs',
    role: {
      en: 'Systems & Engine · Rust / Bevy ECS',
      ru: 'Системы и движок · Rust / Bevy ECS',
    },
    summary: {
      en: 'Minecraft Java Edition implementation in Rust on Bevy ECS with modular crates for protocol, worldgen, and rendering.',
      ru: 'Реализация Minecraft Java Edition на Rust и Bevy ECS с модульными крейтами для протокола, генерации мира и рендера.',
    },
    details: {
      en: 'A modular Rust workspace splitting networking protocol, world data structures, terrain generation, and rendering into clean Bevy ECS crates—powering both a client and a server.',
      ru: 'Модульный Rust-воркспейс, разделяющий сетевой протокол, структуры данных мира, генерацию ландшафта и рендеринг на независимые крейты поверх Bevy ECS для клиента и сервера.',
    },
    stack: ['Rust', 'Bevy ECS', 'Tokio', 'Glam'],
    nodes: [
      {
        label: 'tokio / protocol',
        detail: { en: 'Async packet codec & server/client transport', ru: 'Асинхронный кодек пакетов и транспорт' },
      },
      {
        label: 'bevy_ecs',
        detail: { en: 'Entity-Component-System tick & scheduling', ru: 'Тики, компоненты и планировщик систем' },
      },
      {
        label: 'world_data / gen',
        detail: { en: 'Chunk storage, biomes & noise terrain', ru: 'Хранение чанков, биомы и генерация рельефа' },
      },
      {
        label: 'render / glam',
        detail: { en: 'Chunk meshing & math pipeline', ru: 'Мешинг чанков и математический пайплайн' },
      },
    ],
    repoUrl: 'https://github.com/Mor4land/mcrs',
  },
];
