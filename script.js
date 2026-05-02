/* ============================================================
   PORTFOLIO — script.js (Refatorado)
   ============================================================ */

const CONFIG = {
  NAVBAR_HEIGHT: 64,
  SCROLL_OFFSET: 80,
  SCROLL_DURATION: 900,
  TYPING_SPEED: 90,
  DELETING_SPEED: 50,
  TYPING_PAUSE: 1500,
  TYPING_START_DELAY: 1200,
  SKILL_ANIMATION_DURATION: 1200,
  REVEAL_THRESHOLD: 60,
  OBSERVER_ROOT_MARGIN: '-40% 0px -40% 0px',
  CURSOR_GLOW_SIZE: 300,
};

const SELECTORS = {
  year: '#year',
  navbar: '#navbar',
  navLinks: '.nav-link',
  sections: '.section',
  hamburger: '#hamburger',
  navList: '.nav-links',
  skillFills: '.skill-fill',
  revealElements: '.reveal',
  filterButtons: '.filter-btn',
  portfolioCards: '.portfolio-card',
  homeTitle: '.home-title',
  cursorGlow: '.cursor-glow',
};

const TITLES = [
  'Analista de Dados e Automações',
  'Desenvolvedor Front-End Junior',
  'Apaixonado por Tecnologia'
];

/* ============================================================
   UTILITÁRIOS
   ============================================================ */

function $(selector, context = document) {
  return context.querySelector(selector);
}

function $$(selector, context = document) {
  return Array.from(context.querySelectorAll(selector));
}

function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function easeInOutCubic(progress) {
  return progress < 0.5
    ? 4 * progress * progress * progress
    : 1 - Math.pow(-2 * progress + 2, 3) / 2;
}

/* ============================================================
   SCROLL SUAVE COM EASING CUSTOMIZADO
   ============================================================ */

function smoothScrollTo(targetPosition, duration = CONFIG.SCROLL_DURATION) {
  const startPosition = window.pageYOffset;
  const distance = targetPosition - startPosition;
  let startTime = null;

  function step(currentTime) {
    if (!startTime) startTime = currentTime;
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = easeInOutCubic(progress);

    window.scrollTo(0, startPosition + distance * easedProgress);

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

function getScrollTarget(element) {
  const targetId = element.getAttribute('href')?.slice(1);
  if (!targetId) return null;

  const target = document.getElementById(targetId);
  if (!target) return null;

  const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - CONFIG.NAVBAR_HEIGHT;
  return Math.max(0, targetPosition);
}

/* ============================================================
   FOOTER
   ============================================================ */

function initFooter() {
  const yearElement = $(SELECTORS.year);
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

/* ============================================================
   NAVBAR
   ============================================================ */

function initNavbar() {
  const navbar = $(SELECTORS.navbar);
  if (!navbar) return;

  function toggleScrolledState() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }

  window.addEventListener('scroll', debounce(toggleScrolledState, 10), { passive: true });
  toggleScrolledState();
}

/* ============================================================
   MENU MOBILE
   ============================================================ */

function initMobileMenu() {
  const hamburger = $(SELECTORS.hamburger);
  const navList = $(SELECTORS.navList);
  const navLinks = $$(SELECTORS.navLinks);

  if (!hamburger || !navList) return;

  hamburger.addEventListener('click', () => {
    navList.classList.toggle('open');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => navList.classList.remove('open'));
  });
}

/* ============================================================
   SCROLL SUAVE NOS LINKS DE NAVEGAÇÃO
   ============================================================ */

function initSmoothScroll() {
  const navLinks = $$(SELECTORS.navLinks);

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const targetPosition = getScrollTarget(link);
      if (targetPosition !== null) {
        smoothScrollTo(targetPosition);
      }
    });
  });
}

/* ============================================================
   HIGHLIGHT DE SEÇÃO ATIVA (INTERSECTION OBSERVER)
   ============================================================ */

function initActiveSectionHighlight() {
  const navLinks = $$(SELECTORS.navLinks);
  const sections = $$(SELECTORS.sections);

  if (sections.length === 0 || navLinks.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: CONFIG.OBSERVER_ROOT_MARGIN,
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const sectionId = entry.target.id;
      navLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.section === sectionId);
      });
    });
  }, observerOptions);

  sections.forEach((section) => observer.observe(section));
}

/* ============================================================
   ANIMAÇÃO DAS BARRAS DE SKILL
   ============================================================ */

function initSkillBars() {
  const skillFills = $$(SELECTORS.skillFills);
  if (skillFills.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      const fill = entry.target;
      const targetWidth = fill.dataset.width || 0;
      fill.style.width = targetWidth + '%';
      observer.unobserve(fill);
    });
  }, observerOptions);

  skillFills.forEach((fill) => observer.observe(fill));
}

/* ============================================================
   REVEAL ON SCROLL
   ============================================================ */

function initRevealOnScroll() {
  const revealElements = $$(SELECTORS.revealElements);
  if (revealElements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach((element) => observer.observe(element));
}

/* ============================================================
   FILTRO DO PORTFÓLIO
   ============================================================ */

function initPortfolioFilter() {
  const filterButtons = $$(SELECTORS.filterButtons);
  const cards = $$(SELECTORS.portfolioCards);

  if (filterButtons.length === 0 || cards.length === 0) return;

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;

      filterButtons.forEach((btn) => btn.classList.remove('active'));
      button.classList.add('active');

      cards.forEach((card) => {
        const shouldShow = filter === 'all' || card.dataset.category === filter;

        if (shouldShow) {
          card.classList.remove('hidden');
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';

          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ============================================================
   EFEITO DE CURSOR
   ============================================================ */

function initCursorGlow() {
  const glow = document.createElement('div');
  glow.classList.add('cursor-glow');
  document.body.appendChild(glow);

  document.addEventListener('mousemove', (event) => {
    glow.style.left = event.clientX + 'px';
    glow.style.top = event.clientY + 'px';
  });
}

/* ============================================================
   EFEITO DE DIGITAÇÃO
   ============================================================ */

function initTypingEffect() {
  const titleElement = $(SELECTORS.homeTitle);
  if (!titleElement) return;

  let titleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let isPaused = false;

  function type() {
    const currentTitle = TITLES[titleIndex];

    if (isPaused) {
      setTimeout(type, CONFIG.TYPING_PAUSE);
      isPaused = false;
      return;
    }

    if (!isDeleting) {
      titleElement.textContent = currentTitle.slice(0, charIndex + 1);
      charIndex += 1;

      if (charIndex === currentTitle.length) {
        isPaused = true;
        isDeleting = true;
      }
    } else {
      titleElement.textContent = currentTitle.slice(0, charIndex - 1);
      charIndex -= 1;

      if (charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % TITLES.length;
      }
    }

    const speed = isDeleting ? CONFIG.DELETING_SPEED : CONFIG.TYPING_SPEED;
    setTimeout(type, speed);
  }

  setTimeout(type, CONFIG.TYPING_START_DELAY);
}

/* ============================================================
   INICIALIZAÇÃO
   ============================================================ */

function init() {
  initFooter();
  initNavbar();
  initMobileMenu();
  initSmoothScroll();
  initActiveSectionHighlight();
  initSkillBars();
  initRevealOnScroll();
  initPortfolioFilter();
  initCursorGlow();
  initTypingEffect();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}