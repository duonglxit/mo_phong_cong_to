/**
 * Bộ tổng hợp âm thanh Web Audio API và thông báo toast nội bộ (không dùng alert/confirm).
 */
(function (global) {
  function createSoundPlayer(isEnabledFn) {
    let audioCtx = null;

    function getAudioCtx() {
      if (!isEnabledFn()) return null;
      try {
        if (!audioCtx) {
          const AudioContextClass = global.AudioContext || global.webkitAudioContext;
          if (!AudioContextClass) return null;
          audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        return audioCtx;
      } catch (e) {
        return null;
      }
    }

    return function playSound(type) {
      const ctx = getAudioCtx();
      if (!ctx) return;

      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (type === 'click') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(180, now + 0.05);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.06);
        } else if (type === 'switch') {
          osc.type = 'square';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(55, now + 0.09);
          gain.gain.setValueAtTime(0.18, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.1);
        } else if (type === 'success') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(880, now + 0.1);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.3);
        } else if (type === 'short') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(110, now);
          osc.frequency.linearRampToValueAtTime(65, now + 0.32);
          gain.gain.setValueAtTime(0.25, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.35);
        } else if (type === 'warn') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.setValueAtTime(260, now + 0.12);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.25);
        }
      } catch (e) {
        // Bỏ qua lỗi âm thanh nếu trình duyệt chặn autoplay
      }
    };
  }

  function createToast(ids = {}) {
    const containerId = ids.containerId || 'toastContainer';
    const boxId = ids.boxId || 'toastBox';
    const iconId = ids.iconId || 'toastIcon';
    const msgId = ids.msgId || 'toastMsg';
    const actionBtnId = ids.actionBtnId || 'toastActionBtn';
    let timer = null;
    let remainingMs = 0;
    let startedAt = 0;
    let activeDuration = 0;

    function clearTimer() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }

    function hideToast() {
      clearTimer();
      const container = document.getElementById(containerId);
      const box = document.getElementById(boxId);
      if (!container) return;
      container.style.transitionDuration = '150ms';
      container.style.transitionTimingFunction = 'var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1))';
      container.classList.remove('opacity-100', 'translate-y-0');
      container.classList.add('opacity-0', '-translate-y-full');
      if (box) box.classList.remove('pointer-events-auto');
    }

    function startTimer(ms) {
      clearTimer();
      activeDuration = ms;
      remainingMs = ms;
      startedAt = Date.now();
      timer = setTimeout(hideToast, ms);
    }

    if (typeof document !== 'undefined' && document.addEventListener) {
      document.addEventListener('visibilitychange', () => {
        if (!timer && remainingMs <= 0) return;
        const container = document.getElementById(containerId);
        if (!container || container.classList.contains('opacity-0')) return;
        if (document.hidden) {
          if (timer) {
            remainingMs = Math.max(400, activeDuration - (Date.now() - startedAt));
            clearTimer();
          }
        } else if (!timer && remainingMs > 0) {
          startTimer(remainingMs);
        }
      });
    }

    return function showToast(msg, type = 'info', durationMs = 3000, action = null) {
      const container = document.getElementById(containerId);
      const box = document.getElementById(boxId);
      const icon = document.getElementById(iconId);
      const text = document.getElementById(msgId);
      if (!container || !box || !icon || !text) return;

      text.textContent = msg;
      container.setAttribute('role', type === 'danger' ? 'alert' : 'status');
      container.setAttribute('aria-live', type === 'danger' ? 'assertive' : 'polite');
      container.setAttribute('aria-atomic', 'true');

      if (type === 'danger') {
        icon.textContent = '💥';
        box.className = 'px-4 py-2.5 rounded-xl shadow-2xl border text-xs sm:text-sm font-medium flex items-center gap-2 backdrop-blur-md bg-red-950/95 border-red-500 text-red-100';
      } else if (type === 'warning') {
        icon.textContent = '⚠️';
        box.className = 'px-4 py-2.5 rounded-xl shadow-2xl border text-xs sm:text-sm font-medium flex items-center gap-2 backdrop-blur-md bg-amber-950/95 border-amber-500 text-amber-100';
      } else {
        icon.textContent = 'ℹ️';
        box.className = 'px-4 py-2.5 rounded-xl shadow-2xl border text-xs sm:text-sm font-medium flex items-center gap-2 backdrop-blur-md bg-slate-900/95 border-sky-500/70 text-sky-100';
      }

      const prevBtn = document.getElementById(actionBtnId);
      if (prevBtn) prevBtn.remove();

      if (action && action.label && typeof action.onClick === 'function') {
        box.classList.add('pointer-events-auto');
        const btn = document.createElement('button');
        btn.id = actionBtnId;
        btn.type = 'button';
        btn.textContent = action.label;
        btn.className = 'ml-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-sky-600 hover:bg-sky-500 text-white shrink-0 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400';
        btn.addEventListener('click', () => {
          hideToast();
          action.onClick();
        });
        box.appendChild(btn);
      }

      container.style.transitionDuration = '220ms';
      container.style.transitionTimingFunction = 'var(--ease-out, cubic-bezier(0.23, 1, 0.32, 1))';
      container.classList.remove('opacity-0', '-translate-y-full', '-translate-y-3');
      container.classList.add('opacity-100', 'translate-y-0');

      startTimer(durationMs);
    };
  }

  global.SimAudioToast = { createSoundPlayer, createToast };
})(window);
