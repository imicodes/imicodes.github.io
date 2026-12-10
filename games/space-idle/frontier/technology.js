/* Research lattice over the existing training queue and saved skill levels. */
const FrontierTechnology = (() => {
  const tracks = [
    { name: 'Ship specialisation', tone: 'cyan', paths: [['Command','Industrial Command','Mining Vessels'], ['Command','Combat Vessels','Capital Command'], ['Command','Exploration Vessels']] },
    {
      name: 'Industrial systems',
      tone: 'amber',
      paths: [
        ['Mining', 'Industry'],
        ['Mining', 'Science'],
      ],
    },
    {
      name: 'Fleet tactics',
      tone: 'cyan',
      paths: [
        ['Command', 'Leadership'],
        ['Command', 'Engineering'],
        ['Command', 'Trade'],
      ],
    },
    {
      name: 'Weapons development',
      tone: 'violet',
      paths: [
        ['Combat', 'Gunnery', 'Missiles'],
        ['Combat', 'Gunnery', 'Drones'],
      ],
    },
  ];
  const prerequisites = {
    'Industrial Command': 'Command', 'Mining Vessels': 'Industrial Command', 'Combat Vessels': 'Command', 'Capital Command': 'Combat Vessels', 'Exploration Vessels': 'Command',
    Industry: 'Mining',
    Science: 'Mining',
    Leadership: 'Command',
    Engineering: 'Command',
    Trade: 'Command',
    Gunnery: 'Combat',
    Missiles: 'Gunnery',
    Drones: 'Gunnery',
  };
  const benefits = {
    'Industrial Command': 'Unlocks specialised freight vessels.', 'Mining Vessels': 'Unlocks mining frigates and exhumers.', 'Combat Vessels': 'Unlocks assault frigates and battlecruisers.', 'Capital Command': 'Unlocks carriers.', 'Exploration Vessels': 'Unlocks dedicated exploration vessels.',
    Mining: 'Adds 15 percentage points to the mining yield multiplier per level.',
    Industry:
      'Reduces base manufacturing time by 3 percentage points per level, subject to the existing minimum duration.',
    Science: 'Shortens relic surveys by 5% of base scan time per level.',
    Command: 'Unlocks boarding for advanced ship classes at the levels shown below.',
    Leadership: 'Raises NPC fleet capacity by one pilot per level.',
    Engineering: 'Regenerates one additional capacitor point per combat round and increases CPU and power grid budgets by 5% per level.',
    Trade:
      'Reveals one additional profitable destination per level in the exchange, up to the number of regions.',
    Combat: 'Adds 8 percentage points to the combat power multiplier per level.',
    Gunnery: 'Adds 4 percentage points to the combat power multiplier per level.',
    Missiles: 'Adds two damage per missile ammunition unit fired per level.',
    Drones: 'Adds one damage per drone bay per level.',
  };
  const e = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const format = new Intl.NumberFormat();
  function prerequisiteMet(skill, levels) {
    const prior = prerequisites[skill];
    return !prior || (levels[skill] || 0) > 0 || (levels[prior] || 0) >= 1;
  }
  function explorationTime(base, level = 0) {
    return base * (1 - Math.max(0, Math.min(10, level)) * 0.05);
  }
  function duration(seconds) {
    if (seconds < 60) return seconds + 's';
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return minutes + 'm' + (remainder ? ' ' + remainder + 's' : '');
  }

  function trainingPlan(levels, targets, queue = [], now = Date.now()) {
    const projected = {...levels};
    for (const row of queue) projected[row.k] = Math.min(10, (projected[row.k] || 0) + 1);
    const steps = [];
    function requireLevel(skill, target) {
      if ((projected[skill] || 0) >= target) return;
      const prior = prerequisites[skill];
      if (prior && !(projected[skill] || 0)) requireLevel(prior, 1);
      while ((projected[skill] || 0) < target) {
        const level = (projected[skill] || 0) + 1;
        projected[skill] = level;
        steps.push({skill, level, seconds:60*level**2, cost:100*level**2});
      }
    }
    for (const [skill,target] of Object.entries(targets)) requireLevel(skill,target);
    const seconds = steps.reduce((n,s)=>n+s.seconds,0);
    return {steps, seconds, cost:steps.reduce((n,s)=>n+s.cost,0), wait:steps.length || queue.length ? Math.max(0,Math.ceil(((queue.at(-1)?.end || now)-now)/1000)) : 0};
  }
  const careers = {
    Mining: { Mining: 4, 'Mining Vessels': 2 },
    Combat: { Combat: 4, Gunnery: 3, Engineering: 2 },
    Industry: { Industry: 4, 'Mass Production': 2 },
    Trading: { Trade: 4 },
    Exploration: { Science: 3, 'Exploration Vessels': 2 },
    'Fleet command': { Leadership: 4, Command: 4 },
    'Capital ships': { Command: 7, 'Capital Command': 4, Engineering: 4 },
  };
  function install(api) {
    let selection = 'Mining';
    let targetShip = 'Orca';
    let targetCareer = '';
    let query = '';
    let mounted;
    let currentGraph;

    function mount(host) {
      if (mounted === host) return;
      mounted = host;
      currentGraph = '';
      host.innerHTML =
        '<header class="tech-head"><div><p>Research laboratory</p><h2>Technology tree</h2></div><span data-tech-summary></span></header>' +
        '<label>Search skills <input type="search" data-tech-search placeholder="Skill name"></label><div class="asset-toolbar" data-tech-results></div>' +
        '<div class="tech-layout"><div class="tech-graph" data-tech-graph></div><aside class="tech-sidebar"><section data-tech-details></section><section data-tech-plan></section>' +
        '<section class="tech-training"><h3>Offline training queue</h3><ol data-tech-queue></ol></section></aside></div>';
      const search = host.querySelector('[data-tech-search]');
      search.value = query;
      search.addEventListener('input', () => { query = search.value; refresh(host); });
      host.addEventListener('change', event => {
        if (event.target.matches('[data-plan-ship], [data-plan-career]')) {
          const selector = event.target.matches('[data-plan-ship]') ? '[data-plan-ship]' : '[data-plan-career]';
          if (selector === '[data-plan-ship]') targetShip = event.target.value;
          else targetCareer = event.target.value;
          event.target.blur();
          refresh(host);
          host.querySelector(selector)?.focus();
        }
      });
      host.addEventListener('click', (event) => {
        if (window.frontierPaused) return;
        const node = event.target.closest('[data-tech-node]');
        if (node) {
          selection = node.dataset.techNode;
          refresh(host);
          if (node.isConnected) node.focus({ preventScroll: true });
          else host.querySelector('[data-tech-graph] [aria-pressed="true"]')?.focus({ preventScroll: true });
        }
      });
      host.addEventListener('keydown', (event) => {
        if (
          !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key) ||
          !event.target.matches('[data-tech-node]')
        )
          return;
        const nodes = [...host.querySelectorAll('[data-tech-node]')];
        const direction = event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1;
        const node = nodes[(nodes.indexOf(event.target) + direction + nodes.length) % nodes.length];
        event.preventDefault();
        node.click();
      });
    }

    function refresh(host) {
      if (!host) return;
      mount(host);
      const state = api.state();
      const levels = state.skills;
      const queue = api.queue();
      const skill = selection;
      const level = levels[skill] || 0;
      const prereq = prerequisiteMet(skill, levels);
      const queued = queue.some((row) => row.k === skill);
      const names = Object.keys(levels);
      const result = host.querySelector('[data-tech-results]');
      const matching = query.trim() ? names.filter(name => name.toLowerCase().includes(query.trim().toLowerCase())) : [];
      const matches = matching.map(name => '<button type="button" data-tech-node="' + e(name) + '" aria-pressed="' +
        (name === skill) + '">' + e(name) + ' · ' + levels[name] + '</button>').join('') ||
        (query.trim() ? '<p>No matching skills.</p>' : '');
      if (result.dataset.markup !== matches) { result.innerHTML = matches; result.dataset.markup = matches; }
      const total = Object.values(levels).reduce((sum, lvl) => sum + (Number(lvl) || 0), 0);
      host.querySelector('[data-tech-summary]').textContent =
        total + ' levels trained · ' + format.format(state.credits) + ' CR';
      const graphKey = JSON.stringify([levels, queue.map((row) => row.k), skill]);
      if (currentGraph !== graphKey) {
        currentGraph = graphKey;
        const oldFocus = host.contains(document.activeElement)
          ? document.activeElement.dataset.techNode
          : '';
        const known = tracks.flatMap((track) => track.paths.flat());
        const extras = names.filter((key) => !known.includes(key));
        const allTracks = extras.length
          ? tracks.concat({
              name: 'Additional training',
              tone: 'cyan',
              paths: extras.map((key) => [key]),
            })
          : tracks;
        host.querySelector('[data-tech-graph]').innerHTML = allTracks
          .map((track) => {
            const tiers = Array.from(
              { length: Math.max(...track.paths.map((path) => path.length)) },
              (_, depth) => {
                const keys = [...new Set(track.paths.map((path) => path[depth]).filter(Boolean))];
                if (keys.length < 2) return keys;
                return keys.sort((key, other) =>
                  Math.sign(
                    track.paths.findIndex((path) => path[depth] === key) -
                      track.paths.findIndex((path) => path[depth] === other),
                  ),
                );
              },
            );
            const node = (key) => {
              const lv = levels[key] || 0;
              const scheduled = queue.some((row) => row.k === key);
              const unlocked = prerequisiteMet(key, levels);
              const status = scheduled
                ? 'Queued'
                : lv === 10
                  ? 'Mastered'
                  : !unlocked
                    ? 'Prerequisite'
                    : lv
                      ? 'Trained'
                      : 'Available';
              return (
                '<button class="tech-node" type="button" data-tech-node="' +
                e(key) +
                '" aria-pressed="' +
                (skill === key) +
                '" data-status="' +
                status +
                '"><strong>' +
                e(key) +
                '</strong><span>Level ' +
                lv +
                ' / 10</span><small>' +
                status +
                '</small></button>'
              );
            };
            return (
              '<section class="tech-track" data-tech-tone="' +
              track.tone +
              '"><h3>' +
              track.name +
              '</h3><div class="tech-tiers">' +
              tiers
                .map(
                  (keys, i) =>
                    '<div class="tech-tier" data-tech-connected="' +
                    (i > 0) +
                    '" data-tech-branch="' +
                    (keys.length > 1) +
                    '">' +
                    keys.map(node).join('') +
                    '</div>',
                )
                .join('') +
              '</div></section>'
            );
          })
          .join('');
        if (oldFocus)
          [...host.querySelectorAll('[data-tech-node]')]
            .find((el) => el.dataset.techNode === oldFocus)
            ?.focus({ preventScroll: true });
      }

      const spec = api.newShips[targetShip];
      const targets = { Command: spec[6] };
      const specialised = api.specialisedShips?.[targetShip];
      if (specialised) targets[specialised[0]] = specialised[1];
      const plan = trainingPlan(levels, careers[targetCareer] || targets, queue);
      const planPanel = host.querySelector('[data-tech-plan]');
      const option = (name, selected) => '<option' + (selected ? ' selected' : '') + '>' + e(name) + '</option>';
      const planMarkup = '<h3>Training planner</h3><label>Career plan <select data-plan-career><option value="">Ship requirements</option>' +
        Object.keys(careers).map(name => option(name, name === targetCareer)).join('') + '</select></label>' +
        '<label>Target ship <select data-plan-ship ' + (targetCareer ? 'disabled' : '') + '>' +
        Object.keys(api.newShips).map(name => option(name, name === targetShip)).join('') + '</select></label>' +
        '<p>' + (plan.steps.length ? 'Additional training: ' + duration(plan.seconds) + ' · ' + format.format(plan.cost) + ' CR' : 'Requirements covered by trained or queued levels.') +
        '</p><p>Existing queue: ' + duration(plan.wait) + '</p><ol>' + plan.steps.map(step =>
          '<li>' + e(step.skill) + ' ' + step.level + ' · ' + duration(step.seconds) + '</li>').join('') +
        '</ol>' + (plan.steps.length ? '<p>Queue the listed skills in order using the technology tree or skill search.</p>' : '');
      if (planPanel.dataset.markup !== planMarkup && !planPanel.contains(document.activeElement)) {
        planPanel.innerHTML = planMarkup;
        planPanel.dataset.markup = planMarkup;
      }
      const nextTime = api.time(skill);
      const nextCost = api.cost(skill);
      const reason =
        level >= 10
          ? 'Maximum level reached.'
          : queued
            ? 'This skill is in the training queue.'
            : !prereq
              ? 'Requires ' + prerequisites[skill] + ' level 1.'
              : queue.length >= 5
                ? 'The five-slot queue is full.'
                : state.credits < nextCost
                  ? 'Insufficient credits.'
                  : '';
      const unlocks =
        skill === 'Command'
          ? Object.entries(api.newShips)
              .sort((a, b) => a[1][6] - b[1][6])
              .map(
                ([name, spec]) =>
                  '<li>' +
                  e(name) +
                  ' <span>Level ' +
                  spec[6] +
                  ' · ' +
                  (api.shipRequirement ? (api.shipRequirement(name) || 'Unlocked') : (level >= spec[6] ? 'Unlocked' : 'Locked')) +
                  '</span></li>',
              )
              .join('')
          : '';
      const details =
        '<h3>' +
        e(skill) +
        '</h3><p>' +
        e(benefits[skill] || 'Saved training progression.') +
        '</p>' +
        '<progress value="' +
        level +
        '" max="10" aria-label="' +
        e(skill) +
        ' level"></progress>' +
        '<p>Level ' +
        level +
        ' of 10</p>' +
        (prerequisites[skill]
          ? '<p>Prerequisite: ' +
            e(prerequisites[skill]) +
            ' level 1 · ' +
            (levels[prerequisites[skill]] >= 1
              ? 'Satisfied'
              : prereq
                ? 'Existing training retained'
                : 'Pending') +
            '</p>'
          : '') +
        (unlocks ? '<ul class="tech-unlocks">' + unlocks + '</ul>' : '') +
        (level < 10
          ? '<dl><div><dt>Next level</dt><dd>' +
            duration(nextTime) +
            '</dd></div><div><dt>Training cost</dt><dd>' +
            format.format(nextCost) +
            ' CR</dd></div></dl>'
          : '') +
        '<button type="button" data-a="train:' +
        e(skill) +
        '" ' +
        (reason ? 'disabled' : '') +
        '>Queue level ' +
        Math.min(10, level + 1) +
        '</button>' +
        (reason ? '<p>' + e(reason) + '</p>' : '');
      const panel = host.querySelector('[data-tech-details]');
      if (panel.dataset.markup !== details) {
        panel.innerHTML = details;
        panel.dataset.markup = details;
      }
      const now = Date.now();
      host.querySelector('[data-tech-queue]').innerHTML =
        queue
          .map(
            (row, index) =>
              '<li><strong>' +
              e(row.k) +
              '</strong><span>' +
              (index === 0 ? 'Training' : 'Scheduled') +
              ' · ' +
              duration(Math.max(0, Math.ceil((row.end - now) / 1000))) +
              ' until complete</span></li>',
          )
          .join('') || '<li>No training scheduled.</li>';
    }

    return { refresh, select(key) { selection = key; } };
  }

  return { install, prerequisiteMet, explorationTime, trainingPlan };
})();
if (typeof module === 'object') module.exports = FrontierTechnology;
