/**
 * Quản lý chế độ Sáng / Tối dùng chung cho toàn bộ các trang mô phỏng.
 * Đặt thẻ <script> trong <head> để áp dụng data-theme trước khi vẽ giao diện (tránh nháy màu).
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'sim-theme';
  const DARK = 'dark';
  const LIGHT = 'light';

  function getSystemTheme() {
    try {
      if (typeof global.matchMedia === 'function') {
        return global.matchMedia('(prefers-color-scheme: light)').matches ? LIGHT : DARK;
      }
    } catch (e) {
      // Bỏ qua nếu môi trường không hỗ trợ matchMedia
    }
    return DARK;
  }

  function safeRead() {
    try {
      const saved = global.localStorage.getItem(STORAGE_KEY);
      if (saved === LIGHT || saved === DARK) return saved;
    } catch (e) {
      // Bỏ qua nếu trình duyệt chặn localStorage (ví dụ một số cấu hình file://)
    }
    return null;
  }

  function safeWrite(theme) {
    try {
      global.localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Bỏ qua nếu trình duyệt chặn localStorage (ví dụ một số cấu hình file://)
    }
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === LIGHT ? LIGHT : DARK;
  }

  function updateButtons(theme) {
    const isLight = theme === LIGHT;
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', isLight ? 'true' : 'false');
      btn.setAttribute('title', isLight ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng');

      const iconSun = btn.querySelector('[data-theme-icon="sun"]');
      const iconMoon = btn.querySelector('[data-theme-icon="moon"]');
      const label = btn.querySelector('[data-theme-label]');

      // Khi đang Tối: hiện icon Mặt trời + nhãn "Sáng" (hành động khi bấm)
      // Khi đang Sáng: hiện icon Mặt trăng + nhãn "Tối"
      if (iconSun) iconSun.classList.toggle('hidden', isLight);
      if (iconMoon) iconMoon.classList.toggle('hidden', !isLight);
      if (label) label.textContent = isLight ? 'Tối' : 'Sáng';
    });
  }

  function applyTheme(theme, persist) {
    const next = theme === LIGHT ? LIGHT : DARK;
    document.documentElement.setAttribute('data-theme', next);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', next === LIGHT ? '#f1f5f9' : '#0f172a');
    }
    if (persist) safeWrite(next);
    updateButtons(next);

    if (typeof global.CustomEvent === 'function') {
      global.dispatchEvent(new global.CustomEvent('sim-theme-change', { detail: { theme: next } }));
    }
    return next;
  }

  function toggle() {
    return applyTheme(getTheme() === LIGHT ? DARK : LIGHT, true);
  }

  // Áp dụng ngay khi nạp script trong <head>: ưu tiên lựa chọn đã lưu, nếu chưa có thì theo hệ thống
  const initialTheme = safeRead() || getSystemTheme();
  applyTheme(initialTheme, false);

  // Đồng bộ nút sau khi DOM sẵn sàng
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => updateButtons(getTheme()));
  } else {
    updateButtons(getTheme());
  }

  // Tự động cập nhật theo cài đặt trình duyệt/máy tính nếu người dùng chưa tự chọn thủ công
  try {
    if (typeof global.matchMedia === 'function') {
      const mql = global.matchMedia('(prefers-color-scheme: light)');
      const onSystemChange = (e) => {
        if (safeRead() === null) {
          applyTheme(e.matches ? LIGHT : DARK, false);
        }
      };
      if (typeof mql.addEventListener === 'function') {
        mql.addEventListener('change', onSystemChange);
      } else if (typeof mql.addListener === 'function') {
        mql.addListener(onSystemChange);
      }
    }
  } catch (e) {
    // Bỏ qua nếu không đăng ký được listener hệ thống
  }

  // Đồng bộ giữa nhiều tab đang mở
  global.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      applyTheme(e.newValue === LIGHT || e.newValue === DARK ? e.newValue : getSystemTheme(), false);
    }
  });

  global.SimTheme = {
    getTheme,
    getSystemTheme,
    setTheme: (theme) => applyTheme(theme, true),
    toggle,
    isLight: () => getTheme() === LIGHT
  };
})(window);
