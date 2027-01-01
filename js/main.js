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

  // Live Google Forms on phuong@getglobex.com. IDs match uploads/getglobex-forms-endpoints.json.
  var GOOGLE_FORMS = {
    rfqForm: {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSd35sFCPTKG4CgWRa0Xi-lLdQW8uUHD_6YFjOQsgJCOYTHlUA/formResponse',
      fields: {
        description: 'entry.719755132',
        category_code: 'entry.590252521',
        company_name: 'entry.1504243956',
        contact_name: 'entry.2021602620',
        contact_email: 'entry.1923247996',
        contact_phone: 'entry.437307417',
        buyer_type: 'entry.57881193',
        already_imports_hs: 'entry.121513301',
        hs_codes: 'entry.153640550',
        preferred_origins: 'entry.1446576305',
        volume_band: 'entry.1050809439',
        timeline: 'entry.92722095',
        message: 'entry.1697574180',
        consent: 'entry.1699585715'
      }
    },
    joinForm: {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSeuKAt-ygU_H2QF4p_YorX4ocQnyg39uMEuTZAVVR7yZn2x6Q/formResponse',
      fields: {
        company_name: 'entry.1457967905',
        contact_name: 'entry.651589113',
        contact_email: 'entry.1878544924',
        contact_phone: 'entry.392709829',
        category_text: 'entry.2045509274',
        category_code: 'entry.1720341585',
        country: 'entry.963663999',
        city: 'entry.86553278',
        hs_codes: 'entry.2094777712',
        us_export_history: 'entry.1542602152',
        export_exp: 'entry.671029187',
        us_lane_proof: 'entry.548889952',
        markets: 'entry.624512594',
        message: 'entry.1111776507',
        consent: 'entry.1784116817'
      },
      languageEntry: 'entry.1651000454'
    },
    contactForm: {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLSdZZ7Tv2vjPjoZiKZ8n6cxpoHSnhiDiSTibccE6CNGRv1oCgQ/formResponse',
      fields: {
        name: 'entry.2091013708',
        email: 'entry.430216211',
        side: 'entry.237071312',
        message: 'entry.528832180',
        consent: 'entry.1369859178'
      }
    },
    sampleForm: {
      url: 'https://docs.google.com/forms/d/e/1FAIpQLScRpv-KzpJzi7UCtx5Fq3RW6dydXAqRuZ9Jwo-IXvZ90SCEbQ/formResponse',
      fields: {
        company_name: 'entry.97182548',
        company_website: 'entry.952424052',
        country: 'entry.407777473',
        product: 'entry.819774452',
        category: 'entry.1681982415',
        monthly_volume: 'entry.838006554',
        delivery_address: 'entry.1531507883',
        contact_name: 'entry.1505453286',
        contact_email: 'entry.928790351',
        consent: 'entry.1404819430'
      }
    }
  };

  function fieldSubmitValue(form, name) {
    var el = form.elements[name];
    if (!el) return '';
    if (el.type === 'checkbox') return el.checked ? 'Yes' : '';
    if (el.tagName === 'SELECT') {
      var opt = el.options[el.selectedIndex];
      if (!opt || !String(opt.value || '').trim()) return '';
      return String(opt.textContent || opt.value || '').trim();
    }
    return String(el.value || '').trim();
  }

  function buildGoogleFormBody(form, spec) {
    var params = new URLSearchParams();
    Object.keys(spec.fields).forEach(function (name) {
      var v = fieldSubmitValue(form, name);
      if (v) params.append(spec.fields[name], v);
    });
    if (spec.languageEntry) {
      var lang = (document.documentElement.lang || 'en').trim();
      params.append(spec.languageEntry, lang + ' ' + window.location.pathname);
    }
    return params;
  }

  function wireLeadForm(formId, successId) {
    var form = document.getElementById(formId);
    var success = document.getElementById(successId);
    var note = form && form.querySelector('.form-note');
    var noteText = note ? note.textContent : '';
    var spec = GOOGLE_FORMS[formId];
    if (!form || !spec) return;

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
      var btn = form.querySelector('[type="submit"]');
      var btnText = btn ? btn.textContent : '';
      if (btn) {
        btn.disabled = true;
        btn.textContent = t('Sending…');
      }
      if (note) {
        note.textContent = t('Sending…');
        note.className = 'form-note';
      }
      var summary = formId === 'sampleForm' ? sampleSummary(form) : serializeForm(form);
      fetch(spec.url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: buildGoogleFormBody(form, spec).toString()
      }).then(function () {
        form.classList.add('is-hidden');
        if (success) {
          success.classList.add('show');
          if (formId === 'rfqForm') showLocalSummary('rfqSummary', 'rfqCopySummary', summary);
          if (formId === 'joinForm') showLocalSummary('joinSummary', 'joinCopySummary', summary);
          if (formId === 'sampleForm') showLocalSummary('sampleSummary', 'sampleCopySummary', summary);
          success.focus();
        }
      }).catch(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = btnText;
        }
        if (note) {
          note.textContent = t('Could not send. Check your connection and try again.');
          note.className = 'form-note err';
        }
      });
    });
  }


  // Sample request page (catalog): fill Product and category from #product=&cat=, falling back to ?product=&cat=.
  var SAMPLE_PRODUCTS = {"cashew-raw-white-w180":"Raw white cashew kernels W180","cashew-raw-white-w210":"Raw white cashew kernels W210","cashew-raw-white-kernels":"Raw white cashew kernels W240","cashew-raw-white-w320":"Raw white cashew kernels W320","cashew-raw-white-w450":"Raw white cashew kernels W450","cashew-scorched-wholes":"Scorched whole cashew kernels (SW)","cashew-dessert-wholes":"Dessert whole cashew kernels (DW)","cashew-splits-pieces":"Cashew splits (S)","cashew-butts":"Cashew butts (B)","cashew-lwp":"Cashew large white pieces (LWP)","cashew-swp":"Cashew small white pieces (SWP)","cashew-baby-bits":"Cashew baby bits (BB)","cashew-roasted-salted-w180-skinless":"Roasted salted cashews, skinless W180","cashew-roasted-salted-skinless":"Roasted salted cashews, skinless W240","cashew-roasted-salted-w320-skinless":"Roasted salted cashews, skinless W320","cashew-roasted-salted-w210-skin-on":"Roasted salted cashews, skin-on W210","cashew-roasted-salted-skin-on":"Roasted salted cashews, skin-on W240","cashew-roasted-salted-w320-skin-on":"Roasted salted cashews, skin-on W320","cashew-roasted-unsalted-w180-skin-on":"Roasted unsalted cashews, skin-on W180","cashew-roasted-unsalted-w210-skin-on":"Roasted unsalted cashews, skin-on W210","cashew-roasted-unsalted-w240-skin-on":"Roasted unsalted cashews, skin-on W240","cashew-roasted-unsalted":"Roasted unsalted cashews, skin-on W320","cashew-roasted-unsalted-skinless":"Roasted unsalted cashews, skinless","cashew-garlic-chili":"Garlic chili cashews","cashew-wasabi":"Wasabi-coated cashews","cashew-cheese":"Cheese-flavored cashews","cashew-sesame":"Sesame-coated cashews","cashew-honey-roasted":"Honey-roasted cashews","cashew-organic-kernels":"Organic raw white cashew kernels","cashew-raw-in-shell":"Raw cashew nuts in shell (RCN)","black-pepper-black-500gl":"Black pepper, 500 g/l","black-pepper-black-550gl":"Black pepper, 550 g/l","black-pepper-black-570gl":"Black pepper, 570 g/l","black-pepper-asta":"ASTA-quality black pepper","black-pepper-black-steam-sterilized":"Steam-sterilized black pepper","black-pepper-pinheads-light":"Light black pepper (pinheads and light berries)","black-pepper-white-pepper":"White pepper, whole","black-pepper-white-sterilized":"White pepper, steam-sterilized","black-pepper-green-dried":"Dried green peppercorns","black-pepper-ground-black":"Ground black pepper","black-pepper-cracked":"Cracked and coarse black pepper","black-pepper-ground-white":"Ground white pepper","black-pepper-organic":"Organic black pepper","coffee-green-robusta-g1":"Green Robusta, Grade 1, screen 16","coffee-green-robusta-g1-s18":"Green Robusta, Grade 1, screen 18","coffee-green-robusta-g2":"Green Robusta, Grade 2, screen 13","coffee-wet-processed-robusta":"Wet-polished (washed) Robusta","coffee-honey-robusta":"Honey-processed Robusta","coffee-green-arabica":"Green Arabica, Brazil natural","coffee-arabica-colombia-washed":"Green Arabica, Colombian-type washed","coffee-arabica-ethiopia":"Green Arabica, Ethiopian-type heirloom","coffee-arabica-central-america-shb":"Green Arabica, Central American high-grown","coffee-specialty-arabica":"Specialty-grade green Arabica","coffee-organic-green":"Organic green coffee (Robusta or Arabica)","coffee-roasted-whole-bean":"Roasted whole-bean coffee","coffee-roasted-ground":"Roasted ground coffee","coffee-instant-spray-dried":"Instant coffee, spray-dried","coffee-instant-freeze-dried":"Instant coffee, freeze-dried","coffee-decaf-green":"Decaffeinated green coffee","dried-fruit-soft-dried-mango":"Soft-dried mango slices","dried-fruit-dried-mango-low-sugar":"Dried mango, no added sugar","dried-fruit-dried-pineapple":"Dried pineapple rings and chunks","dried-fruit-dried-papaya":"Dried papaya spears","dried-fruit-dried-jackfruit":"Dried jackfruit","dried-fruit-dried-dragon-fruit":"Dried dragon fruit slices","dried-fruit-dried-longan":"Dried longan","dried-fruit-banana-chips":"Banana chips","dried-fruit-coconut-chips":"Coconut chips","dried-fruit-apple-chips":"Dried apple chips","dried-fruit-raisins":"Raisins","dried-fruit-dates-medjool":"Medjool dates","dried-fruit-dates-deglet-nour":"Deglet Nour dates","dried-fruit-apricots":"Dried apricots","dried-fruit-prunes":"Pitted prunes","dried-fruit-cranberries":"Dried cranberries, sweetened","dried-fruit-figs":"Dried figs","dried-fruit-freeze-dried-mango":"Freeze-dried mango","dried-fruit-freeze-dried-strawberry":"Freeze-dried strawberry","dried-fruit-mixed-tropical":"Mixed dried tropical fruit","plastics-pet-bottles":"PET beverage bottles","plastics-pet-bottles-large":"PET bottles, 1.5–5 L","plastics-pet-boston-round":"PET Boston round bottles","plastics-hdpe-bottles":"HDPE bottles","plastics-hdpe-jugs":"HDPE jugs with handle","plastics-pp-squeeze-bottles":"PP squeeze and sauce bottles","plastics-trigger-spray-bottles":"Spray bottles with trigger","plastics-lotion-pump-bottles":"Lotion pump bottles","plastics-jars":"Wide-mouth plastic jars","plastics-cosmetic-jars":"Cosmetic cream jars","plastics-caps-closures":"Screw caps and lids","plastics-flip-top-caps":"Flip-top and disc-top caps","plastics-pet-preforms":"PET preforms","plastics-food-containers":"Food containers with lids","plastics-takeout-containers":"Microwavable takeout containers","plastics-clamshell-containers":"Clamshell containers","plastics-deli-containers":"Deli containers with lids","plastics-trays":"Thermoformed trays","plastics-lunch-boxes":"Bento and lunch boxes","plastics-disposable-cups":"Disposable cups and lids","plastics-kitchenware-cups":"Reusable cups and tumblers","plastics-cutlery":"Plastic cutlery","plastics-bags-pouches":"Zipper bags (PE)","plastics-stand-up-pouches":"Stand-up pouches with zipper","plastics-vacuum-pouches":"Vacuum pouches","plastics-carrier-bags":"Carrier and T-shirt bags","plastics-garbage-bags":"Trash bags on rolls","plastics-stretch-film":"Pallet stretch film","plastics-cling-film":"Food cling film","plastics-storage-boxes":"Household storage boxes","plastics-stackable-crates":"Stackable storage crates","plastics-folding-crates":"Folding crates","plastics-produce-crates":"Ventilated produce crates","plastics-pallets":"Plastic pallets","plastics-pails-drums":"Pails and drums","plastics-kitchen-canisters":"Airtight kitchen canisters","plastics-laundry-baskets":"Laundry baskets and hampers","plastics-buckets-basins":"Buckets and wash basins","plastics-trash-bins":"Waste bins","plastics-hangers":"Plastic hangers","plastics-organizers":"Drawer organizers and trays","plastics-planters":"Garden pots and planters","plastics-tableware":"Reusable plates and bowls","furniture-dining-chairs":"Solid wood dining chairs","furniture-upholstered-dining-chairs":"Upholstered dining chairs","furniture-dining-tables":"Dining tables","furniture-round-dining-tables":"Round dining tables","furniture-dining-sets":"Dining sets (table and chairs)","furniture-bar-stools":"Bar and counter stools","furniture-dining-benches":"Dining benches","furniture-sofas":"Sofas","furniture-sectionals":"Sectional sofas","furniture-accent-chairs":"Accent chairs and armchairs","furniture-recliners":"Recliners","furniture-coffee-tables":"Coffee tables","furniture-side-tables":"Side and end tables","furniture-console-tables":"Console tables","furniture-tv-stands":"TV stands and media consoles","furniture-bookcases":"Bookcases and shelving","furniture-cabinets-sideboards":"Sideboards and cabinets","furniture-ottomans-benches":"Ottomans and storage benches","furniture-beds":"Bed frames (solid wood)","furniture-upholstered-beds":"Upholstered beds and headboards","furniture-bunk-beds":"Bunk beds","furniture-bedroom-case-goods":"Nightstands and bedside tables","furniture-dressers":"Dressers and chests","furniture-wardrobes":"Wardrobes and armoires","furniture-foam-mattresses":"Foam mattresses","furniture-spring-mattresses":"Innerspring and hybrid mattresses","furniture-office-desks":"Desks","furniture-standing-desks":"Height-adjustable desks","furniture-office-chairs":"Office chairs","furniture-filing-cabinets":"Filing cabinets","furniture-outdoor":"Outdoor wood furniture (teak, acacia, eucalyptus)","furniture-outdoor-aluminum":"Outdoor aluminum furniture","furniture-outdoor-wicker-sets":"Outdoor wicker sofa sets","furniture-sun-loungers":"Sun loungers","furniture-outdoor-benches":"Outdoor benches","furniture-rattan-wicker":"Rattan accent chairs","furniture-rattan-tables-shelves":"Rattan and bamboo tables and shelves","furniture-kids-table-chairs":"Kids' table and chair sets","furniture-kids-bookcases":"Kids' bookcases and toy storage","cashew-flavored-coated":"Flavored and coated cashews (garlic chili, wasabi, cheese and more)","cashew-raw-white-w500":"Raw white cashew kernels W500","cashew-raw-white-w240-pasteurized":"Raw white cashew kernels W240, steam-pasteurized","cashew-raw-white-w320-pasteurized":"Raw white cashew kernels W320, steam-pasteurized","cashew-scorched-sw240":"Scorched whole cashew kernels SW240","cashew-scorched-sw320":"Scorched whole cashew kernels SW320","cashew-scorched-sw450":"Scorched whole cashew kernels SW450","cashew-scorched-pieces":"Scorched cashew pieces (SP / SSP)","cashew-roasted-pieces":"Roasted salted cashew pieces","cashew-roasted-lightly-salted":"Roasted lightly salted cashews W240","cashew-roasted-unsalted-w240-skinless":"Roasted unsalted cashews, skinless W240","cashew-bbq":"BBQ cashews","cashew-salt-pepper":"Salt and pepper cashews","cashew-chili-lime":"Chili lime cashews","cashew-caramel":"Caramel cashews","cashew-coconut-coated":"Coconut-coated cashews","cashew-dark-chocolate":"Dark chocolate-coated cashews","cashew-milk-chocolate":"Milk chocolate-coated cashews","cashew-ginger":"Ginger cashews","cashew-curry":"Curry-spiced cashews","cashew-sour-cream-onion":"Sour cream and onion cashews","cashew-diced-raw":"Raw diced cashews","cashew-diced-roasted":"Roasted diced cashews","cashew-roasted-halves":"Roasted salted cashew halves","cashew-flour":"Cashew flour (meal)","cashew-butter-smooth":"Cashew butter, smooth","cashew-butter-crunchy":"Cashew butter, crunchy","cashew-paste":"Raw cashew paste (dairy-free base)","cashew-organic-w180":"Organic raw white cashew kernels W180","cashew-organic-w320":"Organic raw white cashew kernels W320","cashew-organic-pieces":"Organic cashew pieces","cashew-organic-roasted-salted":"Organic roasted salted cashews","cashew-organic-roasted-unsalted":"Organic roasted unsalted cashews","cashew-rcn-west-africa":"Raw cashew nuts in shell, West African type","cashew-rcn-east-africa":"Raw cashew nuts in shell, East African type","cashew-rcn-southeast-asia":"Raw cashew nuts in shell, Southeast Asian type","black-pepper-tellicherry-tgeb":"Tellicherry TGEB black pepper","black-pepper-malabar-mg1":"Malabar garbled black pepper MG1","black-pepper-lampong-black":"Lampong black pepper","black-pepper-sarawak-black":"Sarawak black pepper","black-pepper-muntok-white":"Muntok white pepper","black-pepper-sarawak-white":"Sarawak white pepper","black-pepper-white-630gl":"White pepper 630 g/l","black-pepper-brazil-white":"Brazilian white pepper","black-pepper-green-brine":"Green peppercorns in brine","black-pepper-ground-black-sterilized":"Ground black pepper, steam-sterilized","black-pepper-ground-black-fine":"Fine ground black pepper","black-pepper-ground-black-coarse":"Coarse ground black pepper","black-pepper-ground-white-sterilized":"Ground white pepper, steam-sterilized","black-pepper-ground-black-asta":"Ground black pepper, ASTA clean","black-pepper-organic-white":"Organic white pepper","black-pepper-organic-ground":"Organic ground black pepper","black-pepper-kampot-black":"Kampot black pepper","black-pepper-kampot-red":"Kampot red pepper","black-pepper-kampot-white":"Kampot white pepper","black-pepper-long-pepper":"Long pepper (Piper longum)","black-pepper-cubeb":"Cubeb pepper (Piper cubeba)","coffee-robusta-brazil-conilon":"Brazilian Conilon Robusta, natural","coffee-robusta-uganda-s15":"Uganda Robusta screen 15","coffee-robusta-india-cherry-ab":"India Robusta Cherry AB","coffee-robusta-indonesia-g4":"Indonesia Robusta Grade 4","coffee-robusta-cote-divoire-g2":"Côte d'Ivoire Robusta Grade 2","coffee-arabica-brazil-pulped-natural":"Brazilian Arabica, pulped natural","coffee-arabica-kenya-aa":"Kenya AA washed Arabica","coffee-arabica-tanzania-peaberry":"Tanzania peaberry Arabica","coffee-arabica-costa-rica-shb":"Costa Rica SHB Arabica, washed","coffee-arabica-sumatra-wet-hulled":"Sumatra wet-hulled Arabica","coffee-arabica-mexico-washed":"Mexican washed Arabica","coffee-arabica-rwanda-washed":"Rwanda washed Arabica","coffee-arabica-monsooned-malabar":"Monsooned Malabar Arabica","coffee-arabica-vietnam-highland":"Vietnamese highland Arabica","coffee-specialty-fine-robusta":"Fine Robusta (specialty-grade)","coffee-specialty-anaerobic":"Anaerobic-process Arabica","coffee-specialty-honey":"Honey-process Arabica","coffee-specialty-ethiopia-natural":"Ethiopian natural Arabica, specialty","coffee-specialty-gesha":"Gesha variety Arabica","coffee-specialty-microlot":"Single-farm microlot Arabica","coffee-roasted-espresso-blend":"Espresso blend, whole bean","coffee-roasted-arabica-medium":"Arabica medium roast, whole bean","coffee-roasted-robusta-dark":"Robusta dark roast, whole bean","coffee-roasted-light-filter":"Light roast filter coffee, whole bean","coffee-roasted-single-origin":"Single-origin roasted coffee, whole bean","coffee-roasted-ground-espresso":"Espresso ground coffee, fine","coffee-roasted-ground-filter":"Filter ground coffee, medium","coffee-roasted-ground-coldbrew":"Cold brew ground coffee, coarse","coffee-roasted-flavored":"Flavored roasted coffee (vanilla, hazelnut)","coffee-decaf-water-process":"Water-process decaf green coffee","coffee-decaf-ethyl-acetate":"Sugarcane (ethyl acetate) decaf green coffee","coffee-decaf-co2":"CO2-process decaf green coffee","coffee-decaf-robusta-green":"Decaf Robusta green coffee","coffee-decaf-roasted-whole":"Decaf roasted coffee, whole bean","coffee-decaf-roasted-ground":"Decaf roasted coffee, ground","coffee-decaf-instant":"Decaf instant coffee, freeze-dried","coffee-instant-agglomerated":"Agglomerated instant coffee","coffee-instant-robusta-powder":"Instant Robusta coffee powder","coffee-instant-3in1":"3-in-1 instant coffee sachets","coffee-instant-2in1":"2-in-1 instant coffee sachets, no sugar","coffee-instant-cappuccino-mix":"Cappuccino instant premix","coffee-instant-liquid-concentrate":"Liquid coffee extract concentrate","coffee-instant-cold-brew-concentrate":"Cold brew coffee concentrate","coffee-instant-pods":"Coffee pods and capsules","dried-fruit-dried-guava":"Dried guava slices","dried-fruit-dried-lychee":"Dried lychee","dried-fruit-dried-tamarind":"Dried tamarind (pressed block or pods)","dried-fruit-mango-crisps":"Mango crisps (vacuum-fried)","dried-fruit-pineapple-crisps":"Pineapple crisps (vacuum-fried)","dried-fruit-jackfruit-chips":"Jackfruit chips (vacuum-fried)","dried-fruit-pear-crisps":"Pear crisps (air-dried)","dried-fruit-plantain-chips":"Plantain chips","dried-fruit-banana-chips-honey":"Honey-coated banana chips","dried-fruit-coconut-chips-flavored":"Flavored coconut chips","dried-fruit-sultanas":"Sultanas","dried-fruit-golden-raisins":"Golden raisins","dried-fruit-currants":"Zante currants","dried-fruit-dates-ajwa":"Ajwa dates","dried-fruit-dates-sukkari":"Sukkari dates","dried-fruit-dates-mazafati":"Mazafati dates","dried-fruit-dried-blueberries":"Dried blueberries","dried-fruit-dried-cherries":"Dried cherries","dried-fruit-dried-mulberries":"Dried mulberries","dried-fruit-apple-rings":"Dried apple rings","dried-fruit-dried-pears":"Dried pear halves","dried-fruit-dried-peaches":"Dried peach halves","dried-fruit-freeze-dried-banana":"Freeze-dried banana slices","dried-fruit-freeze-dried-pineapple":"Freeze-dried pineapple pieces","dried-fruit-freeze-dried-dragon-fruit":"Freeze-dried dragon fruit","dried-fruit-freeze-dried-jackfruit":"Freeze-dried jackfruit","dried-fruit-freeze-dried-blueberry":"Freeze-dried blueberries","dried-fruit-freeze-dried-raspberry":"Freeze-dried raspberries","dried-fruit-freeze-dried-apple":"Freeze-dried apple pieces","dried-fruit-freeze-dried-kiwi":"Freeze-dried kiwi slices","dried-fruit-mix-tropical-coconut":"Tropical mix with coconut chips","dried-fruit-mix-muesli":"Muesli fruit mix (raisins, apple, apricot)","dried-fruit-mix-berry":"Dried berry mix (cranberry, blueberry, cherry)","dried-fruit-mix-mediterranean":"Mediterranean mix (apricot, fig, date)","dried-fruit-mix-exotic":"Exotic mix (jackfruit, dragon fruit, longan)","dried-fruit-mix-trio":"Mango, pineapple and papaya trio","dried-fruit-mix-fruit-nut":"Fruit and nut trail mix","plastics-pet-straight-jars":"PET straight-sided jars","plastics-honey-jars":"PET and PP honey and sauce jars","plastics-tamper-evident-caps":"Tamper-evident caps","plastics-child-resistant-caps":"Child-resistant caps","plastics-push-pull-caps":"Push-pull sports caps","plastics-poly-mailers":"Poly mailer bags","plastics-freezer-bags":"Zipper freezer bags","plastics-produce-roll-bags":"Produce bags on a roll","plastics-shrink-film":"Shrink film (POF / PE)","plastics-bubble-wrap":"Bubble wrap rolls","plastics-pe-foam-sheet":"PE foam sheet and roll","plastics-mulch-film":"Agricultural mulch film","plastics-greenhouse-film":"Greenhouse film","plastics-pallet-cover":"Pallet covers and top sheets","plastics-tote-boxes-lids":"Tote boxes with attached lid","plastics-jerry-cans":"Plastic jerry cans","plastics-beverage-crates":"Beverage bottle crates","plastics-cutting-boards":"Plastic cutting boards","plastics-dish-racks":"Dish drying racks","plastics-clothespins":"Plastic clothespins","plastics-sports-water-bottles":"Reusable sports water bottles","plastics-ice-cube-trays":"Ice cube trays","plastics-disposable-plates":"Disposable plastic plates","plastics-drinking-straws":"Plastic drinking straws","plastics-portion-cups":"Portion cups and sauce cups","plastics-cup-lids":"Cup lids","plastics-stirrers":"Plastic stirrers and coffee stirrers","plastics-soup-containers":"Soup containers with lids","plastics-sushi-trays":"Sushi trays with lids","plastics-egg-trays":"Egg trays and cartons","plastics-salad-bowls":"Salad bowls with lids","furniture-counter-height-tables":"Counter-height dining tables","furniture-bistro-tables":"Bistro and café tables","furniture-storage-beds":"Storage beds (drawer or lift-up)","furniture-headboards":"Standalone headboards","furniture-vanities":"Dressing tables and vanities","furniture-daybeds":"Daybeds","furniture-latex-mattresses":"Latex mattresses","furniture-memory-foam-toppers":"Memory foam mattress toppers","furniture-latex-toppers":"Latex toppers","furniture-pillows":"Bed pillows (memory foam, latex, fiber)","furniture-box-springs":"Box springs and bed foundations","furniture-crib-mattresses":"Crib mattresses","furniture-futon-mattresses":"Futon and tatami mattresses","furniture-conference-tables":"Conference tables","furniture-executive-desks":"Executive desks","furniture-credenzas":"Office credenzas","furniture-gaming-chairs":"Gaming chairs","furniture-visitor-chairs":"Visitor and guest chairs","furniture-reception-desks":"Reception desks","furniture-outdoor-dining-tables":"Outdoor dining tables (teak and acacia)","furniture-outdoor-stacking-chairs":"Stackable outdoor chairs","furniture-adirondack-chairs":"Adirondack chairs","furniture-garden-swing-seats":"Garden swing seats and porch swings","furniture-folding-garden-chairs":"Folding garden chairs","furniture-rattan-dining-sets":"Rattan dining sets","furniture-rattan-sofa-sets":"Rattan sofa sets","furniture-rattan-beds":"Rattan and cane beds","furniture-rattan-bar-stools":"Rattan bar stools","furniture-rattan-rocking-chairs":"Rattan rocking chairs","furniture-water-hyacinth-chairs":"Water hyacinth and seagrass chairs","furniture-rattan-sideboards":"Rattan sideboards and cabinets","furniture-toddler-beds":"Toddler beds","furniture-cribs":"Cribs","furniture-kids-desk-sets":"Kids desk and chair sets","furniture-toy-chests":"Toy chests and storage benches","furniture-kids-wardrobes":"Kids wardrobes","furniture-kids-step-stools":"Kids step stools","furniture-high-chairs":"High chairs","furniture-hall-trees":"Hall trees and coat stands","furniture-shoe-cabinets":"Shoe cabinets","furniture-shoe-benches":"Shoe benches","furniture-coat-racks":"Floor-standing coat racks","furniture-wine-racks":"Wine racks","furniture-display-cabinets":"Display cabinets","furniture-room-dividers":"Room dividers and folding screens","furniture-storage-cube-units":"Cube storage units","furniture-kitchen-islands":"Kitchen islands","furniture-kitchen-carts":"Kitchen carts and trolleys","furniture-pantry-cabinets":"Pantry cabinets","furniture-bakers-racks":"Baker's racks","furniture-bar-carts":"Bar carts","furniture-bar-cabinets":"Home bar cabinets","furniture-wine-cabinets":"Wine cabinets","furniture-buffet-hutches":"Buffet and hutch cabinets","furniture-cafe-bentwood-chairs":"Café bentwood chairs","furniture-restaurant-booths":"Restaurant booth seating","furniture-banquet-chairs":"Stackable banquet chairs","furniture-cafe-tables":"Café table sets","furniture-hotel-headboards":"Hotel headboards","furniture-lounge-chairs":"Lounge and club chairs","furniture-hotel-nightstands":"Hotel nightstands","furniture-folding-banquet-tables":"Folding banquet tables"};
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
    var hash = (window.location.hash || '').replace(/^#/, '');
    var q = (hash && hash.indexOf('=') !== -1) ? new URLSearchParams(hash) : new URLSearchParams(window.location.search);
    if (!(q.get('product') || q.get('cat')) && window.location.search) {
      q = new URLSearchParams(window.location.search);
    }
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

  wireLeadForm('rfqForm', 'rfqSuccess');
  wireLeadForm('joinForm', 'joinSuccess');
  wireLeadForm('contactForm', 'contactSuccess');
  wireLeadForm('sampleForm', 'sampleSuccess');
  // Product-group carousels on catalog product pages: arrows for each .catalog-carousel. Without JS the row still scrolls (CSS).
  (function () {
    var wraps = document.querySelectorAll('.catalog-carousel');
    if (!wraps.length) return;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
    function arrow(dir) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'catalog-carousel-btn catalog-carousel-' + (dir < 0 ? 'prev' : 'next');
      b.setAttribute('aria-label', dir < 0 ? 'Previous products' : 'Next products');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (dir < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7') + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.hidden = true;
      return b;
    }
    Array.prototype.forEach.call(wraps, function (wrap) {
      var track = wrap.querySelector('.catalog-grid');
      if (!track || wrap.querySelector('.catalog-carousel-btn')) return;
      var prev = arrow(-1);
      var next = arrow(1);
      if (track.id) { prev.setAttribute('aria-controls', track.id); next.setAttribute('aria-controls', track.id); }
      var group = wrap.parentElement;
      group.appendChild(prev);
      group.appendChild(next);
      function maxScroll() { return track.scrollWidth - track.clientWidth; }
      function place() {
        var h2 = group.querySelector('h2');
        if (!h2) return;
        var gr = group.getBoundingClientRect();
        var hr = h2.getBoundingClientRect();
        var top = Math.round(hr.top - gr.top + (hr.height - 44) / 2) + 'px';
        prev.style.top = next.style.top = top;
      }
      function update() {
        var max = maxScroll();
        var fits = max <= 2;
        var x = track.scrollLeft;
        prev.hidden = fits || x <= 2;
        next.hidden = fits || x >= max - 2;
        place();
      }
      function step() {
        var card = track.querySelector('.catalog-card');
        var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        var unit = card ? card.getBoundingClientRect().width + gap : track.clientWidth;
        var n = Math.max(1, Math.floor((track.clientWidth + gap + 1) / unit));
        return n * unit;
      }
      function go(dir) {
        var smooth = !(reduceMotion && reduceMotion.matches);
        var left = Math.max(0, Math.min(maxScroll(), track.scrollLeft + dir * step()));
        if (track.scrollTo) track.scrollTo({ left: left, behavior: smooth ? 'smooth' : 'auto' });
        else track.scrollLeft = left;
      }
      function refocus(btn, other) {
        if (btn.hidden && document.activeElement === btn) {
          if (!other.hidden) other.focus();
          else track.focus();
        }
      }
      prev.addEventListener('click', function () { go(-1); setTimeout(function () { refocus(prev, next); }, 450); });
      next.addEventListener('click', function () { go(1); setTimeout(function () { refocus(next, prev); }, 450); });
      track.addEventListener('keydown', function (e) {
        if (e.target !== track || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
        else if (e.key === 'Home') { e.preventDefault(); track.scrollTo({ left: 0, behavior: 'auto' }); }
        else if (e.key === 'End') { e.preventDefault(); track.scrollTo({ left: maxScroll(), behavior: 'auto' }); }
      });
      var ticking = false;
      track.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () { ticking = false; update(); });
      }, { passive: true });
      if ('ResizeObserver' in window) {
        var ro = new ResizeObserver(update);
        ro.observe(track);
      } else {
        window.addEventListener('resize', update);
      }
      track.addEventListener('load', update, true);
      update();
    });
  })();
})();
