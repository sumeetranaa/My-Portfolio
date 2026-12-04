/* Shared refinement for the existing case-study demonstrations. */
(function () {
  'use strict';
  var selected = document.querySelector('[data-t="rdName"]');
  if (selected) {
    var readout = selected.parentElement.parentElement.parentElement;
    readout.classList.add('palette-selection');
    readout.setAttribute('role', 'status');
    readout.setAttribute('aria-live', 'polite');
    readout.setAttribute('aria-atomic', 'true');
    readout.parentElement.classList.add('palette-editor');
  }
  var title = document.querySelector('[data-t="bTitle"]');
  if (title) {
    var card = title.closest('.card'), preview = card.parentElement;
    preview.classList.add('component-preview');
    preview.parentElement.classList.add('component-playground');
    var controls = preview.previousElementSibling;
    if (controls) {
      controls.classList.add('component-controls');
      if (controls.firstElementChild) controls.firstElementChild.classList.add('component-controls-grid');
    }
    var stage = card.querySelector('[data-b-style*="bStage"]');
    if (stage) stage.classList.add('component-stage');
    title.parentElement.parentElement.setAttribute('role', 'status');
    title.parentElement.parentElement.setAttribute('aria-atomic', 'true');
  }
  function syncChoices() {
    document.querySelectorAll('button.swt,button.icb,button.tgl,button.wfs,button.rtab,.vcc[data-on-click],.sg button').forEach(function (button) {
      button.setAttribute('aria-pressed', button.classList.contains('on') ? 'true' : 'false');
      if (button.classList.contains('tgl')) {
        button.disabled = button.classList.contains('dis');
        button.setAttribute('aria-disabled', button.disabled ? 'true' : 'false');
      }
    });
    var upcoming = !!document.querySelector('.tp.show[data-b-class*="trUp"]');
    document.querySelectorAll('button.th[data-on-click="goTrU"],button.th[data-on-click="goTrR"]').forEach(function (button) {
      var isUpcoming = button.getAttribute('data-on-click') === 'goTrU';
      button.setAttribute('aria-pressed', isUpcoming === upcoming ? 'true' : 'false');
      button.parentElement.setAttribute('role', 'group');
      button.parentElement.setAttribute('aria-label', 'Payment status');
    });
  }
  var labels = {goBT1:'Button type',goBZ1:'Button size',goBC1:'Button color',goBS1:'Button state',goBLight:'Preview theme',goLight:'Semantic theme',goSp:'Token scale',goF:'Home screen',goB:'Screen comparison',goftB:'First-time home comparison',gortB:'Returning home comparison',goTrU:'Payment status'};
  document.querySelectorAll('.sg').forEach(function (group) {
    var first = group.querySelector('[data-on-click]');
    if (!first) return;
    var label = labels[first.getAttribute('data-on-click')];
    if (label) { group.setAttribute('role', 'group'); group.setAttribute('aria-label', label); }
  });
  syncChoices();
  new MutationObserver(syncChoices).observe(document.querySelector('main') || document.body, {subtree:true,attributes:true,attributeFilter:['class']});
  document.querySelectorAll('.si span').forEach(function (label) {
    if (!label.children.length && /^(Me|Claude)$/.test(label.textContent.trim())) label.classList.add('case-author-label');
  });
  /* Describe a stitched screen as one artifact; its slice images stay quiet. */
  var descriptions = {
    'nf-':'Redesigned first-time Lendee home. Funding category introductions, live payback activity and educational videos support the route to investment opportunities.',
    'nr-':'Redesigned returning Lendee home. Total margin earned, one portfolio trend line, upcoming payments and a funding breakdown are brought together.',
    'of-':'Original first-time Lendee home. This is the before screen for the first-time experience; the case narrative explains the onboarding and trust problems identified in testing.',
    'or-':'Original returning Lendee home. The charts and payment information are the before state compared with the simplified portfolio trend and upcoming payments.',
    'tu-':'Payment tracker, Upcoming view. Scheduled payments are listed for review, with the Received view available from the payment status controls.',
    'tr-':'Payment tracker, Received view. Payments already received are listed separately from scheduled upcoming payments.'
  };
  document.querySelectorAll('.dv .scr').forEach(function (region, index) {
    var images = Array.prototype.map.call(region.querySelectorAll('img'), function (img) { return img.getAttribute('src') || ''; }).join(' ');
    var key = Object.keys(descriptions).find(function (prefix) { return images.indexOf('/' + prefix) !== -1; });
    if (!key) return;
    var id = 'screen-description-' + index, description = document.createElement('span');
    description.className = 'sr-only'; description.id = id; description.textContent = descriptions[key];
    region.parentElement.appendChild(description);
    region.setAttribute('aria-label', descriptions[key].split('.')[0] + '. Scroll to explore the screen.');
    region.setAttribute('aria-describedby', id);
  });
  document.querySelectorAll('img[src*="/ds-"]').forEach(function (image) {
    var figure = image.closest('.dvw'), label = figure && figure.querySelector('.mono');
    image.alt = (label ? label.textContent.trim() : 'Denefits product screen') + '. A real screen demonstrating the shared semantic tokens and components described in this case study.';
  });
})();
