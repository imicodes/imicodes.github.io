(() => {
  const sessions = new WeakMap();
  const svgNS = 'http://www.w3.org/2000/svg';
  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    node.className = className;
    if (content) node.textContent = content;
    return node;
  };

  window.FrontierIndustryGraph = function mount(host, options) {
    const source = host.querySelector('.tree-scroll');
    if (!source || source.querySelector('.industry-graph')) return;
    const root = source.querySelector('.dep-tree > li');
    if (!root) return;
    const existing = sessions.get(host);
    const session =
      existing && existing.item === options?.item
        ? existing
        : { item: options?.item, horizontal: true, expanded: new Set(['0']) };
    sessions.set(host, session);

    const list = source.querySelector('.dep-tree');
    list.hidden = true;
    source.classList.add('industry-graph-host');
    const toolbar = element('div', 'industry-graph-toolbar');
    const viewport = element('div', 'industry-graph');
    viewport.setAttribute('aria-label', 'Production dependencies');
    viewport.tabIndex = 0;
    const stage = element('div', 'industry-graph-stage');
    const lines = document.createElementNS(svgNS, 'svg');
    lines.setAttribute('aria-hidden', 'true');
    viewport.append(stage);
    source.append(toolbar, viewport);
    const camera = session.camera ?? { x: 0, y: 0, zoom: 1 };
    session.camera = camera;
    const contacts = new Map();
    let suppressNodeClick = false;
    const clamp = (z) => Math.min(2, Math.max(0.025, z));
    const apply = () => {
      stage.style.transform = `translate(${camera.x}px,${camera.y}px) scale(${camera.zoom})`;
    };
    const resize = (z, x, y) => {
      const ratio = clamp(z) / camera.zoom;
      camera.x = x - (x - camera.x) * ratio;
      camera.y = y - (y - camera.y) * ratio;
      camera.zoom *= ratio;
      apply();
    };
    const children = (li) => [...(li.querySelector(':scope > details > ul')?.children ?? [])];
    const width = 236;
    const height = 80;
    let bounds;

    function draw() {
      stage.replaceChildren(lines);
      lines.replaceChildren();
      let lane = 0;
      let maxX = 0;
      let maxY = 0;
      function place(li, id, depth) {
        const deps = children(li);
        const descendants = session.expanded.has(id)
          ? deps.map((child, i) => place(child, id + '.' + i, depth + 1))
          : [];
        const center = descendants.length
          ? (descendants[0].lane + descendants.at(-1).lane) / 2
          : lane++;
        const x = session.horizontal ? depth * 290 : center * 262;
        const y = session.horizontal ? center * 100 : depth * 126;
        maxX = Math.max(maxX, x + width);
        maxY = Math.max(maxY, y + height);
        const label = li.querySelector(':scope > .dep-node, :scope > details > summary > .dep-node');
        const card = element(deps.length ? 'button' : 'div', 'industry-graph-card');
        card.append(label.cloneNode(true));
        card.style.left = x + 'px';
        card.style.top = y + 'px';
        if (deps.length) {
          card.type = 'button';
          card.dataset.node = id;
          card.setAttribute('aria-expanded', String(session.expanded.has(id)));
          card.append(element('span', 'industry-graph-toggle', session.expanded.has(id) ? '−' : '+'));
          card.addEventListener('click', (event) => {
            if (event.detail && suppressNodeClick) return;
            if (session.expanded.has(id)) session.expanded.delete(id);
            else session.expanded.add(id);
            draw();
            stage.querySelector(`[data-node="${id}"]`)?.focus({ preventScroll: true });
          });
        }
        stage.append(card);
        for (const child of descendants) {
          const path = document.createElementNS(svgNS, 'path');
          const dx = (x + width + child.x) / 2;
          const dy = (y + height + child.y) / 2;
          path.setAttribute(
            'd',
            session.horizontal
              ? `M ${x + width} ${y + height / 2} H ${dx} V ${child.y + height / 2} H ${child.x}`
              : `M ${x + width / 2} ${y + height} V ${dy} H ${child.x + width / 2} V ${child.y}`,
          );
          lines.append(path);
        }
        return { x, y, lane: center };
      }
      place(root, '0', 0);
      lines.setAttribute('width', maxX);
      lines.setAttribute('height', maxY);
      bounds = { width: maxX, height: maxY };
    }

    const fit = () => {
      camera.zoom = Math.min(
        1,
        clamp(
          Math.min(
            (viewport.clientWidth - 32) / bounds.width,
            (viewport.clientHeight - 32) / bounds.height,
          ),
        ),
      );
      camera.x = (viewport.clientWidth - bounds.width * camera.zoom) / 2;
      camera.y = (viewport.clientHeight - bounds.height * camera.zoom) / 2;
      apply();
    };
    const control = (label, action) => {
      const button = element('button', '', label);
      button.type = 'button';
      button.addEventListener('click', action);
      toolbar.append(button);
      return button;
    };
    const centerZoom = (ratio) =>
      resize(camera.zoom * ratio, viewport.clientWidth / 2, viewport.clientHeight / 2);
    const rotate = control(session.horizontal ? 'Vertical layout' : 'Horizontal layout', () => {
      session.horizontal = !session.horizontal;
      rotate.textContent = session.horizontal ? 'Vertical layout' : 'Horizontal layout';
      draw();
      fit();
    });
    control('Fit to screen', fit);
    control('Zoom in', () => centerZoom(1.2));
    control('Zoom out', () => centerZoom(1 / 1.2));
    const expand = (li, id) => {
      const deps = children(li);
      if (deps.length) session.expanded.add(id);
      deps.forEach((child, i) => expand(child, id + '.' + i));
    };
    control('Expand all', () => {
      expand(root, '0');
      draw();
      fit();
    });
    control('Collapse branches', () => {
      session.expanded = new Set(['0']);
      draw();
      fit();
    });
    for (const button of host.querySelectorAll('[data-a=treeexpand],[data-a=treecollapse]'))
      button.hidden = true;

    viewport.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        const rect = viewport.getBoundingClientRect();
        resize(
          camera.zoom * Math.exp(-event.deltaY * 0.002),
          event.clientX - rect.left,
          event.clientY - rect.top,
        );
      },
      { passive: false },
    );
    viewport.addEventListener('pointerdown', (event) => {
      if (!contacts.size) suppressNodeClick = false;
      if (event.pointerType === 'mouse' && (event.button !== 0 || event.target.closest('button')))
        return;
      contacts.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (!event.target.closest('button')) viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener('pointermove', (event) => {
      const before = contacts.get(event.pointerId);
      if (!before) return;
      const other = [...contacts].find(([id]) => id !== event.pointerId)?.[1];
      const after = { x: event.clientX, y: event.clientY };
      contacts.set(event.pointerId, after);
      if (other || Math.hypot(after.x - before.x, after.y - before.y) > 3) suppressNodeClick = true;
      if (other) {
        const previousDistance = Math.hypot(before.x - other.x, before.y - other.y);
        camera.x += (after.x - before.x) / 2;
        camera.y += (after.y - before.y) / 2;
        const rect = viewport.getBoundingClientRect();
        if (previousDistance)
          resize(
            (camera.zoom * Math.hypot(after.x - other.x, after.y - other.y)) / previousDistance,
            (after.x + other.x) / 2 - rect.left,
            (after.y + other.y) / 2 - rect.top,
          );
      } else {
        camera.x += after.x - before.x;
        camera.y += after.y - before.y;
      }
      apply();
    });
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      viewport.addEventListener(name, (event) => contacts.delete(event.pointerId));
    }
    viewport.addEventListener('keydown', (event) => {
      if (event.target !== viewport) return;
      const arrows = {
        ArrowLeft: [36, 0],
        ArrowRight: [-36, 0],
        ArrowUp: [0, 36],
        ArrowDown: [0, -36],
      };
      const step = arrows[event.key];
      if (!step) return;
      event.preventDefault();
      camera.x += step[0];
      camera.y += step[1];
      apply();
    });
    draw();
    if (options) {
      const metrics = host.querySelector('.tree-metrics');
      const profit = element('div', '');
      profit.append(element('small', '', 'Estimated profit'), element('strong', '', options.profit));
      metrics?.append(profit);
      if (metrics) metrics.before(element('p', '', options.inventory));
      const rows = host.querySelectorAll('.tree-lists section:first-child .industry-missing');
      options.missing.forEach(({ locations, onMarket }, index) => {
        const row = rows[index];
        if (!row) return;
        const actions = element('span', 'industry-source-actions');
        if (onMarket) {
          const market = element('button', '', 'View market');
          market.type = 'button';
          market.addEventListener('click', onMarket);
          actions.append(market);
        }
        if (locations.length) {
          const label = element('label', '', 'Mining location ');
          const list = element('select', '');
          for (const { name } of locations) list.append(element('option', '', name));
          const locate = element('button', '', 'Show system');
          locate.type = 'button';
          locate.addEventListener('click', () => locations[list.selectedIndex].open());
          label.append(list);
          actions.append(label, locate);
        }
        row.append(actions);
      });
    }
    if (sessions.get(host).mounted) apply();
    else fit();
    session.mounted = true;
  };
})();
