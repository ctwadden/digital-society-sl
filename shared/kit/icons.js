/* Journey art kit · stop-type icons for pages that build HTML in script.
   Same drawings as icons/*.svg and icons/sprite.svg (from the journey map).
   JKIcons.svg('lab') returns an aria-hidden inline SVG string.
   JKIcons.badge('lab', true) returns a coloured badge with its label. */
(function () {
  'use strict';
  const ICONS = {
    watch: ['Watch', 'M5 3v18l15-9z'],
    learn: ['Learn', 'M12 6c-3-3-7-3-10-2v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15'],
    lab: ['Lab', 'M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8'],
    game: ['Game', 'M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1M18 10h.1'],
    check: ['Check', 'M4 9a8.5 8.5 0 1 1 1 9M4 4v6h6m-2 3 3 3 5-6'],
    write: ['Write', 'm4 16-1 5 5-1L21 7l-4-4zM14 6l4 4M13 21h8'],
    case: ['Case', 'M3 6h7l2 3h9v11H3zM3 6V4h7l2 2h8v3'],
    show: ['Show it', 'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0']
  };
  const svg = name => '<svg class="jk-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ICONS[name][1] + '"/></svg>';
  const badge = (name, withLabel) => '<span class="jk-badge ' + name + (withLabel ? ' with-label">' + svg(name) + ICONS[name][0] : '" role="img" aria-label="' + ICONS[name][0] + '">' + svg(name)) + '</span>';
  globalThis.JKIcons = { names: Object.keys(ICONS), svg, badge };
})();
