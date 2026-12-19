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
    liveUrl: 'https://app.miragediary.space',
    botUrl: 'https://t.me/mydiaryschool_bot',
    botLabel: '@mydiaryschool_bot',
    previewImage: '/previews/miragediary-preview.png',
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
    id: 'mor4land-dl',
    year: '2026',
    title: 'mor4land /dl',
    role: {
      en: 'Media Downloader · Web & Telegram Bot',
      ru: 'Загрузчик медиа · Веб и Telegram-бот',
    },
    summary: {
      en: 'Fast downloader for YouTube, SoundCloud, TikTok, Instagram and 1000+ sites with live SSE progress and a companion Telegram bot.',
      ru: 'Быстрый загрузчик для YouTube, SoundCloud, TikTok, Instagram и ещё 1000+ сайтов с живым SSE-прогрессом и Telegram-ботом.',
    },
    details: {
      en: 'Built on a shared async yt-dlp + ffmpeg core powering both the React + TypeScript web interface on dl.mor4land.xyz (up to 500 MB) and the @downloadAnyth1ng_bot Telegram client.',
      ru: 'Построен на общем асинхронном ядре yt-dlp + ffmpeg: один движок обслуживает веб-интерфейс на React + TypeScript (dl.mor4land.xyz, до 500 МБ) и Telegram-бота @downloadAnyth1ng_bot.',
    },
    stack: ['Python', 'FastAPI', 'aiogram', 'React', 'TypeScript', 'yt-dlp', 'ffmpeg'],
    nodes: [
      {
        label: 'dl.mor4land.xyz',
        detail: { en: 'React + TypeScript UI with live SSE progress bar', ru: 'React + TypeScript UI с живым SSE-прогрессом' },
      },
      {
        label: '@downloadAnyth1ng_bot',
        detail: { en: 'Telegram bot frontend on the same core', ru: 'Telegram-бот поверх того же ядра' },
      },
      {
        label: 'yt-dlp + ffmpeg',
        detail: { en: 'Fast oEmbed lookup, stream-copy audio & cover art', ru: 'Быстрый oEmbed-поиск, stream-copy аудио и обложки' },
      },
    ],
    liveUrl: 'https://dl.mor4land.xyz',
    botUrl: 'https://t.me/downloadAnyth1ng_bot',
    botLabel: '@downloadAnyth1ng_bot',
    previewImage: '/previews/dl-preview.png',
  },
];
