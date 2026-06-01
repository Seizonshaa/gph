// Global Publishers House — site script
(function () {
  // Theme toggle
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    document.querySelectorAll('.theme-toggle').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
    });
  }
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    btn.setAttribute('aria-pressed', cur === 'dark' ? 'true' : 'false');
    btn.addEventListener('click', function () {
      var c = document.documentElement.getAttribute('data-theme') || 'light';
      setTheme(c === 'dark' ? 'light' : 'dark');
    });
  });

  // Year stamp
  var y = document.getElementById('footYear');
  if (y) y.textContent = new Date().getFullYear();

  // Sticky header shadow
  var header = document.getElementById('siteHeader');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Mobile nav
  var toggle = document.getElementById('navToggle');
  var mobile = document.getElementById('navMobile');
  if (toggle && mobile) {
    toggle.addEventListener('click', function () {
      var open = mobile.hasAttribute('hidden');
      if (open) {
        mobile.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'true');
      } else {
        mobile.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    mobile.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mobile.setAttribute('hidden', '');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Mobile services-mega tap support: tapping the Services button toggles its dropdown
  document.querySelectorAll('.nav-services').forEach(function (wrap) {
    var btn = wrap.querySelector('.nav-services__btn');
    var menu = wrap.querySelector('.services-mega');
    if (!btn || !menu) return;
    btn.addEventListener('click', function (e) {
      if (window.matchMedia('(hover: hover)').matches) return;
      e.preventDefault();
      var open = menu.style.display === 'grid';
      menu.style.display = open ? 'none' : 'grid';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    });
  });

  // Forms (contact + submit-manuscript) — client-side handler
  document.querySelectorAll('form[data-js-form]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // basic HTML5 validity
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var kind = form.getAttribute('data-js-form');
      var text = kind === 'submit'
        ? "Submission received! We'll be in touch within 48 hours."
        : "Thanks! We'll be in touch within 48 hours.";
      if (msg) {
        msg.textContent = text;
        msg.hidden = false;
        msg.classList.remove('is-error');
      }
      form.reset();
    });
  });

  // Dropzone click/visual feedback
  document.querySelectorAll('.dropzone input[type=file]').forEach(function (input) {
    input.addEventListener('change', function () {
      var label = input.closest('.dropzone');
      if (!label) return;
      var name = input.files && input.files[0] ? input.files[0].name : '';
      if (name) {
        var hint = label.querySelector('.dropzone__hint');
        if (hint) hint.textContent = name;
      }
    });
  });
})();

/* =========================
   Submit-manuscript: genre tips + file preview
   ========================= */
