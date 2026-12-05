import { initArchitectureStage, type ArchStageController } from './arch/architectureStage';
import { copy, type Lang } from './data/i18n';
import { projects, type EffectMode, type ProjectItem } from './data/projects';
import { animateDrawerOpen, initChoreography } from './motion/choreography';
import { initHeroShader } from './webgl/heroShader';

let currentLang: Lang = (localStorage.getItem('mor4land-lang') as Lang) || 'en';
if (currentLang !== 'en' && currentLang !== 'ru') {
  currentLang = 'en';
}

let activeProjectId: string | null = null;
let selectedArchProject: ProjectItem = projects[0];
let selectedEffect: EffectMode = projects[0].defaultEffect;
let archStage: ArchStageController | null = null;
let lastFocusedElement: HTMLElement | null = null;

function applyLanguage(lang: Lang): void {
  currentLang = lang;
  localStorage.setItem('mor4land-lang', lang);
  document.documentElement.lang = lang;

  const dict = copy[lang];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (key && dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll<HTMLElement>('.lang-option').forEach((opt) => {
    opt.classList.toggle('is-active', opt.dataset.lang === lang);
  });

  renderWorks();
  renderArchLayers(null);
  archStage?.setLang(lang);

  if (activeProjectId) {
    const project = projects.find((p) => p.id === activeProjectId);
    if (project) populateDrawer(project);
  }
}

function renderWorks(): void {
  const list = document.getElementById('works-list');
  if (!list) return;

  list.innerHTML = '';
  const inspectLabel = copy[currentLang]['works.inspect'];

  projects.forEach((project) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'work-row';
    btn.setAttribute('role', 'listitem');
    btn.dataset.projectId = project.id;

    const year = document.createElement('span');
    year.className = 'work-year';
    year.textContent = project.year;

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
    action.textContent = inspectLabel;

    btn.append(year, main, summary, action);
    btn.addEventListener('click', () => openDrawer(project, btn));
    list.appendChild(btn);
  });
}

function renderArchTabs(): void {
  const tabs = document.getElementById('arch-project-tabs');
  if (!tabs) return;
  tabs.innerHTML = '';

  projects.forEach((project) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'arch-tab';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(project.id === selectedArchProject.id));
    btn.classList.toggle('is-active', project.id === selectedArchProject.id);
    btn.textContent = project.title;

    btn.addEventListener('click', () => {
      selectedArchProject = project;
      selectedEffect = project.defaultEffect;
      archStage?.setProject(project);
      syncEffectButtons();
      renderArchTabs();
      renderArchLayers(null);
    });
    tabs.appendChild(btn);
  });
}

function syncEffectButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('.effect-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.effect === selectedEffect);
  });
}

function renderArchLayers(highlightedIdx: number | null): void {
  const list = document.getElementById('arch-layer-list');
  if (!list) return;
  list.innerHTML = '';

  selectedArchProject.nodes.forEach((node, idx) => {
    const li = document.createElement('li');
    li.className = 'arch-layer-item';
    li.classList.toggle('is-highlighted', idx === highlightedIdx);

    const meta = document.createElement('div');
    meta.className = 'arch-layer-meta';

    const name = document.createElement('span');
    name.className = 'arch-layer-name';
    name.textContent = node.label;

    const tag = document.createElement('span');
    tag.className = 'arch-layer-tag';
    tag.textContent = node.layer[currentLang];

    meta.append(name, tag);

    const detail = document.createElement('p');
    detail.className = 'arch-layer-detail';
    detail.textContent = node.detail[currentLang];

    li.append(meta, detail);
    list.appendChild(li);
  });
}

