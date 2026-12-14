(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  var yearEl = document.getElementById('year');
  var I18N = {};
  try { var i18nEl = document.getElementById('gg-i18n'); if (i18nEl) I18N = JSON.parse(i18nEl.textContent) || {}; } catch (e) {}
  function t(s) { return I18N[s] || s; }

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  function onScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', t(open ? 'Close menu' : 'Open menu'));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', t('Open menu'));
        document.body.style.overflow = '';
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', t('Open menu'));
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  var revealEls = document.querySelectorAll(
    '.section-head,.card,.audience-card,.outcome-list li,.steps li,.quote,.trust-box,.form-card,.split-media,.diff-card,.cta-band,.hero-art,.photo-hero img,.product-card'
  );
  function forceReveal() {
    revealEls.forEach(function (el) {
      el.classList.add('in', 'force-in');
    });
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 60 + 'ms';
      io.observe(el);
    });
    setTimeout(forceReveal, 2200);
  } else {
    forceReveal();
  }

  function showFieldError(field, msg) {
    field.classList.add('invalid');
    field.setAttribute('aria-invalid', 'true');
    var err = field.parentElement && field.parentElement.querySelector('.field-error');
    if (err) {
      err.textContent = msg;
      err.classList.add('show');
    }
  }
  function clearFieldError(field) {
    field.classList.remove('invalid');
    field.removeAttribute('aria-invalid');
    var err = field.parentElement && field.parentElement.querySelector('.field-error');
    if (err) {
      err.textContent = '';
      err.classList.remove('show');
    }
  }


  function serializeForm(form) {
    var lines = [];
    var seen = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled) return;
      if (el.type === 'checkbox') {
        if (!el.checked) return;
        if (!seen[el.name]) {
          seen[el.name] = [];
          lines.push({ key: el.name, multi: true, values: seen[el.name] });
        }
        seen[el.name].push(el.value);
        return;
      }
      if (el.type === 'radio' && !el.checked) return;
      if (el.tagName === 'BUTTON') return;
      var v = (el.value || '').trim();
      if (!v) return;
      lines.push({ key: el.name, multi: false, values: [v] });
    });
    return lines
      .map(function (row) {
        return row.key + ': ' + row.values.join(', ');
      })
      .join('\n');
  }

  function showLocalSummary(summaryId, copyBtnId, text) {
    var box = document.getElementById(summaryId);
    var btn = document.getElementById(copyBtnId);
    if (box) {
      box.hidden = false;
      box.textContent = text;
    }
    if (btn) {
      btn.hidden = false;
      btn.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(
            function () {
              btn.textContent = t('Copied on this device');
            },
            function () {
              btn.textContent = t('Copy failed — select summary manually');
            }
          );
        } else {
          btn.textContent = t('Select the summary text to copy');
        }
      };
    }
  }

  function wireStubForm(formId, successId) {
    var form = document.getElementById(formId);
    var success = document.getElementById(successId);
    var note = form && form.querySelector('.form-note');
    var noteText = note ? note.textContent : '';
    if (!form) return;

    form.querySelectorAll('input, textarea, select').forEach(function (f) {
      f.addEventListener('input', function () {
        clearFieldError(f);
        if (note && note.classList.contains('err')) {
          note.textContent = noteText;
          note.className = 'form-note';
        }
      });
      f.addEventListener('blur', function () {
        if (!f.hasAttribute('required')) return;
        if (f.type === 'checkbox') {
          if (!f.checked) showFieldError(f, t('Please confirm to continue.'));
          return;
        }
        var v = f.value.trim();
        if (!v) showFieldError(f, t('This field is required.'));
        else if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v))
          showFieldError(f, t('Enter a valid email address.'));
      });
    });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ok = true;
      var firstBad = null;
      form.querySelectorAll('[required]').forEach(function (f) {
        clearFieldError(f);
        var bad = false;
        if (f.type === 'checkbox') bad = !f.checked;
        else {
          var v = f.value.trim();
          bad = !v || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v));
        }
        if (bad) {
          ok = false;
          if (!firstBad) firstBad = f;
          if (f.type === 'checkbox') showFieldError(f, t('Please confirm to continue.'));
          else
            showFieldError(
              f,
              !f.value.trim() ? t('This field is required.') : t('Enter a valid email address.')
            );
        }
      });
      if (!ok) {
        if (note) {
          note.textContent = t('Please fix the highlighted fields and try again.');
          note.className = 'form-note err';
        }
        if (firstBad) firstBad.focus();
        return;
      }
      // On-page preview only — nothing stored/emailed; no mailto.
      var summary = serializeForm(form);
      form.classList.add('is-hidden');
      if (success) {
        success.classList.add('show');
        if (formId === 'rfqForm') showLocalSummary('rfqSummary', 'rfqCopySummary', summary);
        if (formId === 'joinForm') showLocalSummary('joinSummary', 'joinCopySummary', summary);
        if (formId === 'sampleForm') showLocalSummary('sampleSummary', 'sampleCopySummary', sampleSummary(form));
        success.focus();
      }
    });
  }


  // Sample request page (catalog): fill Product and category from ?product=&cat=. Nothing is stored, sent or put in the URL.
  var SAMPLE_PRODUCTS = {"plastics-pet-bottles":"PET bottles (beverage, juice, household)","plastics-hdpe-bottles":"HDPE bottles and jugs","plastics-jars":"Wide-mouth plastic jars","plastics-caps-closures":"Caps, lids and closures","plastics-food-containers":"Food containers with lids","plastics-storage-boxes":"Household storage boxes and baskets","plastics-bags-pouches":"Plastic bags and zipper pouches","plastics-kitchenware-cups":"Reusable cups and kitchenware","plastics-organizers":"Plastic organizers and hangers","furniture-dining-chairs":"Solid wood dining chairs","furniture-dining-tables":"Dining tables","furniture-accent-chairs":"Upholstered armchairs and accent chairs","furniture-sofas":"Sofas and sectionals","furniture-beds":"Beds and headboards","furniture-bedroom-case-goods":"Nightstands and dressers","furniture-cabinets-sideboards":"Cabinets and sideboards","furniture-outdoor":"Outdoor furniture (teak, acacia, eucalyptus)","furniture-rattan-wicker":"Rattan, wicker and bamboo furniture","cashew-raw-white-kernels":"Raw white cashew kernels (W180 / W240 / W320)","cashew-splits-pieces":"Cashew splits and pieces (LP / SP / BB)","cashew-roasted-salted-skinless":"Roasted salted cashews, skinless (W180 / W240 / W320)","cashew-roasted-salted-skin-on":"Roasted salted cashews, skin-on (W180 / W210 / W240 / W320)","cashew-roasted-unsalted":"Roasted unsalted cashews, skin-on or skinless","cashew-flavored-coated":"Flavored and coated cashews (garlic chili, wasabi, cheese and more)","black-pepper-black-500gl":"Whole black pepper, 500 g/l","black-pepper-black-550gl":"Whole black pepper, 550 g/l","black-pepper-black-steam-sterilized":"Steam-sterilized black pepper","black-pepper-white-pepper":"Whole white pepper","black-pepper-ground-black":"Ground and cracked black pepper","coffee-green-robusta-g1":"Green Robusta, Grade 1 (screen 16)","coffee-green-robusta-g2":"Green Robusta, Grade 2 (screen 13)","coffee-wet-processed-robusta":"Wet-processed (washed) Robusta","coffee-green-arabica":"Green Arabica","coffee-roasted-whole-bean":"Roasted whole-bean coffee","coffee-roasted-ground":"Roasted ground coffee","dried-fruit-soft-dried-mango":"Soft-dried mango slices","dried-fruit-dried-pineapple":"Dried pineapple","dried-fruit-dried-jackfruit":"Dried jackfruit","dried-fruit-dried-dragon-fruit":"Dried dragon fruit slices","dried-fruit-mixed-tropical":"Mixed dried tropical fruit"};
  var SAMPLE_CATS = { plastics: 1, furniture: 1, agriculture: 1 };
  var SAMPLE_LABELS = [
    ['company_name', 'Company name'], ['company_website', 'Company website'], ['country', 'Country'], ['product', 'Product'],
    ['monthly_volume', 'Expected monthly volume'], ['delivery_address', 'Sample delivery address'],
    ['contact_name', 'Your name'], ['contact_email', 'Work email'], ['category', 'Category']
  ];
  function sampleSummary(form) {
    return SAMPLE_LABELS.map(function (p) {
      var el = form.elements[p[0]];
      var v = el ? (el.value || '').trim() : '';
      return v ? p[1] + ': ' + v : '';
    }).filter(Boolean).join('\n');
  }
  (function () {
    var form = document.getElementById('sampleForm');
    if (!form || !window.URLSearchParams) return;
    var q = new URLSearchParams(window.location.search);
    var id = (q.get('product') || '').slice(0, 80);
    var cat = (q.get('cat') || '').toLowerCase();
    var prod = document.getElementById('sampleProduct');
    if (prod && id && !prod.value) {
      prod.value = Object.prototype.hasOwnProperty.call(SAMPLE_PRODUCTS, id) ? SAMPLE_PRODUCTS[id] : id.replace(/[^A-Za-z0-9-]/g, '').replace(/-/g, ' ');
    }
    if (!SAMPLE_CATS[cat] && id) cat = id.split('-')[0] === 'plastics' || id.split('-')[0] === 'furniture' ? id.split('-')[0] : (id ? 'agriculture' : '');
    if (SAMPLE_CATS[cat]) {
      var hid = document.getElementById('sampleCategory');
      if (hid) hid.value = cat;
      var list = document.querySelector('.catalog-policy-lines');
      var li = list && list.querySelector('[data-cat="' + cat + '"]');
      if (li && list.firstElementChild !== li) list.insertBefore(li, list.firstElementChild);
      if (li) li.classList.add('is-match');
    }
  })();

  wireStubForm('rfqForm', 'rfqSuccess');
  wireStubForm('joinForm', 'joinSuccess');
  wireStubForm('contactForm', 'contactSuccess');
  wireStubForm('sampleForm', 'sampleSuccess');
})();
