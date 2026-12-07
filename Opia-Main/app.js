(function () {
  var THEME_KEY = 'opia-theme';

  var BRANCH_META = {
    fizyopia: {
      name: 'FizyOpia',
      domain: 'fizyopia.mathopiatr.com',
      url: 'https://fizyopia.mathopiatr.com',
      desc: 'Seri ve paralel devreler, mekanik hareket, atışlar, optik kırılma ve elektromanyetizma deneyleri için vektörel fizik laboratuvarı.',
      modules: [
        'Serbest elektrik devresi kurulumu ve osiloskop ölçümü',
        'Dinamik vektör gösterimi ve zaman ölçeği kontrolü',
        'Akıllı tahta ve dokunmatik ekran uyumlu kontrol paleti'
      ],
      cta: 'FizyOpia Laboratuvarını Aç'
    },
    kimyopia: {
      name: 'KimyOpia',
      domain: 'kimyopia.mathopiatr.com',
      url: 'https://kimyopia.mathopiatr.com',
      desc: 'İyon havuzu, stokiyometrik denge, asit baz titrasyonu ve faz değişimi içeren etkileşimli kimya tezgahı.',
      modules: [
        'Cam malzeme mıknatıs kenetlenmesi ve damlatma',
        'Canlı pH, sıcaklık ve çökelme gözlem kaydı',
        'Talep odaklı döngü ile boşta sıfır işlemci yükü'
      ],
      cta: 'KimyOpia Laboratuvarını Aç'
    },
    biyopia: {
      name: 'BiyOpia',
      domain: 'biyopia.mathopiatr.com',
      url: 'https://biyopia.mathopiatr.com',
      desc: 'Hücre organelleri, mikroskop incelemesi, fotosentez ve solunum tepkimeleri için çok modlu biyoloji ortamı.',
      modules: [
        'Yüksek çözünürlüklü mikroskop slaytı ve reaktif testi',
        'Kalıtım çaprazlama ve enzim kinetiği analizleri',
        'Dinamik tuval ölçekleme ile akıcı çizim performansı'
      ],
      cta: 'BiyOpia Laboratuvarını Aç'
    },
    geopia: {
      name: 'GeOpia',
      domain: 'geopia.mathopiatr.com',
      url: 'https://geopia.mathopiatr.com',
      desc: '2B Öklid inşası, 3B katı cisim menteşeli açınımları ve blok tabanlı fonksiyon grafiği ortamı.',
      modules: [
        'Küp, prizma, piramit, silindir ve koni açınım motoru',
        'Üçgen, dörtgen inşası ve etkileşimli tahta kalem seti',
        'Kök, tepe ve kesişim noktalarını gösteren grafik çizici'
      ],
      cta: 'GeOpia Laboratuvarını Aç'
    }
  };

  var BRANCH_ORDER = ['fizyopia', 'kimyopia', 'biyopia', 'geopia'];
  var activeBranch = 'fizyopia';
  var activeTheme = 'light';

  var opiaLogo = document.getElementById('opia-logo');
  var footerLogo = document.getElementById('footer-logo');
  var themeBtn = document.getElementById('theme-toggle');
  var stageEl = document.getElementById('branch-stage');
  var stageLogo = document.getElementById('stage-logo');
  var stageDomain = document.getElementById('stage-domain');
  var stageDesc = document.getElementById('stage-desc');
  var stageModules = document.getElementById('stage-modules');
  var stageCta = document.getElementById('stage-cta');
  var stageTabs = document.querySelectorAll('.stage-tab');
  var branchLogos = document.querySelectorAll('[data-branch-logo]');

  function logoPath(branch, theme) {
    if (branch === 'opia') {
      return './assets/opia-logo-' + theme + '.png';
    }
    return './assets/' + branch + '-' + theme + '.png';
  }

  function applyTheme(theme) {
    activeTheme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.theme = activeTheme;
    try {
      localStorage.setItem(THEME_KEY, activeTheme);
    } catch (e) {
      // Ignore storage failures in private browsing
    }

    if (opiaLogo) opiaLogo.src = logoPath('opia', activeTheme);
    if (footerLogo) footerLogo.src = logoPath('opia', activeTheme);
    if (themeBtn) themeBtn.textContent = activeTheme === 'dark' ? 'Aydınlık Tema' : 'Karanlık Tema';

    for (var i = 0; i < branchLogos.length; i++) {
      var img = branchLogos[i];
      var b = img.getAttribute('data-branch-logo');
      if (b) img.src = logoPath(b, activeTheme);
    }

    if (stageLogo) {
      stageLogo.src = logoPath(activeBranch, activeTheme);
    }
  }

  function selectBranch(branchId) {
    var meta = BRANCH_META[branchId];
    if (!meta) return;
    activeBranch = branchId;

    if (stageEl) stageEl.setAttribute('data-active-branch', branchId);
    if (stageLogo) {
      stageLogo.src = logoPath(branchId, activeTheme);
      stageLogo.alt = meta.name;
    }
    if (stageDomain) stageDomain.textContent = meta.domain;
    if (stageDesc) stageDesc.textContent = meta.desc;
    if (stageCta) {
      stageCta.href = meta.url;
      stageCta.textContent = meta.cta;
    }
    if (stageModules) {
      stageModules.innerHTML = '';
      for (var i = 0; i < meta.modules.length; i++) {
        var li = document.createElement('li');
        li.textContent = meta.modules[i];
        stageModules.appendChild(li);
      }
    }

    for (var j = 0; j < stageTabs.length; j++) {
      var tab = stageTabs[j];
      var isCurrent = tab.getAttribute('data-branch') === branchId;
      tab.classList.toggle('active', isCurrent);
      tab.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
    }
  }

  for (var t = 0; t < stageTabs.length; t++) {
    stageTabs[t].addEventListener('click', function () {
      var target = this.getAttribute('data-branch');
      if (target) selectBranch(target);
    });

    stageTabs[t].addEventListener('keydown', function (e) {
      var idx = BRANCH_ORDER.indexOf(activeBranch);
      if (idx === -1) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        var next = BRANCH_ORDER[(idx + 1) % BRANCH_ORDER.length];
        selectBranch(next);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        var prev = BRANCH_ORDER[(idx - 1 + BRANCH_ORDER.length) % BRANCH_ORDER.length];
        selectBranch(prev);
      }
    });
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(activeTheme === 'dark' ? 'light' : 'dark');
    });
  }

  var initialTheme = 'light';
  try {
    if (localStorage.getItem(THEME_KEY) === 'dark') initialTheme = 'dark';
  } catch (e) {}

  applyTheme(initialTheme);
  selectBranch('fizyopia');
})();
