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
  var SAMPLE_PRODUCTS = {"cashew-raw-white-w180":"Raw white cashew kernels W180","cashew-raw-white-w210":"Raw white cashew kernels W210","cashew-raw-white-kernels":"Raw white cashew kernels W240","cashew-raw-white-w320":"Raw white cashew kernels W320","cashew-raw-white-w450":"Raw white cashew kernels W450","cashew-scorched-wholes":"Scorched whole cashew kernels (SW)","cashew-dessert-wholes":"Dessert whole cashew kernels (DW)","cashew-splits-pieces":"Cashew splits (S)","cashew-butts":"Cashew butts (B)","cashew-lwp":"Cashew large white pieces (LWP)","cashew-swp":"Cashew small white pieces (SWP)","cashew-baby-bits":"Cashew baby bits (BB)","cashew-roasted-salted-w180-skinless":"Roasted salted cashews, skinless W180","cashew-roasted-salted-skinless":"Roasted salted cashews, skinless W240","cashew-roasted-salted-w320-skinless":"Roasted salted cashews, skinless W320","cashew-roasted-salted-w210-skin-on":"Roasted salted cashews, skin-on W210","cashew-roasted-salted-skin-on":"Roasted salted cashews, skin-on W240","cashew-roasted-salted-w320-skin-on":"Roasted salted cashews, skin-on W320","cashew-roasted-unsalted-w180-skin-on":"Roasted unsalted cashews, skin-on W180","cashew-roasted-unsalted-w210-skin-on":"Roasted unsalted cashews, skin-on W210","cashew-roasted-unsalted-w240-skin-on":"Roasted unsalted cashews, skin-on W240","cashew-roasted-unsalted":"Roasted unsalted cashews, skin-on W320","cashew-roasted-unsalted-skinless":"Roasted unsalted cashews, skinless","cashew-garlic-chili":"Garlic chili cashews","cashew-wasabi":"Wasabi-coated cashews","cashew-cheese":"Cheese-flavored cashews","cashew-sesame":"Sesame-coated cashews","cashew-honey-roasted":"Honey-roasted cashews","cashew-organic-kernels":"Organic raw white cashew kernels","cashew-raw-in-shell":"Raw cashew nuts in shell (RCN)","black-pepper-black-500gl":"Black pepper, 500 g/l","black-pepper-black-550gl":"Black pepper, 550 g/l","black-pepper-black-570gl":"Black pepper, 570 g/l","black-pepper-asta":"ASTA-quality black pepper","black-pepper-black-steam-sterilized":"Steam-sterilized black pepper","black-pepper-pinheads-light":"Light black pepper (pinheads and light berries)","black-pepper-white-pepper":"White pepper, whole","black-pepper-white-sterilized":"White pepper, steam-sterilized","black-pepper-green-dried":"Dried green peppercorns","black-pepper-ground-black":"Ground black pepper","black-pepper-cracked":"Cracked and coarse black pepper","black-pepper-ground-white":"Ground white pepper","black-pepper-organic":"Organic black pepper","coffee-green-robusta-g1":"Green Robusta, Grade 1, screen 16","coffee-green-robusta-g1-s18":"Green Robusta, Grade 1, screen 18","coffee-green-robusta-g2":"Green Robusta, Grade 2, screen 13","coffee-wet-processed-robusta":"Wet-polished (washed) Robusta","coffee-honey-robusta":"Honey-processed Robusta","coffee-green-arabica":"Green Arabica, Brazil natural","coffee-arabica-colombia-washed":"Green Arabica, Colombian-type washed","coffee-arabica-ethiopia":"Green Arabica, Ethiopian-type heirloom","coffee-arabica-central-america-shb":"Green Arabica, Central American high-grown","coffee-specialty-arabica":"Specialty-grade green Arabica","coffee-organic-green":"Organic green coffee (Robusta or Arabica)","coffee-roasted-whole-bean":"Roasted whole-bean coffee","coffee-roasted-ground":"Roasted ground coffee","coffee-instant-spray-dried":"Instant coffee, spray-dried","coffee-instant-freeze-dried":"Instant coffee, freeze-dried","coffee-decaf-green":"Decaffeinated green coffee","dried-fruit-soft-dried-mango":"Soft-dried mango slices","dried-fruit-dried-mango-low-sugar":"Dried mango, no added sugar","dried-fruit-dried-pineapple":"Dried pineapple rings and chunks","dried-fruit-dried-papaya":"Dried papaya spears","dried-fruit-dried-jackfruit":"Dried jackfruit","dried-fruit-dried-dragon-fruit":"Dried dragon fruit slices","dried-fruit-dried-longan":"Dried longan","dried-fruit-banana-chips":"Banana chips","dried-fruit-coconut-chips":"Coconut chips","dried-fruit-apple-chips":"Dried apple chips","dried-fruit-raisins":"Raisins","dried-fruit-dates-medjool":"Medjool dates","dried-fruit-dates-deglet-nour":"Deglet Nour dates","dried-fruit-apricots":"Dried apricots","dried-fruit-prunes":"Pitted prunes","dried-fruit-cranberries":"Dried cranberries, sweetened","dried-fruit-figs":"Dried figs","dried-fruit-freeze-dried-mango":"Freeze-dried mango","dried-fruit-freeze-dried-strawberry":"Freeze-dried strawberry","dried-fruit-mixed-tropical":"Mixed dried tropical fruit","plastics-pet-bottles":"PET beverage bottles","plastics-pet-bottles-large":"PET bottles, 1.5–5 L","plastics-pet-boston-round":"PET Boston round bottles","plastics-hdpe-bottles":"HDPE bottles","plastics-hdpe-jugs":"HDPE jugs with handle","plastics-pp-squeeze-bottles":"PP squeeze and sauce bottles","plastics-trigger-spray-bottles":"Spray bottles with trigger","plastics-lotion-pump-bottles":"Lotion pump bottles","plastics-jars":"Wide-mouth plastic jars","plastics-cosmetic-jars":"Cosmetic cream jars","plastics-caps-closures":"Screw caps and lids","plastics-flip-top-caps":"Flip-top and disc-top caps","plastics-pet-preforms":"PET preforms","plastics-food-containers":"Food containers with lids","plastics-takeout-containers":"Microwavable takeout containers","plastics-clamshell-containers":"Clamshell containers","plastics-deli-containers":"Deli containers with lids","plastics-trays":"Thermoformed trays","plastics-lunch-boxes":"Bento and lunch boxes","plastics-disposable-cups":"Disposable cups and lids","plastics-kitchenware-cups":"Reusable cups and tumblers","plastics-cutlery":"Plastic cutlery","plastics-bags-pouches":"Zipper bags (PE)","plastics-stand-up-pouches":"Stand-up pouches with zipper","plastics-vacuum-pouches":"Vacuum pouches","plastics-carrier-bags":"Carrier and T-shirt bags","plastics-garbage-bags":"Trash bags on rolls","plastics-stretch-film":"Pallet stretch film","plastics-cling-film":"Food cling film","plastics-storage-boxes":"Household storage boxes","plastics-stackable-crates":"Stackable storage crates","plastics-folding-crates":"Folding crates","plastics-produce-crates":"Ventilated produce crates","plastics-pallets":"Plastic pallets","plastics-pails-drums":"Pails and drums","plastics-kitchen-canisters":"Airtight kitchen canisters","plastics-laundry-baskets":"Laundry baskets and hampers","plastics-buckets-basins":"Buckets and wash basins","plastics-trash-bins":"Waste bins","plastics-hangers":"Plastic hangers","plastics-organizers":"Drawer organizers and trays","plastics-planters":"Garden pots and planters","plastics-tableware":"Reusable plates and bowls","furniture-dining-chairs":"Solid wood dining chairs","furniture-upholstered-dining-chairs":"Upholstered dining chairs","furniture-dining-tables":"Dining tables","furniture-round-dining-tables":"Round dining tables","furniture-dining-sets":"Dining sets (table and chairs)","furniture-bar-stools":"Bar and counter stools","furniture-dining-benches":"Dining benches","furniture-sofas":"Sofas","furniture-sectionals":"Sectional sofas","furniture-accent-chairs":"Accent chairs and armchairs","furniture-recliners":"Recliners","furniture-coffee-tables":"Coffee tables","furniture-side-tables":"Side and end tables","furniture-console-tables":"Console tables","furniture-tv-stands":"TV stands and media consoles","furniture-bookcases":"Bookcases and shelving","furniture-cabinets-sideboards":"Sideboards and cabinets","furniture-ottomans-benches":"Ottomans and storage benches","furniture-beds":"Bed frames (solid wood)","furniture-upholstered-beds":"Upholstered beds and headboards","furniture-bunk-beds":"Bunk beds","furniture-bedroom-case-goods":"Nightstands and bedside tables","furniture-dressers":"Dressers and chests","furniture-wardrobes":"Wardrobes and armoires","furniture-foam-mattresses":"Foam mattresses","furniture-spring-mattresses":"Innerspring and hybrid mattresses","furniture-office-desks":"Desks","furniture-standing-desks":"Height-adjustable desks","furniture-office-chairs":"Office chairs","furniture-filing-cabinets":"Filing cabinets","furniture-outdoor":"Outdoor wood furniture (teak, acacia, eucalyptus)","furniture-outdoor-aluminum":"Outdoor aluminum furniture","furniture-outdoor-wicker-sets":"Outdoor wicker sofa sets","furniture-sun-loungers":"Sun loungers","furniture-outdoor-benches":"Outdoor benches","furniture-rattan-wicker":"Rattan accent chairs","furniture-rattan-tables-shelves":"Rattan and bamboo tables and shelves","furniture-kids-table-chairs":"Kids' table and chair sets","furniture-kids-bookcases":"Kids' bookcases and toy storage","cashew-flavored-coated":"Flavored and coated cashews (garlic chili, wasabi, cheese and more)"};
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
