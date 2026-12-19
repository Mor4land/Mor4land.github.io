import { buildProjectPreview } from './components/projectPreview';
import { copy, type Lang } from './data/i18n';
import { projects, type ProjectItem } from './data/projects';
import {
  animateLanguageSwap,
  initChoreography,
  initSmoothScroll,
} from './motion/choreography';
import { initHeroShader } from './webgl/heroShader';

let currentLang: Lang = (localStorage.getItem('mor4land-lang') as Lang) || 'en';
if (currentLang !== 'en' && currentLang !== 'ru') {
  currentLang = 'en';
}

let expandedId: string | null = null;

function applyLanguage(lang: Lang): void {
  currentLang = lang;
  localStorage.setItem('mor4land-lang', lang);
  document.documentElement.lang = lang;

  const dict = copy[lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && dict[key]) el.textContent = dict[key];
  });

  document.getElementById('lang-toggle')?.setAttribute('data-active', lang);
  document.querySelectorAll<HTMLElement>('.lang-option').forEach((opt) => {
    opt.classList.toggle('is-active', opt.dataset.lang === lang);
  });

  renderWorks();
}

function buildDossier(project: ProjectItem): HTMLElement {
  const dossier = document.createElement('div');
  dossier.className = 'work-dossier';

  const inner = document.createElement('div');
  inner.className = 'work-dossier-inner';

  const grid = document.createElement('div');
  grid.className = 'dossier-grid';

  const left = document.createElement('div');
  left.className = 'dossier-left';
  const narrative = document.createElement('p');
  narrative.className = 'dossier-narrative';
  narrative.textContent = project.details[currentLang];

  const links = document.createElement('div');
  links.className = 'dossier-links';

  const preferLive = project.primaryLink === 'live' && Boolean(project.liveUrl);

  const appendBot = (isPrimary: boolean) => {
    if (!project.botUrl) return;
    const botLink = document.createElement('a');
    botLink.href = project.botUrl;
    botLink.target = '_blank';
    botLink.rel = 'noopener noreferrer';
    botLink.className = isPrimary ? 'btn-primary' : 'btn-ghost';
    botLink.textContent = project.botLabel ?? copy[currentLang]['drawer.bot'];
    links.appendChild(botLink);
  };

  const appendLive = (isPrimary: boolean) => {
    if (!project.liveUrl) return;
    const liveLink = document.createElement('a');
    liveLink.href = project.liveUrl;
    liveLink.target = '_blank';
    liveLink.rel = 'noopener noreferrer';
    liveLink.className = isPrimary ? 'btn-primary' : 'btn-ghost';
    liveLink.textContent = copy[currentLang]['drawer.live'];
    links.appendChild(liveLink);
  };

  if (preferLive) {
    appendLive(true);
    appendBot(false);
  } else {
    appendBot(true);
    appendLive(Boolean(!project.botUrl));
  }
  if (project.repoUrl) {
    const repoLink = document.createElement('a');
    repoLink.href = project.repoUrl;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.className = project.liveUrl || project.botUrl ? 'btn-ghost' : 'btn-primary';
    repoLink.textContent = copy[currentLang]['drawer.repo'];
    links.appendChild(repoLink);
  }

  left.append(narrative);
  if (links.childElementCount > 0) left.appendChild(links);

  const right = document.createElement('div');
  right.className = 'dossier-right';

  const preview = buildProjectPreview(project, currentLang);

  const layers = document.createElement('div');
  layers.className = 'dossier-layers';

  project.nodes.forEach((node) => {
    const row = document.createElement('div');
    row.className = 'dossier-layer-row';

    const name = document.createElement('span');
    name.className = 'dossier-layer-name';
    name.textContent = node.label;

    const detail = document.createElement('span');
    detail.className = 'dossier-layer-detail';
    detail.textContent = node.detail[currentLang];

    row.append(name, detail);
    layers.appendChild(row);
  });

  right.append(preview, layers);
  grid.append(left, right);
  inner.appendChild(grid);
  dossier.appendChild(inner);
  return dossier;
}

function toggleWorkItem(list: HTMLElement, targetItem: HTMLElement, project: ProjectItem): void {
  const nextExpand = expandedId !== project.id;
  expandedId = nextExpand ? project.id : null;

  list.querySelectorAll<HTMLElement>('.work-item').forEach((el) => {
    const active = nextExpand && el === targetItem;
    el.classList.toggle('is-expanded', active);
    const btn = el.querySelector<HTMLButtonElement>('.work-row');
    btn?.setAttribute('aria-expanded', String(active));
    const badge = btn?.querySelector('.work-action');
    if (badge) {
      badge.textContent = active
        ? copy[currentLang]['drawer.close']
        : copy[currentLang]['works.inspect'];
    }
  });

  list.classList.toggle('has-expanded', nextExpand);
}

function renderWorks(): void {
  const list = document.getElementById('works-list');
  if (!list) return;

  list.innerHTML = '';
  list.classList.toggle('has-expanded', expandedId !== null);

  projects.forEach((project) => {
    const isExpanded = expandedId === project.id;
    const item = document.createElement('article');
    item.className = 'work-item';
    item.classList.toggle('is-expanded', isExpanded);
    item.setAttribute('role', 'listitem');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'work-row';
    trigger.setAttribute('aria-expanded', String(isExpanded));

    const main = document.createElement('div');
    main.className = 'work-main';

    const title = document.createElement('h3');
    title.className = 'work-title';
    title.textContent = project.title;

    const role = document.createElement('p');
    role.className = 'work-role';
    role.textContent = project.role[currentLang];
    main.append(title, role);

    const summary = document.createElement('p');
    summary.className = 'work-summary';
    summary.textContent = project.summary[currentLang];

    const action = document.createElement('span');
    action.className = 'work-action';
    action.textContent = isExpanded
      ? copy[currentLang]['drawer.close']
      : copy[currentLang]['works.inspect'];

    trigger.append(main, summary, action);
    trigger.addEventListener('click', () => toggleWorkItem(list, item, project));

    item.append(trigger, buildDossier(project));
    list.appendChild(item);
  });
}

function initHeaderScroll(): void {
  const header = document.getElementById('site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function bootstrap(): void {
  applyLanguage(currentLang);
  initHeaderScroll();

  const heroCanvas = document.getElementById('hero-canvas') as HTMLCanvasElement | null;
  if (heroCanvas) initHeroShader(heroCanvas);

  initSmoothScroll();
  initChoreography();

  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    const nextLang: Lang = currentLang === 'en' ? 'ru' : 'en';
    document.getElementById('lang-toggle')?.setAttribute('data-active', nextLang);
    animateLanguageSwap(() => applyLanguage(nextLang));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && expandedId) {
      const list = document.getElementById('works-list');
      const current = list?.querySelector<HTMLElement>('.work-item.is-expanded');
      const proj = projects.find((p) => p.id === expandedId);
      if (list && current && proj) toggleWorkItem(list, current, proj);
    }
  });
}

bootstrap();
