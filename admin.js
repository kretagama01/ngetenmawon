import { db } from './db.js';

document.addEventListener('DOMContentLoaded', () => {
    const data = db.get();
    initForms(data);
    lucide.createIcons();
});

function initForms(data) {
    // Populate Hero Form & List
    const heroForm = document.getElementById('hero-form');
    const slideList = document.getElementById('slide-list');
    const heroType = document.getElementById('hero-type');
    const heroUrl = document.getElementById('hero-url');
    const heroFile = document.getElementById('hero-file');
    const heroPreview = document.getElementById('hero-preview');
    const heroPreviewContainer = document.getElementById('hero-preview-container');

    const renderSlideList = () => {
        const currentData = db.get();
        slideList.innerHTML = (currentData.hero.slides || []).map((slide, index) => `
            <div style="display: flex; gap: 1rem; align-items: center; background: #f8f9fa; padding: 0.8rem; border-radius: 10px; margin-bottom: 0.5rem;">
                <div style="width: 50px; height: 50px; border-radius: 5px; overflow: hidden; background: #eee;">
                    ${slide.type === 'video' ?
                `<video src="${slide.url}" style="width: 100%; height: 100%; object-fit: cover;"></video>` :
                `<img src="${slide.url}" style="width: 100%; height: 100%; object-fit: cover;">`}
                </div>
                <div style="flex: 1; font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    Slide ${index + 1} (${slide.type})
                </div>
                <button onclick="deleteSlide(${index})" class="btn" style="padding: 0.3rem 0.6rem; background: #ff4d4d; color: white; height: auto; min-width: auto; font-size: 0.7rem;">Hapus</button>
            </div>
        `).join('');
    };

    window.deleteSlide = (index) => {
        const currentData = db.get();
        currentData.hero.slides.splice(index, 1);
        db.save(currentData);
        renderSlideList();
    };

    const updatePreview = async () => {
        const type = heroType.value;
        let url = heroUrl.value;
        if (heroFile.files && heroFile.files[0]) {
            url = await toBase64(heroFile.files[0]);
        }

        if (url) {
            heroPreviewContainer.style.display = 'block';
            heroPreview.innerHTML = type === 'video' ?
                `<video src="${url}" autoplay muted loop style="width: 100%; height: 100%; object-fit: cover;"></video>` :
                `<img src="${url}" style="width: 100%; height: 100%; object-fit: cover;">`;
        } else {
            heroPreviewContainer.style.display = 'none';
        }
    };

    heroUrl.addEventListener('input', updatePreview);
    heroFile.addEventListener('change', updatePreview);
    heroType.addEventListener('change', updatePreview);

    heroForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentData = db.get();
        const type = heroType.value;
        const urlInput = heroUrl.value;
        let url = urlInput;

        if (heroFile.files && heroFile.files[0]) {
            url = await toBase64(heroFile.files[0]);
        }

        if (!url) return alert('Pilih file atau masukkan URL!');

        if (!currentData.hero.slides) currentData.hero.slides = [];
        currentData.hero.slides.push({ type, url });
        db.save(currentData);

        // Reset form
        heroForm.reset();
        heroPreviewContainer.style.display = 'none';
        renderSlideList();
        alert('Slide berhasil ditambahkan!');
    });

    renderSlideList();

    const contentForm = document.getElementById('content-form');
    document.getElementById('hero-title-input').value = data.hero.title;
    document.getElementById('hero-para-input').value = data.hero.paragraph;
    document.getElementById('info-bar-input').value = data.hero.infoBarText || '';

    contentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const currentData = db.get();
        currentData.hero.title = document.getElementById('hero-title-input').value;
        currentData.hero.paragraph = document.getElementById('hero-para-input').value;
        db.save(currentData);
        alert('Teks Tema berhasil diupdate!');
    });

    // Populate Promo Form
    const promoForm = document.getElementById('promo-form');
    const promoActiveToggle = document.getElementById('promo-active');
    const promoStatusText = document.getElementById('promo-status-text');

    const updatePromoStatusLabel = (isActive) => {
        if (promoStatusText) {
            promoStatusText.textContent = isActive ? 'Aktif' : 'Tidak Aktif';
            promoStatusText.style.color = isActive ? 'var(--panel-color)' : '#666';
        }
    };

    if (promoForm) {
        promoActiveToggle.checked = data.promo.active;
        updatePromoStatusLabel(data.promo.active);

        document.getElementById('promo-title').value = data.promo.title;
        document.getElementById('promo-desc').value = data.promo.description;
        document.getElementById('promo-image').value = data.promo.image;
        document.getElementById('promo-cta').value = data.promo.cta;
        document.getElementById('promo-url').value = data.promo.url || '';

        promoActiveToggle.addEventListener('change', () => {
            const currentData = db.get();
            currentData.promo.active = promoActiveToggle.checked;
            updatePromoStatusLabel(promoActiveToggle.checked);
            db.save(currentData);
            alert(promoActiveToggle.checked ? 'Program Promo telah DIAKTIFKAN' : 'Program Promo telah DINONAKTIFKAN');
        });

        promoForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const currentData = db.get();
            const promoImageFile = document.getElementById('promo-image-file');
            const promoImageUrl = document.getElementById('promo-image').value;

            currentData.promo.title = document.getElementById('promo-title').value;
            currentData.promo.description = document.getElementById('promo-desc').value;
            currentData.promo.cta = document.getElementById('promo-cta').value;
            currentData.promo.url = document.getElementById('promo-url').value;
            currentData.promo.active = promoActiveToggle.checked;

            if (promoImageFile.files && promoImageFile.files[0]) {
                currentData.promo.image = await toBase64(promoImageFile.files[0]);
            } else if (promoImageUrl) {
                currentData.promo.image = promoImageUrl;
            }

            db.save(currentData);
            alert('Program Promo berhasil diupdate!');
        });
    }

    // Product Management Logic
    const productList = document.getElementById('product-list');
    const productForm = document.getElementById('product-form');
    const productEditId = document.getElementById('product-edit-id');
    const productName = document.getElementById('product-name');
    const productSpec = document.getElementById('product-spec');
    const productFile = document.getElementById('product-file');
    const productUrl = document.getElementById('product-url');
    const productPreview = document.getElementById('product-preview');
    const productPreviewContainer = document.getElementById('product-preview-container');
    const productSubmitBtn = document.getElementById('product-submit-btn');
    const productCancelBtn = document.getElementById('product-cancel-btn');
    const productFormTitle = document.getElementById('product-form-title');

    let draggedItemIndex = null;

    const renderProductList = () => {
        const currentData = db.get();
        productList.innerHTML = currentData.products.map((product, index) => `
            <div class="product-drag-item" draggable="true" data-index="${index}" style="display: flex; gap: 1rem; align-items: center; background: #f8f9fa; padding: 0.8rem; border-radius: 10px; margin-bottom: 0.5rem; cursor: move; transition: transform 0.2s;">
                <div style="color: #bbb;">
                    <i data-lucide="grip-vertical"></i>
                </div>
                <div style="width: 50px; height: 50px; border-radius: 5px; overflow: hidden; background: #eee; flex-shrink: 0;">
                    <img src="${product.image}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${product.name}</div>
                    <div style="font-size: 0.75rem; color: #666; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${product.spec}</div>
                </div>
                <div style="display: flex; gap: 0.3rem;">
                    <button onclick="editProduct(${product.id})" class="btn" style="padding: 0.3rem 0.6rem; background: var(--panel-color); color: white; height: auto; min-width: auto; font-size: 0.7rem;">Edit</button>
                    <button onclick="deleteProduct(${product.id})" class="btn" style="padding: 0.3rem 0.6rem; background: #ff4d4d; color: white; height: auto; min-width: auto; font-size: 0.7rem;">Hapus</button>
                </div>
            </div>
        `).join('');
        if (window.lucide) window.lucide.createIcons();
    };

    productList.addEventListener('dragstart', (e) => {
        const item = e.target.closest('.product-drag-item');
        if (item) {
            draggedItemIndex = parseInt(item.dataset.index);
            e.dataTransfer.effectAllowed = 'move';
            item.style.opacity = '0.4';
        }
    });

    productList.addEventListener('dragover', (e) => {
        e.preventDefault();
        const item = e.target.closest('.product-drag-item');
        if (item) {
            item.style.background = '#eef2f5';
        }
    });

    productList.addEventListener('dragleave', (e) => {
        const item = e.target.closest('.product-drag-item');
        if (item) {
            item.style.background = '#f8f9fa';
        }
    });

    productList.addEventListener('drop', (e) => {
        e.preventDefault();
        const item = e.target.closest('.product-drag-item');
        if (item && draggedItemIndex !== null) {
            const targetIndex = parseInt(item.dataset.index);
            if (draggedItemIndex !== targetIndex) {
                const currentData = db.get();
                const products = [...currentData.products];
                const [movedItem] = products.splice(draggedItemIndex, 1);
                products.splice(targetIndex, 0, movedItem);
                currentData.products = products;
                db.save(currentData);
                renderProductList();
            }
        }
    });

    productList.addEventListener('dragend', (e) => {
        const item = e.target.closest('.product-drag-item');
        if (item) {
            item.style.opacity = '1';
        }
        document.querySelectorAll('.product-drag-item').forEach(i => i.style.background = '#f8f9fa');
        draggedItemIndex = null;
    });

    window.moveProduct = (index, direction) => {
        // Obsolete but kept for safety or removed if certain
        const currentData = db.get();
        const newIndex = index + direction;
        if (newIndex >= 0 && newIndex < currentData.products.length) {
            const temp = currentData.products[index];
            currentData.products[index] = currentData.products[newIndex];
            currentData.products[newIndex] = temp;
            db.save(currentData);
            renderProductList();
        }
    };

    window.deleteProduct = (id) => {
        if (!confirm('Yakin ingin menghapus produk ini?')) return;
        const currentData = db.get();
        currentData.products = currentData.products.filter(p => p.id !== id);
        db.save(currentData);
        renderProductList();
    };

    window.editProduct = (id) => {
        const currentData = db.get();
        const product = currentData.products.find(p => p.id === id);
        if (product) {
            productEditId.value = product.id;
            productName.value = product.name;
            productSpec.value = product.spec;
            productUrl.value = product.image;
            productFile.value = '';

            productPreviewContainer.style.display = 'block';
            productPreview.innerHTML = `<img src="${product.image}" style="width: 100%; height: 100%; object-fit: cover;">`;

            productFormTitle.textContent = 'Edit Produk';
            productSubmitBtn.textContent = 'Update Produk';
            productCancelBtn.style.display = 'block';

            // Scroll to form
            productForm.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const resetProductForm = () => {
        productForm.reset();
        productEditId.value = '';
        productPreviewContainer.style.display = 'none';
        productFormTitle.textContent = 'Tambah Produk Baru';
        productSubmitBtn.textContent = 'Tambah Produk';
        productCancelBtn.style.display = 'none';
    };

    productCancelBtn.addEventListener('click', resetProductForm);

    const updateProductPreview = async () => {
        let url = productUrl.value;
        if (productFile.files && productFile.files[0]) {
            url = await toBase64(productFile.files[0]);
        }

        if (url) {
            productPreviewContainer.style.display = 'block';
            productPreview.innerHTML = `<img src="${url}" style="width: 100%; height: 100%; object-fit: cover;">`;
        } else {
            productPreviewContainer.style.display = 'none';
        }
    };

    productUrl.addEventListener('input', updateProductPreview);
    productFile.addEventListener('change', updateProductPreview);

    productForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentData = db.get();
        const id = productEditId.value;
        const name = productName.value;
        const spec = productSpec.value;
        let image = productUrl.value;

        if (productFile.files && productFile.files[0]) {
            image = await toBase64(productFile.files[0]);
        }

        if (!image) return alert('Pilih gambar atau masukkan URL!');

        if (id) {
            // Update
            const index = currentData.products.findIndex(p => p.id === parseInt(id));
            if (index !== -1) {
                currentData.products[index] = { id: parseInt(id), name, spec, image };
            }
        } else {
            // Add
            const newId = currentData.products.length > 0
                ? Math.max(...currentData.products.map(p => p.id)) + 1
                : 1;
            currentData.products.push({ id: newId, name, spec, image });
        }

        db.save(currentData);
        resetProductForm();
        renderProductList();
        alert(id ? 'Produk berhasil diupdate!' : 'Produk berhasil ditambahkan!');
    });

    renderProductList();

    // Gallery Management Logic
    const galleryList = document.getElementById('gallery-list');
    const galleryForm = document.getElementById('gallery-form');
    const galleryFile = document.getElementById('gallery-file');
    const galleryUrl = document.getElementById('gallery-url');
    const galleryPreview = document.getElementById('gallery-preview');
    const galleryPreviewContainer = document.getElementById('gallery-preview-container');
    const infoBarForm = document.getElementById('info-bar-form');
    const infoBarInput = document.getElementById('info-bar-input');

    // Populate Info Bar Text
    if (infoBarInput) {
        infoBarInput.value = data.hero.infoBarText || '';
    }

    if (infoBarForm) {
        infoBarForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const currentData = db.get();
            currentData.hero.infoBarText = infoBarInput.value;
            db.save(currentData);
            alert('Teks Info Bar berhasil disimpan!');
        });
    }

    const renderGalleryList = () => {
        const currentData = db.get();
        if (!currentData.gallery) currentData.gallery = [];
        galleryList.innerHTML = currentData.gallery.map((item, index) => `
            <div style="position: relative; aspect-ratio: 1; border-radius: 10px; overflow: hidden; background: #eee;">
                <img src="${item.image}" style="width: 100%; height: 100%; object-fit: cover;">
                <button onclick="deleteGalleryItem(${index})" style="position: absolute; top: 5px; right: 5px; width: 25px; height: 25px; border-radius: 50%; background: rgba(255, 77, 77, 0.9); color: white; border: none; font-size: 14px; cursor: pointer; display: flex; align-items: center; justify-content: center;">&times;</button>
            </div>
        `).join('');
    };

    window.deleteGalleryItem = (index) => {
        if (!confirm('Yakin ingin menghapus foto ini?')) return;
        const currentData = db.get();
        currentData.gallery.splice(index, 1);
        db.save(currentData);
        renderGalleryList();
    };

    const updateGalleryPreview = async () => {
        let url = galleryUrl.value;
        if (galleryFile.files && galleryFile.files[0]) {
            url = await toBase64(galleryFile.files[0]);
        }

        if (url) {
            galleryPreviewContainer.style.display = 'block';
            galleryPreview.innerHTML = `<img src="${url}" style="width: 100%; height: 100%; object-fit: cover;">`;
        } else {
            galleryPreviewContainer.style.display = 'none';
        }
    };

    galleryUrl.addEventListener('input', updateGalleryPreview);
    galleryFile.addEventListener('change', updateGalleryPreview);

    galleryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentData = db.get();
        let image = galleryUrl.value;

        if (galleryFile.files && galleryFile.files[0]) {
            image = await toBase64(galleryFile.files[0]);
        }

        if (!image) return alert('Pilih foto atau masukkan URL!');

        if (!currentData.gallery) currentData.gallery = [];
        const newId = currentData.gallery.length > 0
            ? Math.max(...currentData.gallery.map(i => i.id)) + 1
            : 1;

        currentData.gallery.push({ id: newId, image });
        db.save(currentData);

        galleryForm.reset();
        galleryPreviewContainer.style.display = 'none';
        renderGalleryList();
        alert('Foto berhasil ditambahkan ke galeri!');
    });

    renderGalleryList();
}

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}
