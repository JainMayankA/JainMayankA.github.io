(function () {
  'use strict';

  /* ---------- Region-aware contact details (no UI) ---------- */
  var US_ZONE = new RegExp(
    '^(?:US/.+|Pacific/Honolulu|America/(?:' +
    'New_York|Detroit|Chicago|Indiana/.+|Kentucky/.+|Menominee|North_Dakota/.+|' +
    'Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Nome|Sitka|Yakutat|Adak|' +
    // Older aliases that some browsers still report for Indiana and Kentucky
    'Indianapolis|Fort_Wayne|Louisville' +
    '))$'
  );

  var timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (US_ZONE.test(timeZone)) {
    var badge = document.getElementById('location-badge');
    var phone = document.getElementById('phone-chip');
    var usPhone = '(682) 279-1737';

    badge.textContent = 'Tempe, AZ · H1B · Open to Relocation';
    phone.querySelector('.chip-text').textContent = usPhone;
    phone.setAttribute('data-copy', usPhone);
    phone.setAttribute('aria-label', 'Copy phone number ' + usPhone);
  }

  /* ---------- Role-lens filter ---------- */
  var filterBar = document.querySelector('.filters');
  var bullets = document.querySelectorAll('.bullets li[data-domains]');
  var filterStatus = document.getElementById('filter-status');

  filterBar.hidden = false;
  filterBar.addEventListener('click', function (event) {
    var button = event.target.closest('button[data-filter]');
    if (!button) return;
    var filter = button.getAttribute('data-filter');
    var matches = 0;

    filterBar.querySelectorAll('button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b === button));
    });
    bullets.forEach(function (li) {
      var match = li.getAttribute('data-domains').split(' ').indexOf(filter) !== -1;
      li.classList.toggle('is-match', filter !== 'all' && match);
      li.classList.toggle('is-dim', filter !== 'all' && !match);
      if (match) matches++;
    });
    filterStatus.textContent = filter === 'all'
      ? 'Showing all experience'
      : matches + ' bullets highlighted for ' + button.textContent;
  });

  /* ---------- Copy to clipboard ---------- */
  var copyStatus = document.getElementById('copy-status');

  document.querySelectorAll('button[data-copy]').forEach(function (button) {
    var label = button.querySelector('.chip-hint') || button.querySelector('.chip-text');
    var original = label.textContent;
    var timer;

    button.addEventListener('click', function () {
      var value = button.getAttribute('data-copy');
      function done(ok) {
        clearTimeout(timer);
        label.textContent = ok ? 'Copied' : 'Failed';
        button.classList.toggle('is-copied', ok);
        copyStatus.textContent = ok ? 'Copied ' + value : 'Could not copy. The value is ' + value;
        timer = setTimeout(function () {
          label.textContent = original;
          button.classList.remove('is-copied');
          copyStatus.textContent = '';
        }, 1800);
        // Clipboard refused: show the value so it can be copied by hand
        if (!ok) window.prompt('Copy:', value);
      }

      if (!navigator.clipboard) return done(false);
      navigator.clipboard.writeText(value).then(
        function () { done(true); },
        function () { done(false); }
      );
    });
  });

  /* ---------- Save PDF ---------- */
  document.getElementById('save-pdf').addEventListener('click', function () {
    window.print();
  });

  /* ---------- Mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var toggle = header.querySelector('.menu-toggle');

  // Without JavaScript the links stay visible in a row, so collapse them only now
  document.documentElement.classList.add('has-menu');

  function setMenu(open) {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', function () {
    var open = !header.classList.contains('menu-open');
    setMenu(open);
    if (open) header.querySelector('nav a').focus({ preventScroll: true });
  });
  // Close after choosing a link, tapping elsewhere or pressing Escape
  document.addEventListener('click', function (event) {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !header.classList.contains('menu-open')) return;
    setMenu(false);
    toggle.focus();
  });

  /* ---------- Scroll spy ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-header nav a'));
  var sections = links.map(function (a) {
    return document.getElementById(a.getAttribute('href').slice(1));
  });
  var brand = header.querySelector('.brand');
  var title = document.querySelector('h1');
  var current = null;
  var queued = false;

  function spy() {
    queued = false;
    // Monogram while the large name is on screen, full name after it scrolls away
    brand.classList.toggle('is-compact', title.getBoundingClientRect().bottom > header.offsetHeight);
    var line = header.offsetHeight + window.innerHeight * 0.25;
    var active = null;

    sections.forEach(function (section, i) {
      if (section.getBoundingClientRect().top <= line) active = links[i];
    });
    // The closing banner has no nav link of its own
    if (document.getElementById('contact').getBoundingClientRect().top <= line) active = null;

    if (active === current) return;
    if (current) {
      current.classList.remove('active');
      current.removeAttribute('aria-current');
    }
    current = active;
    if (current) {
      current.classList.add('active');
      current.setAttribute('aria-current', 'location');
    }
  }

  function queueSpy() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(spy);
  }

  window.addEventListener('scroll', queueSpy, { passive: true });
  window.addEventListener('resize', queueSpy);
  spy();
})();