function populateDrawer(project: ProjectItem): void {
  const yearEl = document.getElementById('drawer-year');
  const titleEl = document.getElementById('drawer-title');
  const roleEl = document.getElementById('drawer-role');
  const summaryEl = document.getElementById('drawer-summary');
  const tagsEl = document.getElementById('drawer-tags');
  const flowEl = document.getElementById('drawer-arch-flow');
  const listEl = document.getElementById('drawer-list');
  const actionsEl = document.getElementById('drawer-actions');

  if (!yearEl || !titleEl || !roleEl || !summaryEl || !tagsEl || !flowEl || !listEl || !actionsEl) return;

  yearEl.textContent = project.year;
  titleEl.textContent = project.title;
  roleEl.textContent = project.role[currentLang];
  summaryEl.textContent = project.details[currentLang];

  tagsEl.innerHTML = '';
  project.stack.forEach((tech) => {
    const tag = document.createElement('span');
    tag.className = 'drawer-tag';
    tag.textContent = tech;
    tagsEl.appendChild(tag);
  });

  flowEl.innerHTML = '';
  project.nodes.forEach((node, idx) => {
    const chip = document.createElement('span');
    chip.className = 'drawer-arch-node';
    chip.textContent = node.label;
    flowEl.appendChild(chip);

    if (idx < project.nodes.length - 1) {
      const arrow = document.createElement('span');
      arrow.className = 'drawer-arch-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      flowEl.appendChild(arrow);
    }
  });

  listEl.innerHTML = '';
  project.highlights[currentLang].forEach((item) => {
    const li = document.createElement('li');
    li.textContent = item;
    listEl.appendChild(li);
  });

  actionsEl.innerHTML = '';
  if (project.liveUrl) {
    const liveLink = document.createElement('a');
    liveLink.href = project.liveUrl;
    liveLink.target = '_blank';
    liveLink.rel = 'noopener noreferrer';
    liveLink.className = 'btn-primary';
    liveLink.textContent = copy[currentLang]['drawer.live'];
    actionsEl.appendChild(liveLink);
  }
  if (project.repoUrl) {
    const repoLink = document.createElement('a');
    repoLink.href = project.repoUrl;
    repoLink.target = '_blank';
    repoLink.rel = 'noopener noreferrer';
    repoLink.className = project.liveUrl ? 'btn-ghost' : 'btn-primary';
    repoLink.textContent = copy[currentLang]['drawer.repo'];
    actionsEl.appendChild(repoLink);
  }
}

function openDrawer(project: ProjectItem, trigger: HTMLElement): void {
  const backdrop = document.getElementById('project-drawer');
  const panel = backdrop?.querySelector<HTMLElement>('.drawer-panel');
  if (!backdrop || !panel) return;

  lastFocusedElement = trigger;
  activeProjectId = project.id;
  populateDrawer(project);

  backdrop.hidden = false;
  document.body.classList.add('drawer-open');
  animateDrawerOpen(panel);
  panel.focus();
}

function closeDrawer(): void {
  const backdrop = document.getElementById('project-drawer');
  if (!backdrop || backdrop.hidden) return;

  backdrop.hidden = true;
  document.body.classList.remove('drawer-open');
  activeProjectId = null;
  lastFocusedElement?.focus();
  lastFocusedElement = null;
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

  const archCanvas = document.getElementById('arch-canvas') as HTMLCanvasElement | null;
  if (archCanvas) {
    archStage = initArchitectureStage(archCanvas, selectedArchProject, currentLang);
    archStage?.onNodeHover((idx) => renderArchLayers(idx));
  }

  renderArchTabs();
  syncEffectButtons();
  renderArchLayers(null);

  document.querySelectorAll<HTMLButtonElement>('.effect-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const effect = btn.dataset.effect as EffectMode | undefined;
      if (!effect) return;
      selectedEffect = effect;
      archStage?.setEffect(effect);
      syncEffectButtons();
    });
  });

  initChoreography();

  document.getElementById('lang-toggle')?.addEventListener('click', () => {
    applyLanguage(currentLang === 'en' ? 'ru' : 'en');
  });

  const drawerBackdrop = document.getElementById('project-drawer');
  document.getElementById('drawer-close')?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
  });
}

bootstrap();
