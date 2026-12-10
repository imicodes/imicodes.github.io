(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const groups = [
    ['Command', '◈', ['Command', 'Finance', 'Operations', 'Career']],
    ['Navigate', '◉', ['Galaxy', 'Exploration', 'Combat']],
    ['Fleet', '⌁', ['Hangar', 'Fitting', 'Station']],
    ['Industry', '◇', ['Mining', 'Refinery', 'Industry', 'Market']],
    ['Personnel', '✧', ['Quarters', 'Skills']],
  ];
  const labels={Command:'Command centre',Hangar:'Fleet hangar',Station:'Inventory',Industry:'Production',Operations:'Empire operations',Quarters:'Commander',Career:'Career paths'};
  const groupFor = (tab) => groups.findIndex(([, , tabs]) => tabs.includes(tab));
  let shown = -1;
  let ambientStart = 0;
  let hiddenAt = null;
  let cycling = false;
  const cameraInterval = 18000;
  const cameras = ['Current system', 'Orbital station', 'Planet approach', 'Mining belt'];
  const $menu = () => $('premiumMenu');
  function update({ tab, ship, system, security, credits, cargo, capacity, jobs, docked }) {
    document.body.dataset.section = tab.toLowerCase();
    const values = [
      ship,
      system + ' / ' + security,
      credits + ' CR',
      cargo + ' / ' + capacity,
      (docked ? 'Docked' : 'In space') + (jobs ? ' · ' + jobs + ' active' : ''),
    ];
    $('frontierResources')
      .querySelectorAll('strong')
      .forEach((el, i) => {
        if (el.textContent !== values[i]) el.textContent = values[i];
      });
    const active = groupFor(tab);
    $('frontierMobile')
      .querySelectorAll('button')
      .forEach((el, i) => {
        el.classList.toggle('active', i === active);
        el.setAttribute('aria-expanded', String(i === shown));
      });
  }
  function mount() {
    $('frontierMobile').innerHTML = groups
      .map(
        ([name, icon], i) =>
          '<button type="button" data-group="' +
          i +
          '" aria-controls="frontierSections" aria-expanded="false"><span aria-hidden="true">' +
          icon +
          '</span>' +
          name +
          '</button>',
      )
      .join('');
    $('frontierMobile').addEventListener('click', (e) => {
      const button = e.target.closest('button[data-group]');
      if (!button) return;
      const next = Number(button.dataset.group);
      setGroup(next === shown ? -1 : next);
    });
    $('frontierSections').addEventListener('click', (e) => {
      if (e.target.closest('[data-tab]')) setGroup(-1);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && shown >= 0) {
        const button = $('frontierMobile').querySelector('[data-group="' + shown + '"]');
        setGroup(-1);
        button.focus();
      }
    });
    $('menuAccount').addEventListener('click', () => {
      $menu().close();
      $('accountMenu').open = true;
      const signIn = $('frontierLogin');
      (signIn.hidden ? $('frontierLogout') : signIn).focus();
      $('onlinePanel').scrollIntoView({ block: 'nearest' });
    });
    $('menuHelp').addEventListener('click', () => {
      $menu().close();
      document.querySelector('#nav [data-tab="Career"]').click();
    });
    $('ambientLocation').innerHTML = cameras
      .map((name, i) => '<option value="' + i + '">' + name + '</option>')
      .join('');
    for (const [id, event] of [
      ['ambientOpen', 'click'],
      ['ambientLocation', 'change'],
      ['ambientAuto', 'change'],
    ]) {
      $(id).addEventListener(event, () => {
        ambientStart = performance.now();
        cycling = false;
      });
    }
    document.addEventListener('visibilitychange', () => {
      const now = performance.now();
      if (document.hidden) hiddenAt = now;
      else if (hiddenAt !== null) {
        ambientStart += now - hiddenAt;
        hiddenAt = null;
      }
    });
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () =>
      window.frontierApplyVisual?.(),
    );
    $('menuOpen').addEventListener('click', () => setGroup(-1));
  }
  function setGroup(index) {
    shown = index;
    const panel = $('frontierSections');
    panel.hidden = index < 0;
    panel.innerHTML =
      index < 0
        ? ''
        : groups[index][2]
            .map((tab) => '<button type="button" data-tab="' + tab + '">' + (labels[tab]||tab) + '</button>')
            .join('');
    $('frontierMobile')
      .querySelectorAll('button')
      .forEach((el, i) => el.setAttribute('aria-expanded', String(i === shown)));
  }
  function navHTML(tabs, active) {
    return groups
      .map(
        ([name, icon, list]) =>
          '<div class="nav-group"><small>' +
          name +
          '</small>' +
          list
            .filter((tab) => tabs.includes(tab))
            .map(
              (tab) =>
                '<button data-tab="' +
                tab +
                '" class="' +
                (tab === active ? 'active' : '') +
                '" aria-pressed="' +
                (tab === active) +
                '"><span aria-hidden="true">' +
                icon +
                '</span>' +
                (labels[tab]||tab) +
                '</button>',
            )
            .join('') +
          '</div>',
      )
      .join('');
  }
  function cameraAt(ms) {
    if (!document.body.classList.contains('ambient')) return null;
    const selected = Number($('ambientLocation').value);
    const reduced = window.frontierVisual.reduceMotion;
    const auto = $('ambientAuto').checked;
    const cycle = auto && !reduced;
    const label = $('ambientViewLabel');
    const labelText = cycle ? 'Start view' : 'View';
    if (label.textContent !== labelText) label.textContent = labelText;
    if (cycle && !cycling) ambientStart = ms;
    cycling = cycle;
    const elapsed = Math.max(0, (hiddenAt ?? ms) - ambientStart);
    const index = cycle ? (selected + Math.floor(elapsed / cameraInterval)) % cameras.length : selected;
    const viewing =
      'Viewing ' + cameras[index] + (auto && reduced ? ' · Auto paused by reduced motion' : '');
    const current = $('ambientCurrent');
    if (current.textContent !== viewing) current.textContent = viewing;
    return index;
  }
  window.FrontierShell = { mount, update, navHTML, cameraAt };
})();
