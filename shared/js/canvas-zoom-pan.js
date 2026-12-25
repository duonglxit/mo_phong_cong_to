/**
 * Bộ điều khiển zoom, pan (chuột/cảm ứng 1 ngón), pinch-to-zoom (2 ngón quanh trung điểm)
 * và chế độ toàn màn hình (100dvh) dùng chung cho bảng mô phỏng SVG.
 */
(function (global) {
  function createController(config) {
    const {
      svgId = 'simSvg',
      boardId = 'boardContainer',
      fullscreenBarId = 'fullscreenBar',
      fullscreenTextId = 'btnFullscreenText',
      zoomResetBtnId = 'btnZoomReset',
      view,
      minZoom = 1,
      maxZoom = 2.8,
      onPointerMove,
      onEmptyClick,
      onEscape,
      onSound
    } = config;

    let isFullscreen = false;

    function getSvg() {
      return document.getElementById(svgId);
    }

    function applyBoardViewBox() {
      const svg = getSvg();
      if (!svg) return;
      view.x = Math.max(-120, Math.min(view.baseW - view.w + 120, view.x));
      view.y = Math.max(-80, Math.min(view.baseH - view.h + 80, view.y));
      svg.setAttribute('viewBox', `${view.x.toFixed(1)} ${view.y.toFixed(1)} ${view.w.toFixed(1)} ${view.h.toFixed(1)}`);

      const zoomBtn = document.getElementById(zoomResetBtnId);
      if (zoomBtn) zoomBtn.textContent = `${Math.round(view.zoom * 100)}%`;
    }

    function zoomBoard(delta, focalSvgX = null, focalSvgY = null) {
      const newZoom = Math.max(minZoom, Math.min(maxZoom, view.zoom + delta));
      if (Math.abs(newZoom - view.zoom) < 0.0001) return;

      const fx = focalSvgX !== null ? focalSvgX : (view.x + view.w / 2);
      const fy = focalSvgY !== null ? focalSvgY : (view.y + view.h / 2);

      const newW = view.baseW / newZoom;
      const newH = view.baseH / newZoom;

      view.x = fx - ((fx - view.x) / view.w) * newW;
      view.y = fy - ((fy - view.y) / view.h) * newH;
      view.w = newW;
      view.h = newH;
      view.zoom = newZoom;

      if (view.zoom <= 1.01) {
        view.x = 0; view.y = 0; view.w = view.baseW; view.h = view.baseH; view.zoom = 1;
      }
      applyBoardViewBox();
    }

    function resetBoardView() {
      view.x = 0; view.y = 0; view.w = view.baseW; view.h = view.baseH; view.zoom = 1;
      applyBoardViewBox();
      if (onSound) onSound('click');
    }

    function toggleFullscreen() {
      isFullscreen = !isFullscreen;
      const board = document.getElementById(boardId);
      const fsBar = document.getElementById(fullscreenBarId);
      const fsText = document.getElementById(fullscreenTextId);

      if (board && fsBar) {
        if (isFullscreen) {
          board.classList.add('board-fullscreen');
          fsBar.classList.remove('hidden');
          if (fsText) fsText.textContent = 'Thu gọn';
          document.body.style.overflow = 'hidden';
        } else {
          board.classList.remove('board-fullscreen');
          fsBar.classList.add('hidden');
          if (fsText) fsText.textContent = 'Toàn màn hình';
          document.body.style.overflow = '';
        }
      }
      if (onSound) onSound('click');
      return isFullscreen;
    }

    function bindEvents() {
      const svg = getSvg();
      if (!svg) return;

      let isPanning = false;
      let panStartClient = null;
      let panStartView = null;
      let pinchStartDist = null;
      let pinchStartZoom = 1;

      svg.addEventListener('mousemove', (e) => {
        if (onPointerMove) onPointerMove(e, svg);

        if (isPanning && panStartClient) {
          const dxPx = e.clientX - panStartClient.x;
          const dyPx = e.clientY - panStartClient.y;
          if (Math.hypot(dxPx, dyPx) > 6) {
            svg.dataset.justDragged = '1';
          }
          const rect = svg.getBoundingClientRect();
          const scaleX = view.w / rect.width;
          const scaleY = view.h / rect.height;
          view.x = panStartView.x - dxPx * scaleX;
          view.y = panStartView.y - dyPx * scaleY;
          applyBoardViewBox();
        }
      });

      svg.addEventListener('mousedown', (e) => {
        if (view.zoom <= 1) return;
        isPanning = true;
        panStartClient = { x: e.clientX, y: e.clientY };
        panStartView = { x: view.x, y: view.y };
        svg.classList.add('is-panning');
      });

      global.addEventListener('mouseup', () => {
        if (isPanning) {
          isPanning = false;
          svg.classList.remove('is-panning');
          setTimeout(() => { delete svg.dataset.justDragged; }, 60);
        }
      });

      global.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        if (onEscape && onEscape()) return;
        if (isFullscreen) toggleFullscreen();
      });

      svg.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          isPanning = false;
          const t1 = e.touches[0], t2 = e.touches[1];
          pinchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          pinchStartZoom = view.zoom;
        } else if (e.touches.length === 1 && view.zoom > 1) {
          isPanning = true;
          panStartClient = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          panStartView = { x: view.x, y: view.y };
        }
      }, { passive: true });

      svg.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && pinchStartDist) {
          e.preventDefault();
          const t1 = e.touches[0], t2 = e.touches[1];
          const currDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          const ratio = currDist / pinchStartDist;
          const targetZoom = Math.max(minZoom, Math.min(maxZoom, pinchStartZoom * ratio));
          const midClientX = (t1.clientX + t2.clientX) / 2;
          const midClientY = (t1.clientY + t2.clientY) / 2;
          const focal = global.SimSvgWiring.clientToSvgPoint(svg, midClientX, midClientY);
          zoomBoard(targetZoom - view.zoom, focal.x, focal.y);
        } else if (e.touches.length === 1 && isPanning && panStartClient) {
          const dxPx = e.touches[0].clientX - panStartClient.x;
          const dyPx = e.touches[0].clientY - panStartClient.y;
          if (Math.hypot(dxPx, dyPx) > 8) {
            e.preventDefault();
            svg.dataset.justDragged = '1';
            const rect = svg.getBoundingClientRect();
            const scaleX = view.w / rect.width;
            const scaleY = view.h / rect.height;
            view.x = panStartView.x - dxPx * scaleX;
            view.y = panStartView.y - dyPx * scaleY;
            applyBoardViewBox();
          }
        }
      }, { passive: false });

      svg.addEventListener('touchend', () => {
        isPanning = false;
        pinchStartDist = null;
        setTimeout(() => { delete svg.dataset.justDragged; }, 80);
      });

      svg.addEventListener('click', () => {
        if (svg.dataset.justDragged) return;
        if (onEmptyClick) onEmptyClick();
      });
    }

    return {
      zoomBoard,
      resetBoardView,
      toggleFullscreen,
      applyBoardViewBox,
      bindEvents,
      isFullscreen: () => isFullscreen
    };
  }

  global.SimCanvasView = { createController };
})(window);
