/* Opia Native Haptic and Theme Bridge (Android & iOS) */
(function () {
  if (window.__opiaBridgeInitialized) return;
  window.__opiaBridgeInitialized = true;

  var lastTickAt = 0;

  function postMessage(payload) {
    try {
      if (window.OpiaAndroidBridge && typeof window.OpiaAndroidBridge.postMessage === 'function') {
        window.OpiaAndroidBridge.postMessage(JSON.stringify(payload));
        return;
      }
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.opiaNative) {
        window.webkit.messageHandlers.opiaNative.postMessage(payload);
      }
    } catch (e) {
      // Ignore bridge errors when running standalone in web browser
    }
  }

  window.OpiaNative = {
    haptic: function (kind) {
      postMessage({ type: 'haptic', kind: kind || 'tap' });
    },
    setTheme: function (theme) {
      postMessage({ type: 'themeChanged', theme: theme === 'dark' ? 'dark' : 'light' });
    },
    setPerf: function (mode) {
      postMessage({ type: 'perfChanged', mode: mode || 'AUTO' });
    },
    openHome: function () {
      postMessage({ type: 'openHome' });
    },
    notifyReady: function (branch) {
      postMessage({ type: 'ready', branch: branch || '' });
    }
  };

  window.__opiaApplyNativeTheme = function (theme) {
    var mode = theme === 'dark' ? 'dark' : 'light';
    try {
      localStorage.setItem('opia-theme', mode);
    } catch (e) {}
    if (document.documentElement.dataset.theme !== mode) {
      document.documentElement.dataset.theme = mode;
      var themeBtn = document.getElementById('theme-toggle');
      if (themeBtn) {
        themeBtn.textContent = mode === 'dark' ? 'Aydınlık Tema' : 'Karanlık Tema';
      }
      var logoEl = document.getElementById('app-logo');
      if (logoEl) {
        logoEl.src = mode === 'dark' ? 'assets/logo-dark.png' : 'assets/logo-light.png';
      }
      var btns = document.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        var txt = (btns[i].textContent || '').trim();
        if ((mode === 'dark' && txt === 'Karanlık') || (mode === 'light' && txt === 'Aydınlık')) {
          btns[i].click();
          break;
        }
      }
    }
  };

  // Delegated tactile haptics for buttons, sliders, and cards
  document.addEventListener('pointerdown', function (e) {
    var target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    if (target.closest('button, .tab-btn, .tool-card, .substance-card, .sub-cat-pill, [role="button"]')) {
      window.OpiaNative.haptic('tap');
    }
  }, { passive: true, capture: true });

  document.addEventListener('input', function (e) {
    var target = e.target;
    if (target && target.tagName === 'INPUT' && target.type === 'range') {
      var now = Date.now();
      if (now - lastTickAt >= 65) {
        lastTickAt = now;
        window.OpiaNative.haptic('tick');
      }
    }
  }, { passive: true, capture: true });

  document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || typeof target.closest !== 'function') return;
    if (target.closest('.btn-add, [data-add-substance], [data-action="pour"], [data-action="heat"], [data-action="stir"]')) {
      window.OpiaNative.haptic('medium');
    }
  }, { passive: true, capture: true });

  // Observe KimyOpia reaction log additions for chemical event haptic burst
  function attachReactionObserver() {
    var logList = document.getElementById('reaction-log-list');
    if (logList && typeof MutationObserver !== 'undefined') {
      var observer = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
            window.OpiaNative.haptic('reaction');
            break;
          }
        }
      });
      observer.observe(logList, { childList: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachReactionObserver);
  } else {
    attachReactionObserver();
  }
})();