(function () {
  // --- Genre micro-tips ---
  var tips = {
    "Fiction": "Most novels run 70k–100k words. We'll match you with a genre-specialist editor.",
    "Non-fiction": "Aim for 40k–80k words. A clear table of contents helps us advise on structure and marketing angles.",
    "Memoir / Autobiography": "Memoirs typically run 60k–90k words. The strongest ones open with a defining moment, not childhood.",
    "Children's": "Picture books: 500–1,000 words. Middle-grade: 25k–45k. We'll guide age-appropriate length and illustration needs.",
    "Poetry": "Chapbooks run 20–40 pages; full collections 60–100 pages. Theme-grouping makes a stronger reader experience.",
    "Romance": "Standard romance lengths: 70k–90k words. Series-ready hooks dramatically boost long-term sales.",
    "Comic / Graphic Novel": "Share script + sample pages if you have them. We'll pair you with a matched illustrator and letterer.",
    "Other": "Tell us more in the description below — we'll tailor advice to your specific project."
  };
  var sel = document.getElementById('genreSelect');
  var tipBox = document.getElementById('genreTip');
  if (sel && tipBox) {
    var tipText = tipBox.querySelector('.genre-tip__text');
    sel.addEventListener('change', function () {
      var t = tips[sel.value];
      if (t) {
        tipText.textContent = t;
        tipBox.hidden = false;
      } else {
        tipBox.hidden = true;
      }
    });
  }

  // --- File preview ---
  var input = document.getElementById('manuscriptFile');
  var box = document.getElementById('filePreview');
  if (!input || !box) return;
  var fpName = document.getElementById('fpName');
  var fpSize = document.getElementById('fpSize');
  var fpType = document.getElementById('fpType');
  var fpWords = document.getElementById('fpWords');
  var fpToggle = document.getElementById('fpToggle');
  var fpBody = document.getElementById('fpBody');
  var fpLoading = document.getElementById('fpLoading');
  var fpText = document.getElementById('fpText');
  var fpNote = document.getElementById('fpNote');

  function fmtSize(b) {
    if (b < 1024) return b + ' B';
    if (b < 1024 * 1024) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1024 / 1024).toFixed(2) + ' MB';
  }
  function wordCountLabel(n) {
    var k = (n / 1000).toFixed(n < 10000 ? 1 : 0);
    var hint = '';
    if (n < 1000) hint = ' · short piece';
    else if (n < 15000) hint = ' · short story / novella';
    else if (n < 50000) hint = ' · novella';
    else if (n < 90000) hint = ' · full-length novel';
    else if (n < 150000) hint = ' · long novel';
    else hint = ' · epic';
    return '≈ ' + k + 'k words' + hint;
  }
  function firstWords(text, n) {
    var words = text.replace(/\s+/g, ' ').trim().split(' ');
    var slice = words.slice(0, n).join(' ');
    return words.length > n ? slice + '…' : slice;
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  function renderText(text) {
    var clean = text.replace(/\u0000/g, '').replace(/[ \t]+\n/g, '\n').trim();
    var words = clean ? clean.split(/\s+/).length : 0;
    if (words > 0) {
      fpWords.textContent = wordCountLabel(words);
      fpWords.hidden = false;
    }
    fpText.textContent = firstWords(clean, 180) || '(No readable text found in this file.)';
  }
  async function extractDocx(file) {
    try {
      if (typeof window.mammoth === 'undefined') {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js');
      }
      var buf = await file.arrayBuffer();
      var res = await window.mammoth.extractRawText({ arrayBuffer: buf });
      renderText(res.value || '');
    } catch (e) {
      fpNote.textContent = "Couldn't preview this DOCX, but it'll upload fine when you submit.";
      fpNote.hidden = false;
    }
  }
  async function extractPdf(file) {
    try {
      if (typeof window.pdfjsLib === 'undefined') {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      }
      var buf = await file.arrayBuffer();
      var pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      var text = '';
      var pagesToRead = Math.min(pdf.numPages, 3);
      for (var i = 1; i <= pagesToRead; i++) {
        var page = await pdf.getPage(i);
        var content = await page.getTextContent();
        text += content.items.map(function (it) { return it.str; }).join(' ') + '\n\n';
      }
      renderText(text);
      if (pdf.numPages > pagesToRead) {
        fpNote.textContent = 'Showing first ' + pagesToRead + ' page(s) of ' + pdf.numPages + '.';
        fpNote.hidden = false;
      }
    } catch (e) {
      fpNote.textContent = "Couldn't preview this PDF, but it'll upload fine when you submit.";
      fpNote.hidden = false;
    }
  }
  function extractTxt(file) {
    var r = new FileReader();
    r.onload = function () { renderText(String(r.result || '')); };
    r.onerror = function () {
      fpNote.textContent = "Couldn't read the file, but it'll upload fine when you submit.";
      fpNote.hidden = false;
    };
    r.readAsText(file);
  }

  fpToggle.addEventListener('click', function () {
    var open = fpBody.hidden === false;
    fpBody.hidden = open;
    fpToggle.setAttribute('aria-expanded', open ? 'false' : 'true');
    fpToggle.textContent = open ? 'Show preview' : 'Hide preview';
  });

  input.addEventListener('change', async function () {
    var f = input.files && input.files[0];
    if (!f) { box.hidden = true; return; }
    // reset
    fpWords.hidden = true; fpNote.hidden = true; fpNote.textContent = '';
    fpText.textContent = ''; fpLoading.hidden = false; fpBody.hidden = true;
    fpToggle.textContent = 'Show preview'; fpToggle.setAttribute('aria-expanded', 'false');
    box.hidden = false;
    fpName.textContent = f.name;
    fpSize.textContent = fmtSize(f.size);
    var ext = (f.name.split('.').pop() || '').toLowerCase();
    fpType.textContent = ext.toUpperCase();
    // size guard
    if (f.size > 25 * 1024 * 1024) {
      fpLoading.hidden = true;
      fpNote.textContent = 'File is over 25 MB — please upload a smaller sample.';
      fpNote.hidden = false;
      return;
    }
    try {
      if (ext === 'txt') extractTxt(f);
      else if (ext === 'docx') await extractDocx(f);
      else if (ext === 'pdf') await extractPdf(f);
      else if (ext === 'doc') {
        fpNote.textContent = 'Legacy .doc files can\'t be previewed in-browser, but they\'ll upload fine.';
        fpNote.hidden = false;
      }
    } finally {
      fpLoading.hidden = true;
    }
  });
})();
