/**
 * Tiện ích hình học SVG và vẽ/highlight dây dẫn dùng chung giữa các module.
 */
(function (global) {
  function clientToSvgPoint(svg, clientX, clientY) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  }

  function getSvgPoint(svg, evt) {
    const clientX = (evt.touches && evt.touches.length) ? evt.touches[0].clientX : evt.clientX;
    const clientY = (evt.touches && evt.touches.length) ? evt.touches[0].clientY : evt.clientY;
    return clientToSvgPoint(svg, clientX, clientY);
  }

  function buildRoundedPolyline(pts, radius = 18) {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];

      const v1x = p0.x - p1.x, v1y = p0.y - p1.y;
      const v2x = p2.x - p1.x, v2y = p2.y - p1.y;
      const len1 = Math.hypot(v1x, v1y);
      const len2 = Math.hypot(v2x, v2y);
      const r = Math.min(radius, len1 / 2, len2 / 2);

      const startX = p1.x + (v1x / len1) * r;
      const startY = p1.y + (v1y / len1) * r;
      const endX = p1.x + (v2x / len2) * r;
      const endY = p1.y + (v2y / len2) * r;

      d += ` L ${startX} ${startY} Q ${p1.x} ${p1.y} ${endX} ${endY}`;
    }
    const last = pts[pts.length - 1];
    d += ` L ${last.x} ${last.y}`;
    return d;
  }

  function computeWirePath(t1, t2, wireIndex = 0, options = {}) {
    const lane = wireIndex % 5;

    if (t1.side === 'bottom' && t2.side === 'bottom') {
      const dx = Math.abs(t2.x - t1.x);
      const sag = Math.min(185, 62 + dx * 0.14 + lane * 14);
      return `M ${t1.x} ${t1.y} C ${t1.x} ${t1.y + sag}, ${t2.x} ${t2.y + sag}, ${t2.x} ${t2.y}`;
    }

    if (t1.side === 'top' && t2.side === 'top') {
      const arch = 44 + lane * 10;
      return `M ${t1.x} ${t1.y} C ${t1.x} ${t1.y - arch}, ${t2.x} ${t2.y - arch}, ${t2.x} ${t2.y}`;
    }

    const isT1Bottom = t1.side === 'bottom';
    const b = isT1Bottom ? t1 : t2;
    const t = isT1Bottom ? t2 : t1;

    const yBottom = (options.yBottomBase ?? 382) + lane * 16;
    const yTop = (options.yTopBase ?? 74) + (wireIndex % 3) * 11;
    let xChannel = (options.xChannelLeft ?? 542) + (wireIndex % 3) * 10;
    if (b.x > (options.xChannelSplit ?? 740)) {
      xChannel = (options.xChannelRight ?? 752) + (wireIndex % 3) * 10;
    }

    const waypoints = [
      { x: b.x, y: b.y },
      { x: b.x, y: yBottom },
      { x: xChannel, y: yBottom },
      { x: xChannel, y: yTop },
      { x: t.x, y: yTop },
      { x: t.x, y: t.y }
    ];

    if (!isT1Bottom) waypoints.reverse();
    return buildRoundedPolyline(waypoints, 16);
  }

  /**
   * Toggle class nổi bật trực tiếp trên <path> (không xóa/vẽ lại wiresLayer).
   */
  function highlightWireById(layerId, wireId) {
    const selector = `#${layerId} .wire-main`;
    document.querySelectorAll(selector).forEach(el => {
      const isMatch = wireId !== null && el.getAttribute('data-wire-id') === String(wireId);
      el.classList.toggle('wire-highlighted', isMatch);
    });
  }

  global.SimSvgWiring = {
    clientToSvgPoint,
    getSvgPoint,
    buildRoundedPolyline,
    computeWirePath,
    highlightWireById
  };
})(window);
