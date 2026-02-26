import { db } from './db.js';

document.addEventListener('DOMContentLoaded', () => {
  const data = db.get();
  renderHome(data);
  initScrollAnimations();
  lucide.createIcons();
});

function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
}

function renderHome(data) {
  // Render Hero Slides
  const heroMedia = document.getElementById('hero-media');
  const heroTitle = document.getElementById('hero-title');
  const heroParagraph = document.getElementById('hero-paragraph');
  const muteBtn = document.getElementById('mute-toggle');

  let slideHTML = '';
  const slidesToRender = data.hero.slides || [];

  if (slidesToRender.length === 0 && data.hero.url) {
    // Handle legacy data or single image data
    slidesToRender.push({ type: data.hero.type || 'image', url: data.hero.url });
  }

  slidesToRender.forEach((slide, index) => {
    if (slide.type === 'video') {
      slideHTML += `<video class="hero-slide ${index === 0 ? 'active' : ''}" src="${slide.url}" autoplay loop muted playsinline></video>`;
    } else {
      slideHTML += `<img class="hero-slide ${index === 0 ? 'active' : ''}" src="${slide.url}" alt="Hero Image">`;
    }
  });
  heroMedia.innerHTML = slideHTML;

  heroTitle.textContent = data.hero.title;
  heroParagraph.textContent = data.hero.paragraph;

  // Slideshow Logic
  let currentSlide = 0;
  const slides = document.querySelectorAll('.hero-slide');

  if (slidesToRender.length > 1) {
    setInterval(() => {
      const allSlides = document.querySelectorAll('.hero-slide');
      allSlides[currentSlide].classList.remove('active');
      currentSlide = (currentSlide + 1) % allSlides.length;
      allSlides[currentSlide].classList.add('active');
      updateMuteButtonVisibility(slidesToRender[currentSlide], muteBtn);
    }, 5000);
  }

  // Initial mute button state
  updateMuteButtonVisibility(slidesToRender[0] || {}, muteBtn);

  muteBtn.onclick = () => {
    const activeVideo = document.querySelector('.hero-slide.active');
    if (activeVideo && activeVideo.tagName === 'VIDEO') {
      activeVideo.muted = !activeVideo.muted;
      muteBtn.innerHTML = activeVideo.muted ?
        `<i data-lucide="volume-x"></i>` :
        `<i data-lucide="volume-2"></i>`;
      lucide.createIcons();
    }
  };

  // Render Products
  const productGrid = document.getElementById('product-grid');
  productGrid.innerHTML = data.products.map((p, i) => `
    <div class="product-card animate-on-scroll" style="transition-delay: ${i * 0.1}s; cursor: pointer;">
      <img src="${p.image}" alt="${p.name}" class="product-img" onclick="openImageModal('${p.image}')">
      <div class="product-info">
        <h3>${p.name}</h3>
        <p>${p.spec}</p>
      </div>
    </div>
  `).join('');

  // Image Modal Logic
  const modal = document.getElementById('image-modal');
  const modalImg = document.getElementById('modal-img');
  const closeBtn = document.querySelector('.image-modal-close');

  window.openImageModal = (src) => {
    modalImg.src = src;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent scrolling
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = 'auto';
  };

  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal || e.target === closeBtn) {
        closeModal();
      }
    };
  }

  // Render Promo
  const promoContainer = document.getElementById('promo-container');
  const promoContent = document.getElementById('promo-content');

  if (data.promo.active) {
    promoContainer.style.display = 'block';
    promoContent.className = 'promo-section animate-on-scroll';
    promoContent.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 1rem;">
        <img src="${data.promo.image}" alt="Promo" style="width: 100%; border-radius: 15px; height: 200px; object-fit: cover;">
        <div>
          <h2 class="promo-title-glow" style="font-size: 1.8rem; margin-bottom: 0.5rem; color: var(--panel-color); font-weight: 800; text-align: center;">${data.promo.title}</h2>
          <p style="margin-bottom: 1.5rem; opacity: 0.9; text-align: center;">${data.promo.description}</p>
          <a href="${data.promo.url || '#'}" target="_blank" class="btn btn-secondary promo-btn-bounce" style="display: block; width: 100%; background: #FFD700; color: #355872; text-decoration: none; font-weight: 800; font-size: 1.1rem; text-transform: uppercase; letter-spacing: 0.05em; box-shadow: 0 4px 15px rgba(255, 215, 0, 0.4); border: none;">${data.promo.cta}</a>
        </div>
      </div>
    `;
  } else {
    promoContainer.style.display = 'none';
  }

  // Render Gallery
  const galleryMain = document.getElementById('gallery-main');
  const galleryDots = document.getElementById('gallery-dots');

  if (galleryMain && data.gallery && data.gallery.length > 0) {
    // Render Main Items
    galleryMain.innerHTML = data.gallery.map((item, index) => `
      <div class="gallery-main-item ${index === 0 ? 'active' : ''}" data-index="${index}">
        <img src="${item.image}" alt="Gallery Image ${index + 1}">
      </div>
    `).join('');

    // Render Dots
    if (galleryDots) {
      galleryDots.innerHTML = data.gallery.map((_, index) => `
        <div class="dot ${index === 0 ? 'active' : ''}" data-index="${index}"></div>
      `).join('');
    }

    // Slider Logic
    let currentGalleryIndex = 0;
    let galleryInterval;
    const mainItems = document.querySelectorAll('.gallery-main-item');
    const dots = document.querySelectorAll('.dot');

    const showGalleryItem = (index) => {
      mainItems.forEach(item => item.classList.remove('active'));
      dots.forEach(dot => dot.classList.remove('active'));

      mainItems[index].classList.add('active');
      if (dots[index]) dots[index].classList.add('active');

      currentGalleryIndex = index;
    };

    const nextSlide = () => {
      let nextIndex = (currentGalleryIndex + 1) % data.gallery.length;
      showGalleryItem(nextIndex);
    };

    const prevSlide = () => {
      let prevIndex = (currentGalleryIndex - 1 + data.gallery.length) % data.gallery.length;
      showGalleryItem(prevIndex);
    };

    const startAutoSlide = () => {
      stopAutoSlide();
      galleryInterval = setInterval(nextSlide, 4000);
    };

    const stopAutoSlide = () => {
      if (galleryInterval) clearInterval(galleryInterval);
    };

    // Events
    document.getElementById('gallery-prev').onclick = () => {
      prevSlide();
      startAutoSlide();
    };

    document.getElementById('gallery-next').onclick = () => {
      nextSlide();
      startAutoSlide();
    };

    dots.forEach((dot, idx) => {
      dot.onclick = () => {
        showGalleryItem(idx);
        startAutoSlide();
      };
    });

    const wrapper = document.getElementById('gallery-main-wrapper');
    if (wrapper) {
      wrapper.addEventListener('mouseenter', stopAutoSlide);
      wrapper.addEventListener('mouseleave', startAutoSlide);
    }

    startAutoSlide();
    lucide.createIcons();
  }

  // Render Info Bar
  const infoBar = document.getElementById('info-bar');
  if (infoBar && data.hero.infoBarText) {
    infoBar.textContent = data.hero.infoBarText;
  }
}

function updateMuteButtonVisibility(slideData, muteBtn) {
  if (slideData.type === 'video') {
    muteBtn.style.display = 'flex';
  } else {
    muteBtn.style.display = 'none';
  }
}
