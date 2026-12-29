(function () {
  'use strict';

  var STORAGE_KEY = 'abacar_theme';
  var root = document.documentElement;
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. ALTERNÂNCIA DE TEMA (DARK MODE / LIGHT MODE) COM LOCALSTORAGE
     ------------------------------------------------------------------------ */
  var themeToggle = document.getElementById('theme-toggle');

  function updateThemeButtonLabel(theme) {
    if (!themeToggle) return;
    var label = theme === 'dark'
      ? 'Mudar para modo claro'
      : 'Mudar para modo escuro';
    themeToggle.setAttribute('aria-label', label);
    themeToggle.setAttribute('title', label);
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    updateThemeButtonLabel(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {}
  }

  updateThemeButtonLabel(root.getAttribute('data-theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     2. MENU MÓVEL RESPONSIVO
     ------------------------------------------------------------------------ */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');

  function setMenuState(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    mobileNav.addEventListener('click', function (event) {
      if (event.target.matches('a')) {
        setMenuState(false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. ANO AUTOMÁTICO NO RODAPÉ
     ------------------------------------------------------------------------ */
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     4. ENTRADA SUAVE DE ELEMENTOS NO ECRÃ (INTERSECTION OBSERVER)
     ------------------------------------------------------------------------ */
  var revealElements = document.querySelectorAll('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -30px 0px'
      }
    );

    revealElements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. FILTRO DE PROJECTOS DE DESENVOLVIMENTO WEB (trabalhos.html)
     ------------------------------------------------------------------------ */
  var filterButtons = document.querySelectorAll('.filter-btn');
  var webProjectItems = document.querySelectorAll('.web-project-item');

  if (filterButtons.length && webProjectItems.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');

        filterButtons.forEach(function (b) {
          b.classList.remove('is-active');
        });
        btn.classList.add('is-active');

        webProjectItems.forEach(function (item) {
          var category = item.getAttribute('data-category');
          if (filter === 'todos' || category === filter) {
            item.classList.remove('is-hidden');
          } else {
            item.classList.add('is-hidden');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. LIGHTBOX DA GALERIA DE DESIGN GRÁFICO (trabalhos.html)
     ------------------------------------------------------------------------ */
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('#design-gallery .gallery-item'));
  var lightbox = document.getElementById('gallery-lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCounter = document.getElementById('lightbox-counter');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');
  var lightboxStage = document.getElementById('lightbox-stage');

  if (galleryItems.length && lightbox && lightboxImg) {
    var activeIndex = 0;
    var lastFocusedElement = null;

    function renderLightboxImage(index) {
      var total = galleryItems.length;
      activeIndex = (index + total) % total;
      var sourceImg = galleryItems[activeIndex].querySelector('img');
      if (!sourceImg) return;

      lightboxImg.src = sourceImg.currentSrc || sourceImg.src;
      lightboxImg.alt = sourceImg.alt || '';

      if (lightboxCounter) {
        lightboxCounter.textContent = (activeIndex + 1) + ' / ' + total;
      }
    }

    function openLightbox(index) {
      lastFocusedElement = document.activeElement;
      renderLightboxImage(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';

      requestAnimationFrame(function () {
        lightbox.classList.add('is-open');
        if (lightboxClose) {
          lightboxClose.focus();
        }
      });
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';

      var finishClose = function () {
        lightbox.hidden = true;
        lightboxImg.src = '';
        if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
          lastFocusedElement.focus();
        }
      };

      if (reducedMotion) {
        finishClose();
      } else {
        setTimeout(finishClose, 220);
      }
    }

    galleryItems.forEach(function (item, idx) {
      item.addEventListener('click', function () {
        openLightbox(idx);
      });
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function (e) {
        e.stopPropagation();
        renderLightboxImage(activeIndex - 1);
      });
    }

    if (lightboxNext) {
      lightboxNext.addEventListener('click', function (e) {
        e.stopPropagation();
        renderLightboxImage(activeIndex + 1);
      });
    }

    // Fechar ao clicar fora da imagem
    if (lightboxStage) {
      lightboxStage.addEventListener('click', function (event) {
        if (event.target === lightboxStage) {
          closeLightbox();
        }
      });
    }

    // Navegação por teclado (ESC, seta esquerda, seta direita)
    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;

      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderLightboxImage(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxImage(activeIndex + 1);
      }
    });
  }
})();