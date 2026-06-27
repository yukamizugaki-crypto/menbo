/* ============================================================
   ラーメン創作麺処 めん坊 - main.js
   ============================================================ */

(function () {
  'use strict';

  /* --- Header scroll effect --- */
  var header = document.querySelector('.site-header');
  var lastScrollY = 0;

  function updateHeader() {
    if (window.innerWidth <= 1024) {
      // スマホ・タブレット表示時は完全に不透明の白に固定して透過を防ぐ
      header.style.background = '#ffffff';
      header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
      return;
    }
    var scrollY = window.scrollY;
    if (scrollY > 80) {
      header.style.background = 'rgba(255,255,255,0.97)';
      header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.06)';
    } else {
      header.style.background = 'rgba(255,255,255,0.90)';
      header.style.boxShadow = 'none';
    }
  }

  window.addEventListener('scroll', function () {
    updateHeader();
  }, { passive: true });

  window.addEventListener('resize', function () {
    updateHeader();
  }, { passive: true });

  // 初期実行
  updateHeader();

  /* --- Mobile nav toggle --- */
  var navToggle = document.getElementById('navToggle');
  var globalNav = document.getElementById('globalNav');

  navToggle.addEventListener('click', function () {
    var isOpen = globalNav.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  /* Close nav when a link is clicked */
  globalNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      globalNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  /* --- Smooth scroll polyfill for older browsers --- */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        var headerH = header ? header.offsetHeight : 0;
        var targetTop = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    });
  });

  /* --- Scroll reveal --- */
  var revealEls = document.querySelectorAll(
    '.section-label, .section-title, .section-lead, ' +
    '.about-photo, .about-text, ' +
    '.concept-card, .menu-category, .menu-item, .menu-item-simple, ' +
    '.commitment-item, .hours-table-wrap, .hours-info, ' +
    '.access-info, .access-map, .contact-card, ' +
    '.hero-eyebrow, .hero-title, .hero-desc, .hero-badges, .hero-actions, .frozen-slider-container'
  );

  revealEls.forEach(function (el) {
    el.classList.add('reveal');
  });

  /* Stagger children of certain containers */
  document.querySelectorAll('.concept-cards, .commitment-grid, .contact-cards').forEach(function (container) {
    container.querySelectorAll('.concept-card, .commitment-item, .contact-card').forEach(function (child, i) {
      child.classList.add('reveal', 'reveal-delay-' + Math.min(i + 1, 3));
    });
  });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  revealEls.forEach(function (el) { observer.observe(el); });

  /* --- Active nav link highlight --- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.global-nav a[href^="#"]');

  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinks.forEach(function (link) {
          link.style.color = '';
          link.style.fontWeight = '';
        });
        var activeLink = document.querySelector('.global-nav a[href="#' + entry.target.id + '"]');
        if (activeLink && !activeLink.classList.contains('nav-cta')) {
          activeLink.style.color = 'var(--clr-red-mid)';
        }
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(function (section) { sectionObserver.observe(section); });

  /* --- Hero parallax (subtle) --- */
  var heroBg = document.querySelector('.hero-photo-placeholder');
  if (heroBg) {
    window.addEventListener('scroll', function () {
      if (window.scrollY < window.innerHeight) {
        heroBg.style.transform = 'translateY(' + (window.scrollY * 0.25) + 'px)';
      }
    }, { passive: true });
  }

  /* --- Frozen Vending Machine Menu Slider --- */
  var frozenSlider = document.querySelector('.frozen-slider-container');
  if (frozenSlider) {
    var slides = frozenSlider.querySelectorAll('.frozen-slide');
    var currentIndexEl = frozenSlider.querySelector('.current-index');
    var prevBtn = frozenSlider.querySelector('.prev-btn');
    var nextBtn = frozenSlider.querySelector('.next-btn');
    var currentSlideIndex = 0;
    var totalSlides = slides.length;

    function showSlide(index) {
      if (index < 0 || index >= totalSlides) {
        return;
      }

      slides.forEach(function (slide) {
        slide.classList.remove('active');
      });

      slides[index].classList.add('active');
      currentSlideIndex = index;

      if (currentIndexEl) {
        currentIndexEl.textContent = currentSlideIndex + 1;
      }

      if (prevBtn) {
        prevBtn.disabled = (currentSlideIndex === 0);
      }
      if (nextBtn) {
        nextBtn.disabled = (currentSlideIndex === totalSlides - 1);
      }
    }

    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', function () {
        showSlide(currentSlideIndex - 1);
      });

      nextBtn.addEventListener('click', function () {
        showSlide(currentSlideIndex + 1);
      });
    }

    // Initialize slider state (e.g. disable left arrow on load)
    showSlide(0);

    // Touch support (swipe) for mobile devices
    var startX = 0;
    var endX = 0;

    frozenSlider.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    frozenSlider.addEventListener('touchend', function (e) {
      endX = e.changedTouches[0].clientX;
      var diffX = startX - endX;
      if (Math.abs(diffX) > 50) {
        if (diffX > 0) {
          showSlide(currentSlideIndex + 1);
        } else {
          showSlide(currentSlideIndex - 1);
        }
      }
    }, { passive: true });
  }

  /* --- ABOUT Section Auto Slider --- */
  var aboutSlider = document.querySelector('.about-slider');
  if (aboutSlider) {
    var aboutSlides = aboutSlider.querySelectorAll('.about-slide');
    var currentAboutIndex = 0;
    var totalAboutSlides = aboutSlides.length;

    if (totalAboutSlides > 1) {
      setInterval(function () {
        aboutSlides[currentAboutIndex].classList.remove('active');
        currentAboutIndex = (currentAboutIndex + 1) % totalAboutSlides;
        aboutSlides[currentAboutIndex].classList.add('active');
      }, 5000);
    }
  }

  /* --- Highlight Today's Row in Business Hours Table --- */
  try {
    var currentDay = new Date().getDay(); // 0 = Sunday, 1 = Monday, etc.
    var todayRow = document.querySelector('.hours-table tr[data-day-num="' + currentDay + '"]');
    if (todayRow) {
      todayRow.classList.add('is-today');
    }
  } catch (err) {
    console.error('Error highlighting today row:', err);
  }

})();
