/* -----------------------------------------------------------
   BOUTIQUE - Main JavaScript Logic (Improved)
----------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', function() {

    // ── CART STATE ──────────────────────────────────────────
    let cart = JSON.parse(localStorage.getItem('boutiqueCart')) || [];

    function saveCart() {
        localStorage.setItem('boutiqueCart', JSON.stringify(cart));
    }

    function getTotalCount() {
        return cart.reduce((sum, item) => sum + item.qty, 0);
    }

    function getTotalPrice() {
        return cart.reduce((sum, item) => sum + (item.price * item.qty), 0).toFixed(2);
    }

    // ── UPDATE BADGE ─────────────────────────────────────────
    function updateBadge() {
        const badges = document.querySelectorAll('.cart-badge');
        const count = getTotalCount();
        badges.forEach(b => {
            b.innerText = count;
            b.style.display = count > 0 ? 'flex' : 'none';
        });
    }

    // ── RENDER CART DRAWER ───────────────────────────────────
    function renderCart() {
        const body = document.getElementById('cartBody');
        const totalEl = document.getElementById('cartTotal');
        const countEl = document.getElementById('cartCount');
        const checkoutBtn = document.getElementById('checkoutBtn');

        if (!body) return;

        if (cart.length === 0) {
            body.innerHTML = `
                <div class="text-center py-5">
                    <i class="bi bi-bag fs-1 text-muted d-block mb-3"></i>
                    <p class="text-muted small">Your bag is empty.</p>
                    <a href="shop.html" class="btn btn-dark rounded-0 px-4 text-uppercase small fw-bold mt-2">Start Shopping</a>
                </div>`;
            if (totalEl) totalEl.innerText = '$0.00';
            if (countEl) countEl.innerText = '0';
            if (checkoutBtn) checkoutBtn.classList.add('disabled');
            return;
        }

        if (checkoutBtn) checkoutBtn.classList.remove('disabled');
        if (countEl) countEl.innerText = getTotalCount();
        if (totalEl) totalEl.innerText = '$' + getTotalPrice();

        body.innerHTML = cart.map((item, i) => `
            <div class="d-flex gap-3 mb-4 pb-4 border-bottom align-items-start">
                <img src="${item.img}" style="width:80px;height:100px;object-fit:cover;" alt="${item.name}">
                <div class="flex-grow-1">
                    <h6 class="mb-1 fw-bold small">${item.name}</h6>
                    <p class="text-muted mb-1 small">Size: ${item.size || 'M'}</p>
                    <div class="d-flex align-items-center gap-2 mt-2">
                        <button class="btn btn-sm border qty-btn" data-index="${i}" data-action="dec" style="width:28px;height:28px;padding:0;line-height:1;">−</button>
                        <span class="small fw-bold">${item.qty}</span>
                        <button class="btn btn-sm border qty-btn" data-index="${i}" data-action="inc" style="width:28px;height:28px;padding:0;line-height:1;">+</button>
                    </div>
                    <p class="fw-bold small mt-2 mb-0">$${(item.price * item.qty).toFixed(2)}</p>
                </div>
                <button class="btn btn-sm border-0 text-muted remove-btn" data-index="${i}"><i class="bi bi-trash"></i></button>
            </div>`).join('');

        // Qty buttons
        document.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = parseInt(this.dataset.index);
                if (this.dataset.action === 'inc') {
                    cart[idx].qty++;
                } else {
                    cart[idx].qty--;
                    if (cart[idx].qty <= 0) cart.splice(idx, 1);
                }
                saveCart();
                updateBadge();
                renderCart();
            });
        });

        // Remove buttons
        document.querySelectorAll('.remove-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                cart.splice(parseInt(this.dataset.index), 1);
                saveCart();
                updateBadge();
                renderCart();
            });
        });
    }

    // ── ADD TO CART BUTTONS ──────────────────────────────────
    document.querySelectorAll('.add-to-cart-btn, [data-add-cart]').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const name = this.dataset.name || document.querySelector('h1')?.innerText || 'Product';
            const price = parseFloat(this.dataset.price) || 85;
            const img = this.dataset.img || document.querySelector('.product-main-img')?.src || 'https://images.pexels.com/photos/31400266/pexels-photo-31400266.jpeg';
            const size = document.querySelector('.btn-check:checked + label')?.innerText || 'M';

            const existing = cart.find(i => i.name === name && i.size === size);
            if (existing) {
                existing.qty++;
            } else {
                cart.push({ name, price, img, size, qty: 1 });
            }

            saveCart();
            updateBadge();
            renderCart();

            // Button feedback
            const orig = this.innerText;
            this.innerText = '✓ ADDED';
            this.classList.add('bg-success', 'text-white', 'border-success');
            setTimeout(() => {
                this.innerText = orig;
                this.classList.remove('bg-success', 'text-white', 'border-success');
            }, 1500);

            // Open drawer
            const drawer = document.getElementById('cartDrawer');
            if (drawer) new bootstrap.Offcanvas(drawer).show();
        });
    });

    // ── NAVBAR SCROLL ────────────────────────────────────────
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (navbar) navbar.classList.toggle('shadow-sm', window.scrollY > 50);
    });

    // ── ACTIVE LINK ───────────────────────────────────────────
    const current = location.pathname.split('/').pop();
    document.querySelectorAll('.nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === current || (current === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // ── SEARCH MODAL ──────────────────────────────────────────
    const searchBtn = document.querySelector('.search-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            const modal = document.getElementById('searchModal');
            if (modal) new bootstrap.Modal(modal).show();
        });
    }

    // ── INIT ─────────────────────────────────────────────────
    updateBadge();
    renderCart();
});
