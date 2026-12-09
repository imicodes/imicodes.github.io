(() => {
  'use strict';
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char],
    );
  function list(title, items, empty) {
    return (
      '<section class="panel"><h3>' +
      title +
      '</h3>' +
      (items.length
        ? '<dl>' +
          items
            .map(
              ([name, value]) =>
                '<div><dt>' +
                escape(name) +
                '</dt>' +
                (value == null ? '' : '<dd>' + escape(value) + '</dd>') +
                '</div>',
            )
            .join('') +
          '</dl>'
        : '<p>' + empty + '</p>') +
      '</section>'
    );
  }
  function render(data) {
    const metrics = [
      ['Empire wealth', data.wealth + ' CR'],
      ['Liquid credits', data.liquid + ' CR'],
      ['Victory record', data.victories],
      ['Missions completed', data.missions],
    ];
    const goals = data.goals.length
      ? data.goals
      : [['Establish a permanent presence', 'Build an outpost or claim a system through Operations.']];
    return (
      '<section class="quarter-deck"><div class="panel quarter-title"><small>' +
      escape(data.location) +
      '</small><h2>Commander’s quarters</h2><p>Flagship · ' +
      escape(data.commander) +
      ' <span>Fleet pilots · ' +
      escape(data.pilots) +
      '</span></p></div>' +
      '<div class="quarter-metrics">' +
      metrics
        .map(
          ([label, value]) =>
            '<article><small>' + label + '</small><strong>' + escape(value) + '</strong></article>',
        )
        .join('') +
      '</div>' +
      '<section class="panel"><h3>Achievement display</h3>' +
      (data.completed.length
        ? '<ul class="quarter-medals">' +
          data.completed
            .map(
              (label, i) =>
                '<li><span aria-hidden="true">' +
                ['✧', '◇', '✦'][i % 3] +
                '</span>' +
                escape(label) +
                '</li>',
            )
            .join('') +
          '</ul>'
        : '<p>Complete Flight Academy milestones to fill your display.</p>') +
      '</section>' +
      '<div class="quarter-lists">' +
      list('Fleet registry', data.fleet, 'No ships registered.') +
      list('Owned infrastructure', data.infrastructure, 'No installations claimed.') +
      list('Active operations', data.operations, 'No operations in progress.') +
      list('Long-term objectives', goals, '') +
      '</div></section>'
    );
  }
  window.FrontierQuarters = { render };
})();
