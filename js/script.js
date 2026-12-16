/**
 * ==========================================================================
 * PORTFOLIO CLIENT-SIDE INTERACTIVITY
 * Bachelor of Information and Communication Technology (Honours)
 * Technology Stack: Pure Vanilla JavaScript (ES6+)
 * Author: Fahjath Jawfer
 * ==========================================================================
 */

const initPortfolio = () => {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. DOM Elements Reference
  // --------------------------------------------------------------------------
  const siteHeader = document.querySelector('.site-header');
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const sections = document.querySelectorAll('section[id]');
  const skillTabs = document.querySelectorAll('.skill-tab-btn');
  const skillCards = document.querySelectorAll('.skill-category-card');
  const projectModal = document.getElementById('projectDetailsModal');
  const certificateLightbox = document.getElementById('certificateLightbox');
  const contactForm = document.getElementById('portfolioContactForm');
  const formAlert = document.getElementById('formAlert');
  const formAlertMsg = document.getElementById('formAlertMsg');

  // --------------------------------------------------------------------------
  // 2. Header Scroll Effect & Back-to-Top Button Visibility
  // --------------------------------------------------------------------------
  const handleScrollState = () => {
    const scrollY = window.scrollY || document.documentElement.scrollTop;

    // Header background blur intensification
    if (scrollY > 50) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }

    // Floating Back-to-Top button visibility
    if (scrollY > 350) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  };

  window.addEventListener('scroll', handleScrollState, { passive: true });
  handleScrollState(); // Initial check

  // Back-to-top smooth click
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // --------------------------------------------------------------------------
  // 3. Mobile Hamburger Navigation
  // --------------------------------------------------------------------------
  const toggleMobileNav = (state) => {
    const shouldOpen = typeof state === 'boolean' ? state : !navMenu.classList.contains('open');
    if (shouldOpen) {
      navMenu.classList.add('open');
      hamburgerBtn.classList.add('active');
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden'; // prevent background scrolling on mobile
    } else {
      navMenu.classList.remove('open');
      hamburgerBtn.classList.remove('active');
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  };

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMobileNav();
    });
  }

  // Close mobile menu when clicking any nav link
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('open')) {
        toggleMobileNav(false);
      }
    });
  });

  // Close mobile menu when clicking outside
  document.addEventListener('click', (e) => {
    if (navMenu.classList.contains('open') && !navMenu.contains(e.target) && !hamburgerBtn.contains(e.target)) {
      toggleMobileNav(false);
    }
  });

  // --------------------------------------------------------------------------
  // 4. Active Navigation Indicator via IntersectionObserver
  // --------------------------------------------------------------------------
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach((link) => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach((section) => navObserver.observe(section));

  // --------------------------------------------------------------------------
  // 5. Scroll Reveal Animation for Cards & Sections
  // --------------------------------------------------------------------------
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    });

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Fallback for browsers without IntersectionObserver
    revealElements.forEach((el) => el.classList.add('revealed'));
  }

  // --------------------------------------------------------------------------
  // 6. Technical Skills Category Filter
  // --------------------------------------------------------------------------
  skillTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      // Update active tab button
      skillTabs.forEach((btn) => btn.classList.remove('active'));
      tab.classList.add('active');

      const filterValue = tab.getAttribute('data-filter');

      skillCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        if (filterValue === 'all' || filterValue === category) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 10);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(10px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // 7. Project Details Modal
  // --------------------------------------------------------------------------
  const openProjectModalBtns = document.querySelectorAll('.open-project-modal-btn');
  const projectModalClose = document.getElementById('projectModalClose');
  const projectModalFooterClose = document.getElementById('projectModalFooterClose');

  const openProjectModal = () => {
    if (projectModal) {
      projectModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeProjectModal = () => {
    if (projectModal) {
      projectModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  openProjectModalBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openProjectModal();
    });
  });

  if (projectModalClose) {
    projectModalClose.addEventListener('click', closeProjectModal);
  }

  if (projectModalFooterClose) {
    projectModalFooterClose.addEventListener('click', closeProjectModal);
  }

  if (projectModal) {
    projectModal.addEventListener('click', (e) => {
      if (e.target === projectModal) {
        closeProjectModal();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 8. Certificate Lightbox Modal
  // --------------------------------------------------------------------------
  const certLightboxClose = document.getElementById('certLightboxClose');
  const certLightboxImg = document.getElementById('certLightboxImg');
  const certLightboxCaption = document.getElementById('certLightboxCaption');
  const certificateCards = document.querySelectorAll('.certificate-card[data-cert-src]');

  const openLightbox = (imageSrc, caption) => {
    if (certificateLightbox && certLightboxImg) {
      certLightboxImg.src = imageSrc;
      certLightboxImg.alt = caption;
      if (certLightboxCaption) {
        certLightboxCaption.textContent = caption;
      }
      certificateLightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  };

  const closeLightbox = () => {
    if (certificateLightbox) {
      certificateLightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  };

  const getCardLightboxSrc = (card) => {
    const cardImg = card.querySelector('.certificate-img');
    if (cardImg) {
      const renderedSrc = cardImg.currentSrc || cardImg.getAttribute('src');
      if (renderedSrc) {
        return renderedSrc;
      }
    }
    return card.getAttribute('data-cert-src');
  };

  certificateCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button')) {
        return;
      }
      const src = getCardLightboxSrc(card);
      const title = card.getAttribute('data-cert-title') || 'Certificate';
      if (src) {
        openLightbox(src, title);
      }
    });

    card.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
        e.preventDefault();
        const src = getCardLightboxSrc(card);
        const title = card.getAttribute('data-cert-title') || 'Certificate';
        if (src) {
          openLightbox(src, title);
        }
      }
    });
  });

  if (certLightboxClose) {
    certLightboxClose.addEventListener('click', closeLightbox);
  }

  if (certificateLightbox) {
    certificateLightbox.addEventListener('click', (e) => {
      if (e.target === certificateLightbox) {
        closeLightbox();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 9. Keyboard Accessibility (Escape key closes open modals)
  // --------------------------------------------------------------------------
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (projectModal && projectModal.classList.contains('active')) {
        closeProjectModal();
      }
      if (certificateLightbox && certificateLightbox.classList.contains('active')) {
        closeLightbox();
      }
      if (navMenu && navMenu.classList.contains('open')) {
        toggleMobileNav(false);
      }
    }
  });

  // --------------------------------------------------------------------------
  // 10. Contact Form Validation & Backend Email Submission
  // --------------------------------------------------------------------------
  if (contactForm) {
    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');
    const websiteInput = document.getElementById('contactWebsite');
    const submitBtn = document.getElementById('contactSubmitBtn');
    const defaultSubmitHTML = submitBtn ? submitBtn.innerHTML : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const validateField = (input, isValid, errorMsg) => {
      const errorContainer = document.getElementById(`${input.id}Error`);
      if (!isValid) {
        input.classList.add('is-invalid');
        if (errorContainer) {
          errorContainer.textContent = errorMsg;
          errorContainer.classList.add('visible');
        }
      } else {
        input.classList.remove('is-invalid');
        if (errorContainer) {
          errorContainer.classList.remove('visible');
        }
      }
      return isValid;
    };

    const showFormAlert = (type, heading, detail, mailtoHref = '') => {
      if (!formAlert || !formAlertMsg) return;
      formAlert.className = `form-alert ${type}`;
      formAlertMsg.textContent = '';

      if (heading) {
        const strongEl = document.createElement('strong');
        strongEl.textContent = heading;
        formAlertMsg.appendChild(strongEl);
        formAlertMsg.appendChild(document.createTextNode(' '));
      }

      if (detail) {
        const detailSpan = document.createElement('span');
        detailSpan.textContent = detail;
        formAlertMsg.appendChild(detailSpan);
      }

      if (mailtoHref) {
        formAlertMsg.appendChild(document.createElement('br'));
        const link = document.createElement('a');
        link.href = mailtoHref;
        link.textContent = 'Open pre-filled message in your email app (fahjathjawfer01@gmail.com)';
        link.style.textDecoration = 'underline';
        link.style.fontWeight = '600';
        link.style.color = 'inherit';
        link.style.display = 'inline-block';
        link.style.marginTop = '6px';
        formAlertMsg.appendChild(link);
      }

      formAlert.style.display = 'flex';
      formAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    const buildMailtoHref = (name, email, subject, message) => {
      const mailSubject = encodeURIComponent(subject ? `[Portfolio] ${subject}` : `Portfolio Inquiry from ${name}`);
      const mailBody = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
      return `mailto:fahjathjawfer01@gmail.com?subject=${mailSubject}&body=${mailBody}`;
    };

    // Live validation on blur
    if (nameInput) {
      nameInput.addEventListener('blur', () => {
        validateField(nameInput, nameInput.value.trim().length >= 2, 'Please enter your full name (minimum 2 characters).');
      });
    }

    if (emailInput) {
      emailInput.addEventListener('blur', () => {
        validateField(emailInput, emailRegex.test(emailInput.value.trim()), 'Please enter a valid email address.');
      });
    }

    if (messageInput) {
      messageInput.addEventListener('blur', () => {
        validateField(messageInput, messageInput.value.trim().length >= 10, 'Please write a message of at least 10 characters.');
      });
    }

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const isNameValid = validateField(nameInput, nameInput.value.trim().length >= 2, 'Please enter your full name (minimum 2 characters).');
      const isEmailValid = validateField(emailInput, emailRegex.test(emailInput.value.trim()), 'Please enter a valid email address.');
      const isMessageValid = validateField(messageInput, messageInput.value.trim().length >= 10, 'Please write a message of at least 10 characters.');

      if (!isNameValid || !isEmailValid || !isMessageValid) {
        showFormAlert('error', 'Validation failed:', 'Please fill out all required fields correctly before submitting.');
        return;
      }

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput ? subjectInput.value.trim() : '';
      const messageVal = messageInput.value.trim();
      const websiteVal = websiteInput ? websiteInput.value.trim() : '';

      const mailtoFallback = buildMailtoHref(nameVal, emailVal, subjectVal, messageVal);

      const launchStaticEmailClient = () => {
        showFormAlert(
          'success',
          `Ready to send, ${nameVal}!`,
          'Opening your email app with your pre-filled message to fahjathjawfer01@gmail.com. If it does not open automatically, click the link below.',
          mailtoFallback
        );
        window.location.href = mailtoFallback;
      };

      // Honeypot check (bots often fill hidden fields)
      if (websiteVal.length > 0) {
        showFormAlert('success', 'Thank you!', 'Your message has been received.');
        contactForm.reset();
        return;
      }

      // Static hosting mode (GitHub Pages or local file://): compose directly via visitor's email client
      const isStaticHost =
        window.location.protocol === 'file:' ||
        window.location.hostname.endsWith('.github.io');

      if (isStaticHost) {
        launchStaticEmailClient();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending Message...';
      }

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameVal,
            email: emailVal,
            subject: subjectVal,
            message: messageVal,
            website: websiteVal,
          }),
        });

        // Static preview hosts without a backend return 404/405/501 — fall back seamlessly to mailto
        if (response.status === 404 || response.status === 405 || response.status === 501) {
          launchStaticEmailClient();
          return;
        }

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.ok) {
          showFormAlert(
            'success',
            `Thank you, ${nameVal}!`,
            'Your message has been delivered directly to Fahjath Jawfer’s inbox.'
          );
          contactForm.reset();
        } else {
          const errorText = typeof data.error === 'string'
            ? data.error
            : 'Unable to send your message right now.';
          const shouldOfferMailto = response.status >= 500 || data.code === 'MAILER_NOT_CONFIGURED';
          showFormAlert(
            'error',
            'Could not send via server:',
            errorText,
            shouldOfferMailto ? mailtoFallback : ''
          );
        }
      } catch (_err) {
        launchStaticEmailClient();
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = defaultSubmitHTML;
        }
      }
    });
  }

  // Image load error fallback handler
  const allImages = document.querySelectorAll('img');
  allImages.forEach((img) => {
    img.addEventListener('error', () => {
      const parentContainer = img.closest('.profile-img-container, .project-image-wrapper, .certificate-preview-box');
      if (parentContainer) {
        const fallback = parentContainer.querySelector('.profile-placeholder-fallback, .placeholder-img-frame');
        if (fallback) {
          img.style.display = 'none';
          fallback.style.display = 'flex';
        }
      }
    });
  });

  console.log('Fahjath Jawfer - BICT (Hons) Portfolio loaded successfully.');
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPortfolio);
} else {
  initPortfolio();
}
