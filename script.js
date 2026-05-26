// ===========================
//  NAV SCROLL EFFECT
// ===========================
const nav = document.getElementById('main-nav');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    nav.classList.add('scrolled');
  } else {
    nav.classList.remove('scrolled');
  }
});

// ===========================
//  COPY TO CLIPBOARD (Fixed)
// ===========================
function copyCode(button) {
  // Walk up to find the nearest container that holds a <pre>
  let container = button.parentElement;
  while (container && !container.querySelector('pre')) {
    container = container.parentElement;
  }
  const pre = container ? container.querySelector('pre') : null;
  const text = pre ? pre.innerText.trim() : '';

  if (!text) return;

  // Modern clipboard API with textarea fallback
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => flashCopied(button)).catch(() => fallbackCopy(text, button));
  } else {
    fallbackCopy(text, button);
  }
}

function fallbackCopy(text, button) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  try {
    document.execCommand('copy');
    flashCopied(button);
  } catch (e) {
    button.textContent = 'Error';
    setTimeout(() => { button.textContent = 'Copy'; }, 2000);
  }
  document.body.removeChild(textarea);
}

function flashCopied(button) {
  const orig = button.textContent;
  button.textContent = '✓ Copied!';
  button.classList.add('copied');
  setTimeout(() => {
    button.textContent = orig.includes('Copied') ? 'Copy' : orig;
    button.classList.remove('copied');
  }, 2000);
}

// ===========================
//  FILTER TABS (Fixed)
// ===========================
function filterPrompts(category, clickedTab) {
  // Update active tab
  document.querySelectorAll('.filter-tab').forEach(tab => tab.classList.remove('active'));
  clickedTab.classList.add('active');

  // Filter cards with smooth transition
  const cards = document.querySelectorAll('.prompt-card');
  cards.forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.classList.remove('hidden');
      // Re-trigger fade animation
      card.style.animation = 'none';
      card.offsetHeight; // force reflow
      card.style.animation = 'fadeInCard 0.4s ease forwards';
    } else {
      card.classList.add('hidden');
    }
  });
}

// ===========================
//  SCROLL ANIMATIONS
// ===========================
const addScrollAnimation = () => {
  const elements = [
    ...document.querySelectorAll('.model-card'),
    ...document.querySelectorAll('.strategy-card'),
    ...document.querySelectorAll('.advanced-card'),
    document.querySelector('.insight-banner'),
    document.querySelector('.strategy-tip'),
    document.querySelector('.safety-card'),
  ].filter(Boolean);

  elements.forEach((el, i) => {
    el.classList.add('animate-on-scroll');
    if (i % 3 === 1) el.classList.add('animate-delay-1');
    if (i % 3 === 2) el.classList.add('animate-delay-2');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  elements.forEach(el => observer.observe(el));

  // Animate prompt cards separately (not hidden by scroll class)
  const promptCards = document.querySelectorAll('.prompt-card');
  promptCards.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.5s ease ${(i % 3) * 0.1}s, transform 0.5s ease ${(i % 3) * 0.1}s`;
  });

  const promptObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        promptObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  promptCards.forEach(el => promptObserver.observe(el));
};

// ===========================
//  TERMINAL TYPING ANIMATION
// ===========================
const phrases = [
  "Analyze my project structure...",
  "Add JSDoc to auth_service.js...",
  "Scan for outdated dependencies...",
  "Create a .env.example file...",
  "Explain the processPayment()...",
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;
const typingEl = document.getElementById('typing-text');

function typeEffect() {
  if (!typingEl) return;

  const phrase = phrases[phraseIndex];

  if (isDeleting) {
    typingEl.textContent = phrase.substring(0, charIndex - 1);
    charIndex--;
    if (charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      setTimeout(typeEffect, 500);
      return;
    }
    setTimeout(typeEffect, 40);
  } else {
    typingEl.textContent = phrase.substring(0, charIndex + 1);
    charIndex++;
    if (charIndex === phrase.length) {
      isDeleting = true;
      setTimeout(typeEffect, 2200);
      return;
    }
    setTimeout(typeEffect, 60);
  }
}

// ===========================
//  ANIMATE METERS ON SCROLL (Fixed)
// ===========================
const initMeters = () => {
  const fills = document.querySelectorAll('.meter-fill');

  fills.forEach(fill => {
    // Read the --fill value from the inline style attribute directly
    const styleAttr = fill.getAttribute('style') || '';
    const match = styleAttr.match(/--fill:\s*([\d.]+%)/);
    const targetWidth = match ? match[1] : '0%';

    // Store target and start at 0
    fill.dataset.targetWidth = targetWidth;
    fill.style.width = '0%';
    fill.style.transition = 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)';

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            fill.style.width = fill.dataset.targetWidth;
          }, 200);
          observer.unobserve(fill);
        }
      });
    }, { threshold: 0.5 });

    observer.observe(fill);
  });
};

// ===========================
//  AGENT PILL TOGGLE (Hero)
// ===========================
const animateAgentPills = () => {
  const proPill = document.getElementById('agent-pro');
  const flashPill = document.getElementById('agent-flash');
  if (!proPill || !flashPill) return;

  let toggle = false;
  setInterval(() => {
    toggle = !toggle;
    if (toggle) {
      proPill.classList.remove('active');
      flashPill.classList.add('active');
    } else {
      flashPill.classList.remove('active');
      proPill.classList.add('active');
    }
  }, 3000);
};

// ===========================
//  SMOOTH NAV LINK HIGHLIGHT
// ===========================
const highlightActiveNav = () => {
  const sections = document.querySelectorAll('section[id], header[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.style.color = '';
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.style.color = 'var(--purple-400)';
          }
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(section => observer.observe(section));
};

// ===========================
//  SMOOTH SCROLL (for anchor links)
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===========================
//  INIT
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  addScrollAnimation();
  initMeters();
  animateAgentPills();
  highlightActiveNav();

  // Start typing after a short delay
  setTimeout(typeEffect, 800);

  // Inject animation keyframes
  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes fadeInCard {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .prompt-card.hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
});
