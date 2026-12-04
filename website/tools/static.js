// Replaces the parts of the old WordPress theme that needed a server:
// booking, contact and newsletter forms open WhatsApp with the details filled in,
// and the search boxes filter the tour and activity lists in the browser.
(function () {
  var WA = '917357575724';

  function openWhatsApp(text) {
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
    if (!window.open(url, '_blank')) location.href = url;
  }

  function labelFor(el) {
    var l = el.id && document.querySelector('label[for="' + el.id + '"]');
    if (!l) {
      var g = el.closest('.form-group, .wpforms-field, .guest-wrapper, li, p');
      l = g && g.querySelector('label');
    }
    return ((l && l.textContent) || el.placeholder || el.name).replace(/\s+/g, ' ').replace('*', '').trim();
  }

  function formText(form) {
    var lines = [];
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || /hidden|submit|button|checkbox|radio/.test(el.type) || el.closest('[style*="display: none"]')) return;
      if (/^(check_in_out|guest_title\[\]|g-recaptcha-hidden)$/.test(el.name)) return;
      var v = el.tagName === 'SELECT' ? el.options[el.selectedIndex] && el.options[el.selectedIndex].text : el.value;
      if (v && String(v).trim() && v !== '0') lines.push(labelFor(el) + ': ' + String(v).trim());
    });
    return lines.join('\n');
  }

  var SEARCH = { '/tour-search-sidebar/': '/top-search-layout-tour/', '/activity-search-topbar/': '/sidebar-search-layout-activity/', '/hotel-search-halfmap/': '/hotels/' };

  function handle(form, e) {
    var action = (form.getAttribute('action') || '').replace(location.origin, '');
    if (SEARCH[action] || (form.method || '').toLowerCase() === 'get') {
      e.preventDefault();
      var q = (form.querySelector('[name=location_name], [name=s], input[type=text]') || {}).value || '';
      location.href = (SEARCH[action] || action || '/top-search-layout-tour/') + (q ? '?location_name=' + encodeURIComponent(q) : '');
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    if (form.reportValidity && !form.reportValidity()) return;
    var title = (document.querySelector('h1') || {}).textContent || document.title;
    var intro = form.classList.contains('mc4wp-form') ? 'Please add me to your newsletter.'
      : /booking/.test(form.className + form.id) ? 'Booking request: ' + title.trim()
      : 'Enquiry from the website (' + title.trim() + ')';
    openWhatsApp(intro + '\n' + formText(form));
  }

  // Capture phase, so the old theme's AJAX handlers never run.
  document.addEventListener('submit', function (e) { handle(e.target, e); }, true);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[type=submit], input[type=submit], .btn-book-ajax');
    if (b && b.form && (b.form.method || '').toLowerCase() !== 'get') handle(b.form, e);
  }, true);

  // The pages were saved on one day; show today's date in the booking boxes instead.
  document.addEventListener('DOMContentLoaded', function () {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var today = p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
    document.querySelectorAll('.check-in-input, .check-out-input').forEach(function (i) { i.value = today; });
    document.querySelectorAll('.check-in-render').forEach(function (r) { r.textContent = today; });
    document.querySelectorAll('[data-availability-date]').forEach(function (e) { e.setAttribute('data-availability-date', p(d.getMonth() + 1) + '/' + p(d.getDate()) + '/' + d.getFullYear()); });
  });

  // ?location_name=Manali on a list page: show only matching tours/activities.
  var q = new URLSearchParams(location.search).get('location_name');
  if (q) {
    document.addEventListener('DOMContentLoaded', function () {
      var cards = new Set();
      document.querySelectorAll('a[href^="/st_tour/"], a[href^="/st_activity/"]').forEach(function (a) {
        var c = a.closest('.services-item, .item-service, [class*="col-"]');
        if (c && !c.closest('header, footer')) cards.add(c);
      });
      var needle = q.toLowerCase(), shown = 0;
      cards.forEach(function (c) {
        var hit = c.textContent.toLowerCase().indexOf(needle) > -1;
        c.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });
      var h = document.querySelector('.search-string, h1, h2');
      if (h) h.insertAdjacentHTML('afterend', '<p class="static-filter-note">' + shown + ' result(s) for “' + needle.replace(/[<>&"]/g, '') + '” · <a href="' + location.pathname + '">Show all</a></p>');
    });
  }
})();
