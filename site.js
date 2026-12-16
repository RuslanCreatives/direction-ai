(() => {
  // The host can append a legacy list of project scenarios after the carousel.
  document.querySelectorAll('#cases > .wrap > h3 + p > .case-link').forEach(link => {
    link.closest('.wrap').remove();
  });

  const localRoot = location.protocol === 'file:' ? new URL('.', document.currentScript.src) : null;
  const logoPath = localRoot ? new URL('logos/', localRoot).href : '/logos/';

  const nav = document.getElementById('nav');
  const links = document.getElementById('navLinks');
  const burger = document.getElementById('burger');
  const desktop = matchMedia('(min-width: 1181px)');
  const menus = {
    solutions: {
      overview: 'Все решения',
      items: [
        ['/solutions/ai-agents/', 'ИИ-агенты', 'Рутинные действия в CRM, почте и учётных системах', 'robot'],
        ['/solutions/knowledge-assistant/', 'Ассистент по базе знаний', 'Ответы по документам со ссылками на источники', 'book-search'],
        ['/solutions/customer-requests/', 'Обращения клиентов', 'Маршрутизация тикетов и черновики ответов', 'messages'],
        ['/solutions/reports/', 'Отчёты и сводки', 'Регулярные отчёты из таблиц и корпоративных систем', 'chart'],
        ['/solutions/custom-saas/', 'Персональный SaaS', 'CRM, ERP, Helpdesk и другие сервисы под ваши процессы', 'app'],
        ['/solutions/catalog-enrichment/', 'Разметка каталога', 'Атрибуты товаров для точного поиска и фильтров', 'tag'],
      ],
    },
    cases: {
      overview: 'Все кейсы',
      items: [
        ['/cases/aikbank/', 'Подбор оператора для звонка в контакт-центр',
          'Система определяет причину звонка и выбирает оператора с подходящим опытом.', {
            name: 'AikBank',
            logos: [['aikbank-light.png', 'lg-aik th-light'], ['aikbank-dark.png', 'lg-aik th-dark']],
            result: {
              value: '68% → 72%',
              label: 'Доля клиентов, сохранивших вклад после звонка',
            },
          }],
        ['/cases/atlas/', 'Поиск по истории обращений в поддержку',
          'ИИ-помощник находит похожие тикеты и предлагает решение оператору.', {
            name: 'Атлас',
            logos: [['atlas.svg', '']],
          }],
        ['/cases/podborka/', 'Поиск по каталогу с разметкой и проверкой по фото',
          'Разметка карточек и проверка по фото помогли найти нужный товар.', {
            name: 'Podborka',
            logos: [['podborka.svg', 'lg-podborka mono']],
          }],
      ],
    },
  };
  let activeMenu;

  function setMenu(menu) {
    if (activeMenu) {
      activeMenu.trigger.setAttribute('aria-expanded', 'false');
      activeMenu.panel.hidden = true;
    }
    activeMenu = menu;
    if (menu) {
      menu.trigger.setAttribute('aria-expanded', 'true');
      menu.panel.hidden = false;
    }
  }

  function setMobileNav(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    if (!open) setMenu();
  }

  links.querySelectorAll('[data-nav-dropdown]').forEach(overview => {
    const key = overview.dataset.navDropdown;
    const { items, overview: overviewLabel } = menus[key];
    const group = document.createElement('div');
    group.className = 'nav-dropdown';
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'nav-trigger';
    trigger.textContent = overview.textContent;
    trigger.setAttribute('aria-expanded', 'false');

    const panel = document.createElement('div');
    panel.className = 'nav-panel nav-panel-' + key;
    panel.id = 'nav-panel-' + key;
    panel.hidden = true;
    trigger.setAttribute('aria-controls', panel.id);

    const list = document.createElement('ul');
    list.className = 'nav-panel-list';
    items.forEach(([path, title, description, visual]) => {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = path;
      if (location.pathname.replace(/index\.html$/, '') === path) {
        link.setAttribute('aria-current', 'page');
      }
      const label = document.createElement('strong');
      label.textContent = title;
      const detail = document.createElement('span');
      detail.textContent = description;
      if (typeof visual === 'string') {
        const svgNamespace = 'http://www.w3.org/2000/svg';
        const badge = document.createElement('span');
        badge.className = 'nav-solution-icon';
        badge.setAttribute('aria-hidden', 'true');
        const svg = document.createElementNS(svgNamespace, 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('focusable', 'false');
        const symbol = document.createElementNS(svgNamespace, 'use');
        symbol.setAttribute('href', logoPath + 'solution-icons.svg#' + visual);
        svg.append(symbol);
        badge.append(svg);
        const copy = document.createElement('div');
        copy.append(label, detail);
        link.append(badge, copy);
      } else {
        const company = document.createElement('div');
        company.className = 'case-logo nav-case-logo';
        visual.logos.forEach(([file, classes]) => {
          const image = document.createElement('img');
          image.src = logoPath + file;
          image.alt = visual.name;
          image.className = ('lockup ' + classes).trim();
          company.append(image);
        });
        const copy = document.createElement('div');
        copy.className = 'nav-case-copy';
        copy.append(label, detail);
        link.className = 'nav-case-card';
        link.append(company, copy);

        if (visual.result) {
          row.className = 'nav-case-featured';
          const result = document.createElement('div');
          result.className = 'nav-case-result';
          const value = document.createElement('b');
          value.textContent = visual.result.value;
          const caption = document.createElement('small');
          caption.textContent = visual.result.label;
          result.append(value, caption);
          link.append(result);
        }
      }
      row.append(link);
      list.append(row);
    });
    const surface = document.createElement('div');
    surface.className = 'nav-panel-surface';
    const allLink = overview.cloneNode();
    allLink.removeAttribute('data-nav-dropdown');
    allLink.className = 'nav-overview';
    allLink.textContent = overviewLabel + ' →';
    surface.append(list, allLink);
    panel.append(surface);
    group.append(trigger, panel);
    overview.replaceWith(group);

    const menu = { trigger, panel };
    trigger.addEventListener('click', () => setMenu(activeMenu === menu ? undefined : menu));
    group.addEventListener('pointerenter', event => {
      if (desktop.matches && event.pointerType === 'mouse' && activeMenu !== menu) {
        if (activeMenu?.panel.contains(document.activeElement)) activeMenu.trigger.focus();
        setMenu(menu);
      }
    });
    group.addEventListener('pointerleave', event => {
      if (desktop.matches && event.pointerType === 'mouse' && activeMenu === menu &&
          !panel.contains(document.activeElement)) setMenu();
    });
    group.addEventListener('focusout', event => {
      const hovered = desktop.matches && group.matches(':hover');
      if (activeMenu === menu && !group.contains(event.relatedTarget) && !hovered) setMenu();
    });
  });

  // Local previews need explicit index files, including links generated by the menu.
  if (localRoot) {
    document.querySelectorAll('a[href^="/"]').forEach(link => {
      const path = link.getAttribute('href');
      if (path.startsWith('//')) return;
      const url = new URL(path.slice(1), localRoot);
      if (url.pathname.endsWith('/')) url.pathname += 'index.html';
      link.href = url.href;
    });
  }

  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  burger.addEventListener('click', () => setMobileNav(!nav.classList.contains('open')));
  links.addEventListener('click', event => {
    if (event.target.closest('a')) setMobileNav(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) setMobileNav(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (activeMenu) {
      if (activeMenu.panel.contains(document.activeElement)) activeMenu.trigger.focus();
      setMenu();
    } else if (nav.classList.contains('open')) {
      setMobileNav(false);
      burger.focus();
    }
  });
  desktop.addEventListener('change', () => setMobileNav(false));
})();
