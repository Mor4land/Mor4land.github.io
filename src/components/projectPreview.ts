import type { Lang } from '../data/i18n';
import type { ProjectItem } from '../data/projects';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function buildBotPreview(handle: string, title: string, rows: [string, string][]): HTMLElement {
  const wrap = el('div', 'preview-mock preview-bot');
  const bar = el('div', 'preview-topbar');
  bar.append(el('span', 'preview-handle', handle), el('span', 'preview-badge', title));

  const body = el('div', 'preview-bot-body');
  rows.forEach(([left, right]) => {
    const row = el('div', 'preview-bot-row');
    row.append(el('span', undefined, left), el('span', 'preview-muted', right));
    body.appendChild(row);
  });

  wrap.append(bar, body);
  return wrap;
}

function buildWebPreview(domain: string, subtitle: string): HTMLElement {
  const wrap = el('div', 'preview-mock preview-web');
  const bar = el('div', 'preview-topbar');
  const dots = el('span', 'preview-dots');
  dots.append(el('i'), el('i'), el('i'));
  bar.append(dots, el('span', 'preview-handle', domain));

  const stage = el('div', 'preview-web-stage');
  const title = el('span', 'preview-web-title', subtitle);
  const bars = el('div', 'preview-web-bars');
  bars.append(el('span'), el('span'));

  stage.append(title, bars);
  wrap.append(bar, stage);
  return wrap;
}

export function buildProjectPreview(project: ProjectItem, lang: Lang): HTMLElement {
  if (project.previewImage) {
    const imgWrap = el('div', 'preview-mock preview-image-wrap');
    const img = el('img');
    img.src = project.previewImage;
    img.alt = project.title;
    img.loading = 'lazy';
    imgWrap.appendChild(img);
    return imgWrap;
  }

  switch (project.id) {
    case 'miragediary':
      return buildBotPreview(
        '@mydiaryschool_bot',
        lang === 'ru' ? 'Дневник' : 'Diary',
        lang === 'ru'
          ? [['Математика', '5 · ДЗ №14'], ['Физика', '5 · Лаб. работа'], ['Информатика', '5 · Зачёт']]
          : [['Mathematics', '5 · HW #14'], ['Physics', '5 · Lab #3'], ['CS', '5 · Passed']]
      );
    case 'schedule113':
      return buildBotPreview(
        '@schedule113bot',
        lang === 'ru' ? 'Расписание' : 'Schedule',
        lang === 'ru'
          ? [['08:30 — 10:05', 'Ауд. 304'], ['10:15 — 11:50', 'Ауд. 211'], ['12:10 — 13:45', 'Ауд. 113']]
          : [['08:30 — 10:05', 'Room 304'], ['10:15 — 11:50', 'Room 211'], ['12:10 — 13:45', 'Room 113']]
      );
    case 'mor4land-dl':
      return buildWebPreview(
        'dl.mor4land.xyz',
        lang === 'ru' ? 'Видео и музыка' : 'Media Downloader'
      );
    default:
      return buildWebPreview('mor4land.xyz', project.title);
  }
}
