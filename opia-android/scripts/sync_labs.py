import pathlib
import shutil

ROOT = pathlib.Path(__file__).resolve().parents[2]
ANDROID_LABS = ROOT / "opia-android" / "app" / "src" / "main" / "assets" / "labs"
IOS_LABS = ROOT / "opia-ios" / "Opia" / "Resources" / "Labs"

BRIDGE_JS = r"""/* Opia Native Haptic and Theme Bridge (Android & iOS) */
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
"""


def reset_dir(path: pathlib.Path) -> None:
    if path.exists():
        shutil.rmtree(path)
    path.mkdir(parents=True, exist_ok=True)


def sync_vite_branch(dist_dir: pathlib.Path, targets: list[pathlib.Path]) -> None:
    if not (dist_dir / "index.html").exists():
        raise FileNotFoundError(f"Compiled dist missing at {dist_dir}. Run npm run build first.")
    for dest in targets:
        reset_dir(dest)
        shutil.copyfile(dist_dir / "index.html", dest / "index.html")
        assets_src = dist_dir / "assets"
        assets_dst = dest / "assets"
        shutil.copytree(assets_src, assets_dst)


def sync_kimyopia(src_dir: pathlib.Path, targets: list[pathlib.Path]) -> None:
    files = [
        "index.html",
        "style.css",
        "app.js",
        "chemistry-engine.js",
        "performance-governor.js",
        "tool-svgs.js",
        "tool-svgs-v2.js",
    ]
    for dest in targets:
        reset_dir(dest)
        for fname in files:
            src_file = src_dir / fname
            if not src_file.exists():
                raise FileNotFoundError(f"Missing KimyOpia file: {src_file}")
            shutil.copyfile(src_file, dest / fname)
        shutil.copytree(src_dir / "assets", dest / "assets")


def main() -> None:
    for root_labs in (ANDROID_LABS, IOS_LABS):
        root_labs.mkdir(parents=True, exist_ok=True)
        (root_labs / "opia-native-bridge.js").write_text(BRIDGE_JS, encoding="utf-8")

    sync_vite_branch(ROOT / "FizyOpia" / "dist", [ANDROID_LABS / "fizyopia", IOS_LABS / "fizyopia"])
    sync_vite_branch(ROOT / "BiyOpia" / "dist", [ANDROID_LABS / "biyopia", IOS_LABS / "biyopia"])
    sync_vite_branch(ROOT / "GeOpia" / "dist", [ANDROID_LABS / "geopia", IOS_LABS / "geopia"])
    sync_kimyopia(ROOT / "KimyOpia", [ANDROID_LABS / "kimyopia", IOS_LABS / "kimyopia"])

    print("Synced all 4 offline labs + opia-native-bridge.js to Android and iOS.")


if __name__ == "__main__":
    main()
