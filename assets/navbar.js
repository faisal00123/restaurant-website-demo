/**
 * navbar.js — Chopstick Cuisine
 * Unified navbar: mobile drawer, touch-friendly dropdown, keyboard accessible.
 * Loaded via <script src="assets/navbar.js"> on every page.
 *
 * Uses style.display for show/hide — never Tailwind's `hidden` class —
 * because Tailwind v3/v4 handle it inconsistently across CDN builds.
 */
(function () {
  'use strict';

  /* ── helpers ─────────────────────────────────────────────── */
  var $  = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ── active-link highlighting ────────────────────────────── */
  var page     = window.__navPage || location.pathname.split('/').pop() || 'index.html';
  var params   = new URLSearchParams(location.search);
  var pageName = params.get('page') || page;

  var NAV_LINKS = {
    'index.html':      { main: 'home',       sub: null },
    'aboutus.html':    { main: 'about',      sub: null },
    'Contact.html':    { main: 'contact',    sub: null },
    'policy.html':     { main: 'policies',   sub: null },
    'blog.html':       { main: 'blog',       sub: null },
    'breakfast1.html': { main: 'menu',       sub: 'breakfast' },
    'lunch2.html':     { main: 'menu',       sub: 'lunch' },
    'starter.html':    { main: 'menu',       sub: 'starter' },
    'bbq.html':        { main: 'menu',       sub: 'bbq' },
    'fast-food.html':  { main: 'menu',       sub: 'fast-food' },
    'hotpot.html':     { main: 'menu',       sub: 'hotpot' },
    'staple.html':     { main: 'menu',       sub: 'staple' },
    'drinks.html':     { main: 'menu',       sub: 'drinks' },
    'soup.html':       { main: 'menu',       sub: 'soup' },
    'dessert.html':    { main: 'menu',       sub: 'dessert' },
    'noodles.html':    { main: 'menu',       sub: 'noodles' },
  };

  var info = NAV_LINKS[pageName] || NAV_LINKS[page] || { main: null, sub: null };

  $$('.nav-main-link').forEach(function (a) {
    var key = a.getAttribute('data-nav');
    if (key && key === info.main) a.classList.add('nav-link--active');
  });

  $$('.nav-sub-link').forEach(function (a) {
    var key = a.getAttribute('data-nav');
    if (key && key === info.sub) {
      a.classList.add('nav-sub-link--active');
      var trigger = $('#nav-menu-trigger');
      if (trigger) trigger.classList.add('nav-link--active');
    }
  });

  /* ── utility: show / hide (never uses Tailwind `hidden` class) ── */
  function show(el) {
    if (el) {
      el.style.display = '';
      el.removeAttribute('aria-hidden');
    }
  }
  function hide(el) {
    if (el) {
      el.style.display = 'none';
      el.setAttribute('aria-hidden', 'true');
    }
  }

  /* ── mobile hamburger ─────────────────────────────────────── */
  var btn    = $('#mobile-menu-btn');
  var drawer = $('#mobile-menu');
  var isOpen = false;

  function openMenu() {
    isOpen = true;
    show(drawer);
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }
  function closeMenu() {
    isOpen = false;
    hide(drawer);
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  function toggleMenu() { isOpen ? closeMenu() : openMenu(); }

  if (btn) btn.addEventListener('click', toggleMenu);

  // close on resize to desktop
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) closeMenu();
  });

  // close on ESC key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) closeMenu();
  });

  /* ── desktop dropdown (click-toggle for touch devices) ───── */
  var menuTrigger = $('#nav-menu-trigger');
  var menuDropdown = $('#nav-menu-dropdown');
  var dropdownOpen = false;

  if (menuTrigger && menuDropdown) {
    menuTrigger.addEventListener('click', function (e) {
      e.preventDefault();
      dropdownOpen = !dropdownOpen;
      if (dropdownOpen) {
        menuDropdown.style.opacity    = '';
        menuDropdown.style.visibility = '';
        menuTrigger.setAttribute('aria-expanded', 'true');
      } else {
        menuDropdown.style.opacity    = '0';
        menuDropdown.style.visibility = 'hidden';
        menuTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('click', function (e) {
      if (dropdownOpen && !menuTrigger.contains(e.target) && !menuDropdown.contains(e.target)) {
        dropdownOpen = false;
        menuDropdown.style.opacity    = '0';
        menuDropdown.style.visibility = 'hidden';
        menuTrigger.setAttribute('aria-expanded', 'false');
      }
    });

    menuTrigger.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        dropdownOpen = false;
        menuDropdown.style.opacity    = '0';
        menuDropdown.style.visibility = 'hidden';
        menuTrigger.setAttribute('aria-expanded', 'false');
        menuTrigger.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dropdownOpen = true;
        menuDropdown.style.opacity    = '';
        menuDropdown.style.visibility = '';
        menuTrigger.setAttribute('aria-expanded', 'true');
        var first = menuDropdown.querySelector('a');
        if (first) first.focus();
      }
    });

    menuDropdown.addEventListener('keydown', function (e) {
      if (!dropdownOpen) return;
      var items  = Array.prototype.slice.call(menuDropdown.querySelectorAll('a'));
      var cur    = document.activeElement;
      var idx    = items.indexOf(cur);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        var next = items[idx + 1] || items[0];
        next && next.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        var prev = items[idx - 1] || items[items.length - 1];
        prev && prev.focus();
      } else if (e.key === 'Escape') {
        dropdownOpen = false;
        menuDropdown.style.opacity    = '0';
        menuDropdown.style.visibility = 'hidden';
        menuTrigger.setAttribute('aria-expanded', 'false');
        menuTrigger.focus();
      }
    });
  }

  /* ── mobile sub-menu accordion (Our Menu inside hamburger drawer) */
  var mobileSubToggle = $('#mobile-submenu-toggle');
  var mobileSubMenu   = $('#mobile-submenu');

  if (mobileSubToggle && mobileSubMenu) {
    // start hidden via inline style so JS-free renders are correct
    mobileSubMenu.style.display = 'none';
    mobileSubMenu.setAttribute('aria-hidden', 'true');

    mobileSubToggle.addEventListener('click', function () {
      var expanded = mobileSubToggle.getAttribute('aria-expanded') === 'true';
      var nowOpen  = !expanded;
      mobileSubToggle.setAttribute('aria-expanded', String(nowOpen));
      if (nowOpen) {
        mobileSubMenu.style.display = '';
        mobileSubMenu.removeAttribute('aria-hidden');
      } else {
        mobileSubMenu.style.display = 'none';
        mobileSubMenu.setAttribute('aria-hidden', 'true');
      }
      // rotate chevron
      var chevron = mobileSubToggle.querySelector('[data-chevron]');
      if (chevron) chevron.style.transform = nowOpen ? 'rotate(180deg)' : '';
    });

    // keyboard support for the toggle button
    mobileSubToggle.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        mobileSubToggle.setAttribute('aria-expanded', 'false');
        mobileSubMenu.style.display = 'none';
        mobileSubMenu.setAttribute('aria-hidden', 'true');
        var chevron = mobileSubToggle.querySelector('[data-chevron]');
        if (chevron) chevron.style.transform = '';
        mobileSubToggle.focus();
      }
    });
  }

})();