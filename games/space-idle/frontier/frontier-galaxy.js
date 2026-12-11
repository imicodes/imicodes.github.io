/* Galaxy cartography is presentation-only. System indices and lanes belong to the simulation. */
(() => {
  'use strict';

  const width = 1120,
    height = 660;
  const colors = ['#71e5cc', '#ffca88', '#f993a5', '#bda4ff', '#82b9ff'];
  const regions = [
    [206, 376],
    [387, 210],
    [599, 373],
    [812, 215],
    [963, 360],
  ];
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) =>
        ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;',
        })[c],
    );

  function shortestRoute(links, start, goal) {
    const graph = new Map();
    for (const [a, b] of links) {
      if (!graph.has(a)) graph.set(a, []);
      if (!graph.has(b)) graph.set(b, []);
      graph.get(a).push(b);
      graph.get(b).push(a);
    }
    const from = new Map([[start, null]]);
    const queue = [start];
    for (let cursor = 0; cursor < queue.length; cursor++) {
      const here = queue[cursor];
      if (here === goal) {
        const route = [];
        for (let step = goal; step !== null; step = from.get(step)) route.unshift(step);
        return route;
      }
      for (const next of graph.get(here) || []) {
        if (from.has(next)) continue;
        from.set(next, here);
        queue.push(next);
      }
    }
    return [];
  }

  function routeThrough(links, start, stops) {
    const route = [start];
    for (const stop of stops) {
      const leg = shortestRoute(links, route.at(-1), stop);
      if (!leg.length) return [];
      route.push(...leg.slice(1));
    }
    return route;
  }

  function normaliseItinerary(raw, count) {
    const valid = id => Number.isInteger(id) && id >= 0 && id < count;
    const list = (value, limit) => Array.isArray(value) ? value.filter(valid).slice(0, limit) : [];
    const selected = valid(raw?.selected) ? raw.selected : null;
    const waypoints = list(raw?.waypoints, 6);
    const pendingStops = list(raw?.pendingStops, 7);
    const destination = valid(raw?.destination) && pendingStops.at(-1) === raw.destination ? raw.destination : null;
    const expected = destination !== null && valid(raw?.expected) ? raw.expected : null;
    return {selected, waypoints, destination, expected, pendingStops: destination === null ? [] : pendingStops};
  }

  function positions(systems) {
    const sizes = new Map();
    return systems.map((system) => {
      const cluster = system.region;
      const [x, y] = regions[cluster];
      const count = sizes.get(cluster) || 0;
      sizes.set(cluster, count + 1);
      const angle = count * 2.399963 + cluster * 0.42;
      const radius = 26 + 21 * Math.sqrt(count);
      return [x + radius * Math.cos(angle) * 1.16, y + radius * Math.sin(angle) * 0.9];
    });
  }

  const markup = `
    <section class="cartography" aria-label="Galaxy navigation">
      <header class="cartography-head">
        <div><p>FLIGHT CONTROL / CARTOGRAPHY</p><h2>Galaxy navigation</h2></div>
        <span data-galaxy-summary></span>
      </header>
      <div class="cartography-tools">
        <label>System search<input type="search" data-galaxy-search placeholder="Find a system"></label>
        <label>Resources<select data-galaxy-resource aria-label="Resources"><option value="">All resources</option></select></label>
        <label>Stations<select data-galaxy-station aria-label="Stations">
          <option value="">All stations</option><option value="named">Major installations</option>
          <option value="exchange">Regional exchanges</option><option value="owned">Player facilities</option>
        </select></label>
        <label>Overlay<select data-galaxy-overlay aria-label="Overlay">
          <option value="faction">Faction territory</option><option value="security">Security</option>
          <option value="none">Star lanes</option>
        </select></label>
      </div>
      <div class="cartography-body">
        <div class="cartography-map">
          <div class="cartography-camera">
            <button type="button" data-galaxy-camera="out" aria-label="Zoom out">−</button>
            <button type="button" data-galaxy-camera="in" aria-label="Zoom in">+</button>
            <button type="button" data-galaxy-camera="fit">Fit galaxy</button>
          </div>
          <svg viewBox="0 0 1120 660" tabindex="0" aria-label="Galaxy chart. Arrow keys pan, plus and minus zoom. Enter selects the focused star."></svg>
          <p class="cartography-hint">Drag to pan · Scroll or pinch to zoom</p>
        </div>
        <aside class="cartography-brief" aria-label="System and route details">
          <div data-galaxy-detail></div>
          <div class="cartography-results">
            <label>Systems matching filters<select size="5" data-galaxy-results aria-label="Systems matching filters"></select></label>
          </div>
        </aside>
      </div>
      <div class="cartography-legend" data-galaxy-legend></div>
      <p class="cartography-announcement" data-galaxy-announcement role="status"></p>
    </section>`;

  function create({ systems, links, state, jump, readRoute = () => null, writeRoute = () => {} }) {
    const points = positions(systems);
    const resources = [...new Set(systems.flatMap((system) => system.resources))].sort();
    let selected,
      destination = null,
      expected = null,
      host,
      svg,
      view,
      camera,
      status,
      latestDestination,
      fitBox;
    let markers, edges, liveLeg, previousKey, resizeObserver;
    const filters = { search: '', resource: '', station: '', overlay: 'faction' };
    const pointers = new Map();
    let waypoints = [], pendingStops = [];
    let gesture,
      suppressClick = false;

    function persist() {
      writeRoute({selected: selected ?? state().loc, waypoints: [...waypoints], destination, expected, pendingStops: [...pendingStops]});
    }
    function restore() {
      const saved = normaliseItinerary(readRoute(), systems.length);
      selected = saved.selected ?? state().loc;
      waypoints = saved.waypoints;
      destination = saved.destination;
      expected = saved.expected;
      pendingStops = saved.pendingStops;
      latestDestination = undefined;
      status = destination === null ? '' : 'Saved route restored.';
      previousKey = null;
    }
    restore();

    function activeRoute() {
      const current = state();
      const start = current.travel?.dest ?? current.loc;
      const goal =
        destination ??
        (selected === current.loc && current.travel ? current.travel.dest : selected) ??
        current.loc;
      const route = routeThrough(links, start, destination === null ? [...waypoints, goal] : pendingStops);
      return current.travel && route.length ? [current.loc, ...route] : route;
    }

    function cancel(message) {
      destination = expected = null;
      pendingStops = [];
      status = message;
      persist();
    }

    function advance() {
      if (destination === null) return;
      const current = state();
      if (current.travel?.dest === expected) return;

      if (current.travel || (expected !== null && current.loc !== expected))
        return cancel('Route interrupted. Replot before resuming.');
      if (current.docked || current.busy)
        return cancel('Route paused by another operation. Replot when clear.');
      while (pendingStops[0] === current.loc) pendingStops.shift();
      if (!pendingStops.length) {
        waypoints = [];
        return cancel('Route complete.');
      }
      const next = shortestRoute(links, current.loc, pendingStops[0])[1];
      if (next === undefined || !jump(next))
        return cancel('Next jump unavailable. Replot before resuming.');
      expected = next;
      persist();
    }

    function open(id) {
      if (!systems[id]) return;
      selected = latestDestination = id;
      persist();
      if (host?.isConnected) {
        centre(id, true);
        refresh();
      }
    }

    function starMarkup() {
      return points
        .map(([x, y], id) => {
          const system = systems[id];
          return `<g class="chart-star" data-galaxy-id="${id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="${escape(system.name)}">
          <title>${escape(system.name)}</title>
          <circle r="13" fill="transparent"/>
          <circle class="chart-halo" r="10"/>
          <path class="chart-survey" d="M-10 0A10 10 0 0 1 0-10M10 0A10 10 0 0 1 0 10"/>
          <circle class="chart-dot" r="${id < 7 ? 4.3 : 3}"/>
          <text x="0" y="21" text-anchor="middle">${escape(system.name)}</text>
        </g>`;
        })
        .join('');
    }

    function background() {
      const glints = Array.from({ length: 230 }, (_, i) => {
        const x = (i * 337.73) % width,
          y = (i * 147.83 + i * i * 17.11) % height;
        return `<circle cx="${x}" cy="${y}" r="${i % 9 === 0 ? 1.6 : 0.8}" opacity="${0.1 + (i % 11) * 0.036}"/>`;
      }).join('');
      return `<defs>
        <radialGradient id="chart-a"><stop stop-color="#23638c" stop-opacity=".44"/><stop offset="1" stop-color="#23638c" stop-opacity="0"/></radialGradient>
        <radialGradient id="chart-b"><stop stop-color="#705a9e" stop-opacity=".43"/><stop offset="1" stop-color="#705a9e" stop-opacity="0"/></radialGradient>
        <radialGradient id="chart-c"><stop stop-color="#5d3c71" stop-opacity=".4"/><stop offset="1" stop-color="#5d3c71" stop-opacity="0"/></radialGradient>
        <pattern id="chart-grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 48V0H48" fill="none" stroke="#6884a9" opacity=".12"/><circle cx="1" cy="1" r="1.2" fill="#89a7b6" opacity=".24"/></pattern>
      </defs>
      <g aria-hidden="true">
        <rect x="-1000" y="-700" width="3120" height="2060" fill="#070c18"/>
        <ellipse cx="376" cy="291" rx="440" ry="174" transform="rotate(-23 376 291)" fill="url(#chart-a)"/>
        <ellipse cx="641" cy="306" rx="414" ry="155" transform="rotate(24 641 306)" fill="url(#chart-b)"/>
        <ellipse cx="945" cy="318" rx="337" ry="145" transform="rotate(-16 945 318)" fill="url(#chart-c)"/>
        <rect width="1120" height="660" fill="url(#chart-grid)"/>
        <g fill="#bed4ff">${glints}</g>
      </g>`;
    }

    function factionLayer() {
      return regions
        .map(([x, y], i) => {
          const system = systems.find((sys) => sys.region === i);
          return `<ellipse cx="${x}" cy="${y}" rx="${i === 4 ? 74 : 146}" ry="${i === 4 ? 65 : 113}" transform="rotate(${i % 2 ? -18 : 13} ${x} ${y})" style="--territory:${colors[Math.min(i, 3)]};--safety:${colors[Math.min(i, 2)]}"/>
        <text x="${x}" y="${y + 139}" text-anchor="middle">${escape(system.regionName.toUpperCase())}</text>
        <text class="chart-faction-label" x="${x}" y="${y + 156}" text-anchor="middle">${escape(system.faction)}</text>`;
        })
        .join('');
    }

    function cameraDraw() {
      svg.setAttribute('viewBox', [camera.x, camera.y, camera.w, camera.h].join(' '));
      svg.classList.toggle('chart-close', camera.w < fitBox.w * 0.63);
    }

    function screenPoint(clientX, clientY) {
      const p = svg.createSVGPoint();
      p.x = clientX;
      p.y = clientY;
      return p.matrixTransform(svg.getScreenCTM().inverse());
    }

    function pan(dx, dy) {
      camera.x = Math.max(-width, Math.min(width * 1.2, camera.x + dx));
      camera.y = Math.max(-height, Math.min(height * 1.2, camera.y + dy));
      cameraDraw();
    }

    function zoom(factor, x, y) {
      const w = Math.max(fitBox.w * 0.17, Math.min(fitBox.w * 2, camera.w / factor));
      const scale = w / camera.w;
      camera = { w, h: camera.h * scale, x: x - (x - camera.x) * scale, y: y - (y - camera.y) * scale };
      cameraDraw();
    }

    function cameraBase() {
      const rect = svg.getBoundingClientRect();
      const ratio = rect.width / Math.max(1, rect.height) || width / height;
      const h = Math.max(height, width / ratio);
      const w = h * ratio;
      return { w, h, x: (width - w) / 2, y: (height - h) / 2 };
    }

    function fit() {
      fitBox = cameraBase();
      camera = { ...fitBox };
      cameraDraw();
    }

    function centre(id, close = false) {
      if (!camera) return;
      const [x, y] = points[id];
      if (close && camera.w > fitBox.w * 0.55) zoom(2, x, y);
      camera.x = x - camera.w / 2;
      camera.y = y - camera.h / 2;
      cameraDraw();
    }

    function matches(system, id, current) {
      const query = filters.search.trim().toLowerCase();
      if (
        query &&
        ![system.name, system.station, system.regionName, system.faction].some((s) =>
          s.toLowerCase().includes(query),
        )
      )
        return false;
      if (filters.resource && !system.resources.includes(filters.resource)) return false;
      if ((filters.station === 'named' && id >= 7) || (filters.station === 'exchange' && id < 7))
        return false;
      return filters.station !== 'owned' || current.facilities.has(id);
    }

    function refresh() {
      if (!host?.isConnected) return;
      const current = state();
      selected ??= current.loc;
      const target = systems[selected];
      const route = activeRoute();
      const filtered = systems.map((system, id) => matches(system, id, current));
      const key = JSON.stringify([
        selected,
        destination,
        current.loc,
        current.busy,
        current.docked,
        route,
        filtered,
        [...current.explored],
        filters.overlay,
        status,
        current.travel?.dest,
      ]);
      if (key === previousKey) return;
      previousKey = key;
      view.summary.textContent = `${systems.length} systems · ${links.length} jump lanes`;
      view.overlay.value = filters.overlay;
      svg.dataset.overlay = filters.overlay;
      markers.forEach((marker, id) => {
        marker.classList.toggle(
          'chart-filtered',
          !filtered[id] && id !== current.loc && id !== selected && !route.includes(id),
        );
        marker.classList.toggle('chart-player', id === current.loc);
        marker.classList.toggle('chart-selected', id === selected);
        marker.classList.toggle('chart-route-node', route.includes(id));
        marker.classList.toggle('chart-explored', current.explored.has(id));
        marker.style.setProperty(
          '--star-color',
          filters.overlay === 'none'
            ? '#a2c8ec'
            : colors[
                filters.overlay === 'security'
                  ? systems[id].security >= 0.5
                    ? 0
                    : systems[id].security > 0
                      ? 1
                      : 2
                  : Math.min(systems[id].region, 3)
              ],
        );
        marker.setAttribute(
          'tabindex',
          filtered[id] || id === selected || id === current.loc ? '0' : '-1',
        );
        marker.setAttribute('aria-pressed', String(id === selected));
      });
      const path = route.map((id, i) => `${i ? 'L' : 'M'}${points[id].join(' ')}`).join(' ');
      edges.setAttribute('d', path);
      liveLeg.setAttribute(
        'd',
        current.travel
          ? `M${points[current.loc].join(' ')} L${points[current.travel.dest].join(' ')}`
          : '',
      );
      const results = systems
        .map((system, id) =>
          filtered[id]
            ? `<option value="${id}">${escape(system.name)}${id === current.loc ? ' • You are here' : ''}</option>`
            : '',
        )
        .join('');
      if (view.results.dataset.options !== results) {
        view.results.innerHTML = results;
        view.results.dataset.options = results;
      }
      view.results.value = String(selected);
      const jumps = Math.max(0, route.length - 1);
      const surveying = current.explored.has(selected);
      const engaged = destination !== null;
      const action = engaged
        ? `<button type="button" data-galaxy-route="cancel">Cancel remaining jumps</button>`
        : jumps
          ? `<button type="button" data-galaxy-route="start" ${current.docked || current.busy ? 'disabled' : ''}>${jumps === 1 ? 'Jump to system' : 'Engage route'}</button>`
          : '';
      const stopControls = engaged ? '' :
        '<p>Intermediate stops: ' + (waypoints.map(id => escape(systems[id].name)).join(' → ') || 'None') + '</p>' +
        '<button type="button" data-galaxy-route="waypoint" ' +
        (waypoints.length >= 6 || waypoints.includes(selected) || selected === current.loc ? 'disabled' : '') +
        '>Add selected stop</button>' +
        (waypoints.length ? '<button type="button" data-galaxy-route="clear">Clear stops</button>' : '');
      const detail = `<small>${escape(target.regionName.toUpperCase())}</small>
        <h3>${escape(target.name)}</h3>
        <dl><div><dt>Security</dt><dd>${target.security.toFixed(1)}</dd></div>
        <div><dt>Territory</dt><dd>${escape(target.faction)}</dd></div>
        <div><dt>Station</dt><dd>${escape(target.station)}</dd></div>
        <div><dt>Survey</dt><dd>${surveying ? 'Survey recorded' : 'No survey recorded'}</dd></div>
        <div><dt>Asteroid belts</dt><dd>${escape(target.resources.join(' · '))}</dd></div></dl>
        <h4>${engaged ? 'Active route' : 'Flight plan'}</h4>
        <p>${jumps ? `${jumps} jump${jumps === 1 ? '' : 's'} · ${jumps * 12}s nominal transit` : 'No jumps to this system'}</p>
        ${
          jumps
            ? `<ol>${route
                .slice(1)
                .map(
                  (id) =>
                    `<li>${escape(systems[id].name)}${current.travel?.dest === id ? ' · in transit' : ''}</li>`,
                )
                .join('')}</ol>`
            : ''
        }
        ${current.docked && jumps ? '<p>Undock before engaging a route.</p>' : ''}${stopControls}${action}`;
      if (view.detail.dataset.content !== detail) {
        const focus = view.detail.contains(document.activeElement)
          ? document.activeElement.dataset.galaxyRoute
          : null;
        view.detail.innerHTML = detail;
        view.detail.dataset.content = detail;
        if (focus) view.detail.querySelector('button')?.focus({ preventScroll: true });
      }
      const security = filters.overlay === 'security';
      const factions = [...new Set(systems.map((system) => system.faction))];
      view.legend.innerHTML = [
        `<span><i class="chart-legend-player"></i> Current system</span>`,
        `<span><i class="chart-legend-survey"></i> Survey recorded</span>`,
        ...(security
          ? ['High security', 'Low security', 'Unsecured']
          : filters.overlay === 'faction'
            ? factions
            : []
        ).map((name, i) => `<span><i style="--legend-color:${colors[i]}"></i> ${escape(name)}</span>`),
      ].join('');
      view.announcement.textContent = status || '';
    }

    function bind() {
      host.addEventListener('input', (event) => {
        if (!event.target.matches('[data-galaxy-search]')) return;
        filters.search = event.target.value;
        refresh();
      });
      view.search.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        const first = view.results.options[0];
        if (first) {
          selected = Number(first.value);
          persist();
          centre(selected, true);
          refresh();
        }
      });
      host.addEventListener('change', (event) => {
        for (const key of ['resource', 'station', 'overlay']) {
          if (event.target === view[key]) {
            filters[key] = event.target.value;
            refresh();
            return;
          }
        }
        if (event.target === view.results && view.results.value !== '') {
          selected = Number(view.results.value);
          persist();
          centre(selected, true);
          refresh();
        }
      });
      host.addEventListener('click', (event) => {
        const action = event.target.closest('[data-galaxy-camera]')?.dataset.galaxyCamera;
        if (action === 'fit') fit();
        else if (action)
          zoom(action === 'in' ? 1.25 : 0.8, camera.x + camera.w / 2, camera.y + camera.h / 2);
        const route = event.target.closest('[data-galaxy-route]')?.dataset.galaxyRoute;
        if (route === 'cancel') {
          cancel('Remaining jumps cancelled.');
          refresh();
        }
        if (route === 'waypoint' && destination === null && selected !== state().loc && waypoints.length < 6 && !waypoints.includes(selected)) {
          waypoints.push(selected);
          persist();
          refresh();
        }
        if (route === 'clear' && destination === null) { waypoints = []; persist(); refresh(); }
        if (route === 'start' && selected !== undefined && !state().docked && !state().busy && activeRoute().length > 1) {
          destination = selected;
          pendingStops = [...waypoints, selected];
          expected = null;
          status = 'Route engaged.';
          advance();
          refresh();
        }
        const star = event.target.closest('[data-galaxy-id]');
        if (star && !suppressClick) {
          selected = Number(star.dataset.galaxyId);
          persist();
          refresh();
        }
      });
      svg.addEventListener(
        'wheel',
        (event) => {
          event.preventDefault();
          const point = screenPoint(event.clientX, event.clientY);
          zoom(Math.exp(Math.max(-120, Math.min(120, -event.deltaY)) * 0.003), point.x, point.y);
        },
        { passive: false },
      );
      svg.addEventListener('keydown', (event) => {
        const star = event.target.closest('[data-galaxy-id]');
        const shifts = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        if (star && ['Enter', ' '].includes(event.key)) {
          selected = Number(star.dataset.galaxyId);
          persist();
          refresh();
        } else if (shifts[event.key])
          pan(shifts[event.key][0] * camera.w * 0.07, shifts[event.key][1] * camera.h * 0.07);
        else if (['-', '=', '+'].includes(event.key))
          zoom(event.key === '-' ? 0.8 : 1.25, camera.x + camera.w / 2, camera.y + camera.h / 2);
        else return;
        event.preventDefault();
      });
      function sample() {
        const [a, b] = pointers.values();
        if (!b) return { ...a, length: 0 };
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, length: Math.hypot(a.x - b.x, a.y - b.y) };
      }
      svg.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size === 1) suppressClick = false;
        gesture = sample();
        if (pointers.size > 1) suppressClick = true;
      });
      svg.addEventListener('pointermove', (event) => {
        if (!pointers.has(event.pointerId)) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        const next = sample();
        if (!suppressClick && Math.hypot(next.x - gesture.x, next.y - gesture.y) < 5) return;
        suppressClick = true;
        if (!svg.hasPointerCapture(event.pointerId)) svg.setPointerCapture(event.pointerId);
        const a = screenPoint(gesture.x, gesture.y),
          b = screenPoint(next.x, next.y);
        pan(a.x - b.x, a.y - b.y);
        if (next.length > 0 && gesture.length > 0) zoom(next.length / gesture.length, a.x, a.y);
        gesture = next;
      });
      const release = (event) => {
        pointers.delete(event.pointerId);
        gesture = pointers.size ? sample() : null;
        if (!pointers.size)
          setTimeout(() => {
            if (!pointers.size) suppressClick = false;
          }, 0);
      };
      svg.addEventListener('pointerup', release);
      svg.addEventListener('pointercancel', release);
      svg.addEventListener('pointerleave', (event) => {
        if (!svg.hasPointerCapture(event.pointerId) && pointers.has(event.pointerId)) release(event);
      });
    }

    function mount(container) {
      const next = container.querySelector('.cartography');
      if (!next) return;
      if (next !== host) {
        host = next;
        previousKey = null;
        pointers.clear();
        svg = host.querySelector('svg');
        view = Object.fromEntries(
          [
            'summary',
            'search',
            'resource',
            'station',
            'overlay',
            'results',
            'detail',
            'legend',
            'announcement',
          ].map((key) => [key, host.querySelector(`[data-galaxy-${key}]`)]),
        );
        view.resource.insertAdjacentHTML(
          'beforeend',
          resources.map((s) => `<option>${escape(s)}</option>`).join(''),
        );
        for (const key of Object.keys(filters)) view[key].value = filters[key];
        const lanes = links
          .map(([a, b]) => `M${points[a].join(' ')} L${points[b].join(' ')}`)
          .join(' ');
        svg.innerHTML =
          background() +
          `<g class="chart-territory" aria-hidden="true">${factionLayer()}</g><path class="chart-lanes" d="${lanes}"/><path class="chart-route-line"/><path class="chart-live-line"/>` +
          starMarkup();
        markers = [...svg.querySelectorAll('.chart-star')];
        edges = svg.querySelector('.chart-route-line');
        liveLeg = svg.querySelector('.chart-live-line');
        fit();
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(() => {
          if (!host?.isConnected) return;
          const bounds = cameraBase();
          if (Math.abs(bounds.w - fitBox.w) < 0.1 && Math.abs(bounds.h - fitBox.h) < 0.1) return;
          const zoom = camera.w / fitBox.w;
          const centreX = camera.x + camera.w / 2;
          const centreY = camera.y + camera.h / 2;
          fitBox = bounds;
          const w = bounds.w * zoom,
            h = bounds.h * zoom;
          camera = { w, h, x: centreX - w / 2, y: centreY - h / 2 };
          cameraDraw();
        });
        resizeObserver.observe(svg);
        if (latestDestination !== undefined) {
          centre(latestDestination, true);
          latestDestination = undefined;
        }
        bind();
      }
      refresh();
    }
    return { mount, advance, open, cancel, restore };
  }
  globalThis.FrontierGalaxy = { markup, create, shortestRoute, routeThrough, positions, normaliseItinerary };
})();
