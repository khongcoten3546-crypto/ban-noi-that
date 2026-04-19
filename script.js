// ===== STATE =====
let cart = JSON.parse(localStorage.getItem('ahu_cart') || '[]');
let user = JSON.parse(localStorage.getItem('ahu_user') || 'null');
let currentPage = 'home';
let shopCategory = 'All';
let shopSearch = '';
let checkoutOpen = false;
let editingProduct = null;

// ===== MOCK DATA =====
let products = [
  { id: "1", name: "Bàn Gỗ Sồi Ahu", price: 1200000, description: "Bàn gỗ sồi cao cấp, thiết kế hiện đại.", image: "https://picsum.photos/seed/desk/600/400", category: "Furniture" },
  { id: "2", name: "Ghế Minimalist Ahu", price: 850000, description: "Ghế ngồi thoải mái với phong cách tối giản.", image: "https://picsum.photos/seed/chair/600/400", category: "Furniture" },
  { id: "3", name: "Đèn Bàn Modernist", price: 450000, description: "Đèn bàn thông minh, ánh sáng vàng ấm.", image: "https://picsum.photos/seed/lamp/600/400", category: "Lighting" },
  { id: "4", name: "Tủ Sách Ahu Beige", price: 2500000, description: "Tủ sách gỗ màu be, không gian lưu trữ rộng.", image: "https://picsum.photos/seed/bookshelf/600/400", category: "Storage" }
];
let orders = [
  { id: "ord_hist_1", customerName: "Nguyễn Văn A", email: "vana@example.com", address: "Hà Nội", total: 1200000, status: 'Delivered', createdAt: "2026-04-10T10:00:00.000Z", items: [{ id:"1", name:"Bàn Gỗ Sồi Ahu", price:1200000, quantity:1 }] },
  { id: "ord_hist_2", customerName: "Trần Thị B", email: "thib@example.com", address: "HCM", total: 850000, status: 'Delivered', createdAt: "2026-04-12T14:30:00.000Z", items: [{ id:"2", name:"Ghế Minimalist Ahu", price:850000, quantity:1 }] },
  { id: "ord_hist_3", customerName: "Lê Văn C", email: "vanc@example.com", address: "Đà Nẵng", total: 2500000, status: 'Delivered', createdAt: "2026-04-15T09:15:00.000Z", items: [{ id:"4", name:"Tủ Sách Ahu Beige", price:2500000, quantity:1 }] },
  { id: "ord_hist_4", customerName: "Phạm Minh D", email: "minhd@example.com", address: "Cần Thơ", total: 450000, status: 'Delivered', createdAt: "2026-04-18T16:45:00.000Z", items: [{ id:"3", name:"Đèn Bàn Modernist", price:450000, quantity:1 }] }
];
let users = [{ id: '1', username: 'user', password: '123', role: 'user', name: 'Người mua mẫu' }];

// ===== UTILS =====
function formatCurrency(amount) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
}

function saveCart() {
  localStorage.setItem('ahu_cart', JSON.stringify(cart));
}

function saveUser() {
  if (user) localStorage.setItem('ahu_user', JSON.stringify(user));
  else localStorage.removeItem('ahu_user');
}

function cartTotal() {
  return cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
}

function cartCount() {
  return cart.reduce((acc, i) => acc + i.quantity, 0);
}

// ===== CART LOGIC =====
function addToCart(product) {
  const existing = cart.find(i => i.id === product.id);
  if (existing) {
    cart = cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
  } else {
    cart = [...cart, { ...product, quantity: 1 }];
  }
  saveCart();
  updateCartBadge();
  showToast(`Đã thêm "${product.name}" vào giỏ!`);
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartBadge();
  navigate('cart');
}

function updateQuantity(id, delta) {
  cart = cart.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i);
  saveCart();
  updateCartBadge();
  navigate('cart');
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartBadge();
}

function updateCartBadge() {
  const badge = document.getElementById('cart-count');
  const count = cartCount();
  if (count > 0) {
    badge.textContent = count;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

// ===== TOAST =====
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = 'position:fixed;bottom:2rem;right:2rem;background:#1a1a1a;color:white;padding:1rem 1.5rem;border-radius:1rem;font-size:0.875rem;z-index:9999;transition:opacity 0.3s;font-family:Inter,sans-serif;';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => { toast.style.opacity = '0'; }, 2500);
}

// ===== NAVIGATION =====
function navigate(page, opts = {}) {
  currentPage = page;
  checkoutOpen = false;
  if (opts.category) shopCategory = opts.category;
  renderAll();
  window.scrollTo(0, 0);
}

function isAdminPage() {
  return ['admin', 'admin-dashboard', 'admin-revenue', 'admin-products', 'admin-orders'].includes(currentPage);
}

// ===== RENDER ALL =====
function renderAll() {
  renderHeader();
  renderMain();
  renderFooter();
  updateCartBadge();
}

// ===== HEADER =====
function renderHeader() {
  const header = document.getElementById('main-header');
  const footer = document.getElementById('main-footer');
  if (isAdminPage()) {
    header.classList.add('hidden');
    footer.classList.add('hidden');
  } else {
    header.classList.remove('hidden');
    footer.classList.remove('hidden');
  }

  const userArea = document.getElementById('header-user-area');
  if (!user) {
    userArea.innerHTML = `
      <a href="#" class="login-link" data-page="login">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
        <span class="login-link-text">Đăng nhập</span>
      </a>`;
  } else {
    userArea.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.75rem;">
        ${user.role === 'admin' ? `<a href="#" class="admin-link" data-page="admin-dashboard">Quản trị</a>` : ''}
        <div class="user-info">
          <p class="user-name">${user.name || user.username}</p>
          <p class="user-role">${user.role === 'admin' ? 'Quản trị viên' : 'Thành viên'}</p>
        </div>
        <button class="logout-btn" id="header-logout">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        </button>
      </div>`;
    document.getElementById('header-logout')?.addEventListener('click', logout);
  }

  renderMobileMenu();
}

function renderMobileMenu() {
  const mobileUserArea = document.getElementById('mobile-user-area');
  if (!user) {
    mobileUserArea.innerHTML = `<a href="#" class="mobile-login-link" data-page="login">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
      <span>Đăng nhập / Đăng ký</span></a>`;
  } else {
    mobileUserArea.innerHTML = `
      <p class="mobile-welcome">Xin chào, ${user.name || user.username}</p>
      ${user.role === 'admin' ? `<a href="#" class="mobile-admin-link" data-page="admin-dashboard">Vào trang Quản trị</a>` : ''}
      <button class="mobile-logout-btn" id="mobile-logout">Đăng xuất</button>`;
    document.getElementById('mobile-logout')?.addEventListener('click', () => { logout(); closeMobileMenu(); });
  }
}

function logout() {
  user = null;
  saveUser();
  navigate('home');
}

// Mobile menu
document.getElementById('mobile-menu-open').addEventListener('click', openMobileMenu);
document.getElementById('mobile-menu-close').addEventListener('click', closeMobileMenu);
document.getElementById('mobile-overlay').addEventListener('click', closeMobileMenu);

function openMobileMenu() {
  document.getElementById('mobile-menu').classList.remove('hidden');
  document.getElementById('mobile-overlay').classList.remove('hidden');
  // Trigger animation
  setTimeout(() => { document.getElementById('mobile-menu').style.transform = 'translateX(0)'; }, 10);
}

function closeMobileMenu() {
  document.getElementById('mobile-menu').classList.add('hidden');
  document.getElementById('mobile-overlay').classList.add('hidden');
}

// ===== FOOTER =====
function renderFooter() {
  document.getElementById('footer-year').textContent = `© ${new Date().getFullYear()} AHU MODERN DESIGN. ALL RIGHTS RESERVED.`;
}

// ===== MAIN RENDER =====
function renderMain() {
  const main = document.getElementById('app-main');
  switch (currentPage) {
    case 'home': main.innerHTML = renderHome(); bindHome(); break;
    case 'shop': main.innerHTML = renderShop(); bindShop(); break;
    case 'cart': main.innerHTML = renderCart(); bindCart(); break;
    case 'about': main.innerHTML = renderAbout(); break;
    case 'login': main.innerHTML = renderLogin(); bindLogin(); break;
    case 'admin': main.innerHTML = renderAdminLogin(); bindAdminLogin(); break;
    case 'admin-dashboard': main.innerHTML = renderAdminLayout('Tổng quan', renderDashboardContent()); bindAdminLayout('admin-dashboard'); break;
    case 'admin-revenue': main.innerHTML = renderAdminLayout('Doanh thu', renderRevenueContent()); bindAdminLayout('admin-revenue'); break;
    case 'admin-products': main.innerHTML = renderAdminLayout('Sản phẩm', renderProductsContent()); bindAdminLayout('admin-products'); bindProductsPage(); break;
    case 'admin-orders': main.innerHTML = renderAdminLayout('Đơn hàng', renderOrdersContent()); bindAdminLayout('admin-orders'); bindOrdersPage(); break;
  }
}

// ===== HOME =====
function renderHome() {
  const featured = products.slice(0, 3);
  return `
    <div class="overflow-hidden">
      <section class="home-hero">
        <div class="home-hero-inner">
          <div class="hero-text fade-in-up">
            <span class="hero-eyebrow">Bộ sưu tập 2026</span>
            <h1 class="hero-title">Thiết kế <br/><em>Cảm hứng</em> & <br/>Đương đại</h1>
            <p class="hero-desc">Khám phá những món đồ nội thất được chế tác tinh xảo mang lại vẻ đẹp bền vững.</p>
            <div class="hero-cta-group">
              <a href="#" data-page="shop" class="btn-cta">Mua ngay</a>
            </div>
          </div>
          <div class="hero-image-wrap scale-in">
            <div class="hero-image-box">
              <img src="https://picsum.photos/seed/home-hero/1200/1500" alt="Interior" referrerpolicy="no-referrer" />
            </div>
          </div>
        </div>
      </section>
      <section class="home-featured">
        <div class="home-featured-inner">
          <div class="featured-header">
            <h2 class="featured-title serif">Sản phẩm nổi bật</h2>
            <a href="#" data-page="shop" class="featured-all-link">Xem tất cả</a>
          </div>
          <div class="featured-grid">
            ${featured.map((p, i) => `
              <div class="product-card fade-in-up-delay-${i+1}">
                <div class="product-card-image">
                  <img src="${p.image}" alt="${p.name}" referrerpolicy="no-referrer" />
                  <div class="product-card-overlay">
                    <button class="product-card-btn add-to-cart-btn" data-id="${p.id}">Thêm vào giỏ</button>
                  </div>
                </div>
                <h3 class="product-card-name serif">${p.name}</h3>
                <p class="product-card-price">${formatCurrency(p.price)}</p>
              </div>`).join('')}
          </div>
        </div>
      </section>
    </div>`;
}

function bindHome() {
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      const p = products.find(p => p.id === id);
      if (p) addToCart(p);
    });
  });
}

// ===== SHOP =====
function renderShop() {
  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(shopSearch.toLowerCase()) &&
    (shopCategory === 'All' || p.category === shopCategory)
  );
  const categories = ['All', ...new Set(products.map(p => p.category))];
  return `
    <div style="padding-top:5rem;padding-bottom:10rem;">
      <section class="shop-hero">
        <h1 class="serif">Tất cả sản phẩm</h1>
      </section>
      <div class="shop-content">
        <div class="shop-filters">
          <div class="cat-filters">
            ${categories.map(cat => `
              <button class="cat-btn ${shopCategory === cat ? 'active' : ''}" data-cat="${cat}">${cat}</button>`).join('')}
          </div>
          <div class="search-wrap">
            <span class="search-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </span>
            <input type="text" placeholder="Tìm kiếm..." class="search-input" id="shop-search" value="${shopSearch}" />
          </div>
        </div>
        <div class="shop-grid">
          ${filtered.map(p => `
            <div class="shop-product-card">
              <div class="shop-product-image">
                <img src="${p.image}" alt="${p.name}" referrerpolicy="no-referrer" />
                <div class="shop-product-cta">
                  <button class="shop-product-btn add-to-cart-btn" data-id="${p.id}">Thêm vào giỏ</button>
                </div>
              </div>
              <p class="shop-product-cat">${p.category}</p>
              <h3 class="shop-product-name serif">${p.name}</h3>
              <p class="shop-product-price">${formatCurrency(p.price)}</p>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

function bindShop() {
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      shopCategory = e.currentTarget.dataset.cat;
      navigate('shop');
    });
  });
  document.getElementById('shop-search')?.addEventListener('input', e => {
    shopSearch = e.target.value;
    const filtered = products.filter(p =>
      p.name.toLowerCase().includes(shopSearch.toLowerCase()) &&
      (shopCategory === 'All' || p.category === shopCategory)
    );
    const grid = document.querySelector('.shop-grid');
    grid.innerHTML = filtered.map(p => `
      <div class="shop-product-card">
        <div class="shop-product-image">
          <img src="${p.image}" alt="${p.name}" referrerpolicy="no-referrer" />
          <div class="shop-product-cta">
            <button class="shop-product-btn add-to-cart-btn" data-id="${p.id}">Thêm vào giỏ</button>
          </div>
        </div>
        <p class="shop-product-cat">${p.category}</p>
        <h3 class="shop-product-name serif">${p.name}</h3>
        <p class="shop-product-price">${formatCurrency(p.price)}</p>
      </div>`).join('');
    bindShopBtns();
  });
  bindShopBtns();
}

function bindShopBtns() {
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      const p = products.find(p => p.id === id);
      if (p) addToCart(p);
    });
  });
}

// ===== CART =====
function renderCart() {
  if (cart.length === 0) {
    return `<div class="cart-empty">
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
      <h1 class="serif">Giỏ hàng trống</h1>
      <a href="#" data-page="shop" class="btn-cta">Xem sản phẩm</a>
    </div>`;
  }
  return `
    <div class="cart-page">
      <h1 class="cart-title serif">Giỏ hàng</h1>
      <div class="cart-grid">
        <div class="cart-items">
          ${cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
              <div class="cart-item-img"><img src="${item.image}" alt="${item.name}" /></div>
              <div class="cart-item-info">
                <div class="cart-item-header">
                  <h3 class="serif">${item.name}</h3>
                  <button class="cart-item-remove" data-remove="${item.id}">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
                  </button>
                </div>
                <div class="cart-item-footer">
                  <div class="qty-control">
                    <button class="qty-btn" data-qty-id="${item.id}" data-delta="-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" data-qty-id="${item.id}" data-delta="1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                    </button>
                  </div>
                  <p class="cart-item-price">${formatCurrency(item.price * item.quantity)}</p>
                </div>
              </div>
            </div>`).join('')}
        </div>
        <div class="cart-summary">
          <div class="cart-total">
            <span>Tổng cộng</span>
            <span class="cart-total-amount">${formatCurrency(cartTotal())}</span>
          </div>
          <button class="btn-checkout" id="checkout-toggle">
            ${!user ? 'Đăng nhập để thanh toán' : (checkoutOpen ? 'Hủy' : 'Thanh toán')}
          </button>
          ${checkoutOpen ? `
          <form id="checkout-form" class="checkout-form">
            <input name="name" required placeholder="Họ và tên" class="checkout-input" />
            <input name="email" type="email" required placeholder="Email" class="checkout-input" />
            <textarea name="address" required placeholder="Địa chỉ giao hàng" class="checkout-textarea"></textarea>
            <button type="submit" class="btn-confirm">Xác nhận</button>
          </form>` : ''}
        </div>
      </div>
    </div>`;
}

function bindCart() {
  document.querySelectorAll('[data-remove]').forEach(btn => {
    btn.addEventListener('click', e => { removeFromCart(e.currentTarget.dataset.remove); });
  });
  document.querySelectorAll('[data-qty-id]').forEach(btn => {
    btn.addEventListener('click', e => {
      updateQuantity(e.currentTarget.dataset.qtyId, parseInt(e.currentTarget.dataset.delta));
    });
  });
  document.getElementById('checkout-toggle')?.addEventListener('click', () => {
    if (!user) { navigate('login'); return; }
    checkoutOpen = !checkoutOpen;
    navigate('cart');
  });
  document.getElementById('checkout-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newOrder = {
      id: Date.now().toString(), customerName: fd.get('name'), email: fd.get('email'),
      address: fd.get('address'), items: [...cart], total: cartTotal(),
      status: 'Pending', createdAt: new Date().toISOString()
    };
    orders.push(newOrder);
    clearCart();
    document.getElementById('app-main').innerHTML = `
      <div class="cart-success">
        <div class="success-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="transform:rotate(-45deg)"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </div>
        <h1 class="serif">Đặt hàng thành công!</h1>
        <a href="#" data-page="shop" class="btn-cta">Tiếp tục mua sắm</a>
      </div>`;
  });
}

// ===== ABOUT =====
function renderAbout() {
  const values = [
    { icon: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`, title: "Bền Vững", desc: "Cam kết sử dụng nguyên liệu thân thiện với môi trường." },
    { icon: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`, title: "Chất Lượng", desc: "Mỗi sản phẩm là một tác phẩm nghệ thuật bền bỉ." },
    { icon: `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`, title: "Cảm Hứng", desc: "Lấy cảm hứng từ sự giao thoa nghệ thuật và thiên nhiên." }
  ];
  return `
    <div style="padding-top:5rem;">
      <section class="about-hero">
        <div class="about-hero-inner">
          <div class="fade-in-up">
            <span class="about-eyebrow">Về chúng tôi</span>
            <h1 class="about-title">Định nghĩa lại <br/><em>Sự sang trọng</em></h1>
            <p class="about-desc">Ahu ra đời từ niềm đam mê với sự tối giản và không gian sống hiện đại.</p>
          </div>
          <div class="about-image-wrap fade-in">
            <img src="https://picsum.photos/seed/about-ahu/1000/1250" alt="About" referrerpolicy="no-referrer" />
          </div>
        </div>
      </section>
      <section class="about-values">
        <div class="about-values-inner">
          ${values.map(v => `
            <div class="value-card fade-in">
              <div class="value-icon">${v.icon}</div>
              <h3 class="value-title serif">${v.title}</h3>
              <p class="value-desc">${v.desc}</p>
            </div>`).join('')}
        </div>
      </section>
    </div>`;
}

// ===== LOGIN =====
function renderLogin() {
  return `
    <div class="login-page">
      <div class="login-box scale-in">
        <h1 class="login-title serif">Ahu Account</h1>
        <p class="login-subtitle" id="login-mode-label">Đăng nhập</p>
        <div id="login-error" class="error-msg hidden"></div>
        <form id="login-form" class="login-form">
          <input id="lf-name" placeholder="Tên của bạn" class="login-input hidden" />
          <input id="lf-username" placeholder="Tên tài khoản" class="login-input" required />
          <input id="lf-password" type="password" placeholder="Mật khẩu" class="login-input" required />
          <button type="submit" class="btn-primary">Xử lý</button>
        </form>
        <button id="login-toggle" class="login-toggle" style="font-size:0.875rem;color:#af9d80;font-weight:700;">Đăng ký ngay</button>
      </div>
    </div>`;
}

let isLoginMode = true;
function bindLogin() {
  isLoginMode = true;
  const toggle = document.getElementById('login-toggle');
  const nameField = document.getElementById('lf-name');
  const label = document.getElementById('login-mode-label');
  toggle.addEventListener('click', () => {
    isLoginMode = !isLoginMode;
    label.textContent = isLoginMode ? 'Đăng nhập' : 'Đăng ký';
    toggle.textContent = isLoginMode ? 'Đăng ký ngay' : 'Tôi đã có tài khoản';
    nameField.classList.toggle('hidden', isLoginMode);
  });
  document.getElementById('login-form').addEventListener('submit', e => {
    e.preventDefault();
    const username = document.getElementById('lf-username').value;
    const password = document.getElementById('lf-password').value;
    const name = document.getElementById('lf-name').value;
    const errEl = document.getElementById('login-error');
    if (isLoginMode) {
      // login
      if (username === 'admin' && password === '123') {
        user = { username: 'admin', role: 'admin', name: 'Administrator' };
        saveUser(); navigate('admin-dashboard'); return;
      }
      const found = users.find(u => u.username === username && u.password === password);
      if (found) { user = { username: found.username, role: found.role, name: found.name }; saveUser(); navigate('home'); }
      else { errEl.textContent = 'Sai tài khoản hoặc mật khẩu'; errEl.classList.remove('hidden'); }
    } else {
      // signup
      if (users.find(u => u.username === username)) { errEl.textContent = 'Tên tài khoản đã tồn tại'; errEl.classList.remove('hidden'); return; }
      const newUser = { id: Date.now().toString(), username, password, role: 'user', name: name || username };
      users.push(newUser);
      user = { username, role: 'user', name: newUser.name };
      saveUser(); navigate('home');
    }
  });
}

// ===== ADMIN LOGIN =====
function renderAdminLogin() {
  return `
    <div class="admin-login-page">
      <div class="admin-login-box scale-in">
        <h1 class="admin-login-title serif">Ahu Admin</h1>
        <div id="admin-login-error" class="error-msg hidden" style="margin-bottom:1rem;"></div>
        <form id="admin-login-form" class="admin-login-form">
          <input id="alf-username" placeholder="admin" class="login-input" required />
          <input id="alf-password" type="password" placeholder="••••••" class="login-input" required />
          <button type="submit" class="btn-primary">Đăng nhập</button>
        </form>
      </div>
    </div>`;
}

function bindAdminLogin() {
  document.getElementById('admin-login-form').addEventListener('submit', e => {
    e.preventDefault();
    const un = document.getElementById('alf-username').value;
    const pw = document.getElementById('alf-password').value;
    if (un === 'admin' && pw === '123') {
      user = { username: 'admin', role: 'admin', name: 'Administrator' };
      saveUser(); navigate('admin-dashboard');
    } else {
      const err = document.getElementById('admin-login-error');
      err.textContent = 'Sai tài khoản hoặc mật khẩu';
      err.classList.remove('hidden');
    }
  });
}

// ===== ADMIN LAYOUT =====
const adminMenuItems = [
  { label: 'Bảng điều khiển', page: 'admin-dashboard', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>` },
  { label: 'Doanh thu', page: 'admin-revenue', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>` },
  { label: 'Sản phẩm', page: 'admin-products', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>` },
  { label: 'Đơn hàng', page: 'admin-orders', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>` },
];

function renderAdminSidebar(activePage) {
  return `
    <div class="admin-sidebar-logo">
      <a href="#" data-page="home" class="logo-link">Ahu<span class="logo-dot">.</span><span class="admin-badge">Admin</span></a>
    </div>
    <nav class="admin-nav">
      ${adminMenuItems.map(item => `
        <a href="#" data-page="${item.page}" class="admin-nav-link ${activePage === item.page ? 'active' : ''}">
          ${item.icon}<span>${item.label}</span>
        </a>`).join('')}
    </nav>
    <div class="admin-sidebar-footer">
      <a href="#" data-page="home" class="admin-sidebar-view-link">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
        <span>Xem Website</span>
      </a>
      <button class="admin-sidebar-logout" id="admin-sidebar-logout">
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        <span>Đăng xuất</span>
      </button>
    </div>`;
}

function renderAdminLayout(title, content) {
  return `
    <div class="admin-layout">
      <aside class="admin-sidebar">${renderAdminSidebar(currentPage)}</aside>
      <div class="admin-mobile-overlay" id="admin-mobile-overlay"></div>
      <div class="admin-mobile-sidebar" id="admin-mobile-sidebar">${renderAdminSidebar(currentPage)}</div>
      <div class="admin-main">
        <header class="admin-topbar">
          <div class="admin-topbar-left">
            <button class="admin-sidebar-toggle" id="admin-sidebar-toggle">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <h2 class="admin-topbar-title">${title}</h2>
          </div>
          <div class="admin-topbar-right">
            <div class="admin-user-info"><p class="admin-user-name">Admin Ahu</p><p class="admin-user-role">Quản trị viên</p></div>
            <div class="admin-avatar">A</div>
          </div>
        </header>
        <div class="admin-content">${content}</div>
      </div>
    </div>`;
}

function bindAdminLayout(activePage) {
  document.getElementById('admin-sidebar-logout')?.addEventListener('click', () => { user = null; saveUser(); navigate('admin'); });
  document.querySelectorAll('#admin-mobile-sidebar [data-page], .admin-sidebar [data-page]').forEach(el => {
    // handled by global delegation
  });
  const toggle = document.getElementById('admin-sidebar-toggle');
  const sidebar = document.getElementById('admin-mobile-sidebar');
  const overlay = document.getElementById('admin-mobile-overlay');
  toggle?.addEventListener('click', () => { sidebar.classList.add('open'); overlay.classList.add('show'); });
  overlay?.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.remove('show'); });
}

// ===== DASHBOARD =====
function renderDashboardContent() {
  const revenue = orders.reduce((a, b) => a + b.total, 0);
  const recent = [...orders].reverse().slice(0, 5);
  return `
    <div class="space-y-12">
      <div class="stat-cards">
        <div class="stat-card fade-in-up">
          <div class="stat-icon emerald"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg></div>
          <div><p class="stat-label">Doanh thu</p><p class="stat-value serif">${formatCurrency(revenue)}</p></div>
        </div>
        <div class="stat-card fade-in-up-delay-1">
          <div class="stat-icon blue"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg></div>
          <div><p class="stat-label">Đơn hàng</p><p class="stat-value serif">${orders.length}</p></div>
        </div>
        <div class="stat-card fade-in-up-delay-2">
          <div class="stat-icon orange"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg></div>
          <div><p class="stat-label">Sản phẩm</p><p class="stat-value serif">${products.length}</p></div>
        </div>
      </div>
      <div class="admin-table-box">
        <h3 class="admin-table-title serif">Đơn hàng gần đây</h3>
        <table class="admin-table">
          <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>Tổng</th><th>Trạng thái</th></tr></thead>
          <tbody>
            ${recent.map(o => `<tr>
              <td>#${o.id.slice(-6)}</td>
              <td>${o.customerName}</td>
              <td style="font-weight:700;">${formatCurrency(o.total)}</td>
              <td><span class="status-badge">${o.status}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

// ===== REVENUE =====
function renderRevenueContent() {
  const totalRev = orders.filter(o => o.status !== 'Cancelled').reduce((a, b) => a + b.total, 0);
  const map = {};
  orders.filter(o => o.status !== 'Cancelled').forEach(o => {
    const d = new Date(o.createdAt).toLocaleDateString('vi-VN');
    map[d] = (map[d] || 0) + o.total;
  });
  const chartData = Object.entries(map).map(([date, amount]) => ({ date, amount }));
  const maxAmt = Math.max(...chartData.map(d => d.amount), 1);
  return `
    <div>
      <div class="revenue-total-box" style="margin-bottom:2rem;">
        <p class="revenue-total-label">Tổng doanh thu</p>
        <h3 class="revenue-total-value serif">${formatCurrency(totalRev)}</h3>
      </div>
      <div class="revenue-chart-box">
        <p class="revenue-chart-title">Doanh thu theo ngày</p>
        <div class="chart-bars">
          ${chartData.map(d => `
            <div class="chart-bar-wrap">
              <div class="chart-bar" style="height:${Math.max(4, (d.amount / maxAmt) * 100)}%" title="${formatCurrency(d.amount)}"></div>
              <span class="chart-label">${d.date}</span>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
}

// ===== ADMIN PRODUCTS =====
function renderProductsContent() {
  return `
    <div>
      <div class="admin-products-header">
        <button class="btn-add-product" id="open-product-modal">Thêm sản phẩm</button>
      </div>
      <div class="admin-products-grid">
        ${products.map(p => `
          <div class="admin-product-card">
            <img src="${p.image}" class="admin-product-img" referrerpolicy="no-referrer" />
            <h3 class="admin-product-name serif">${p.name}</h3>
            <p class="admin-product-price">${formatCurrency(p.price)}</p>
            <div class="admin-product-actions">
              <button class="action-btn edit-product-btn" data-id="${p.id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              </button>
              <button class="action-btn delete delete-product-btn" data-id="${p.id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              </button>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

function bindProductsPage() {
  document.getElementById('open-product-modal')?.addEventListener('click', () => {
    editingProduct = null;
    document.getElementById('pf-name').value = '';
    document.getElementById('pf-price').value = '';
    document.getElementById('pf-category').value = '';
    document.getElementById('pf-desc').value = '';
    document.getElementById('pf-image').value = '';
    document.getElementById('product-modal').classList.remove('hidden');
  });
  document.querySelectorAll('.edit-product-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      const p = products.find(p => p.id === id);
      if (!p) return;
      editingProduct = p;
      document.getElementById('pf-name').value = p.name;
      document.getElementById('pf-price').value = p.price;
      document.getElementById('pf-category').value = p.category;
      document.getElementById('pf-desc').value = p.description;
      document.getElementById('pf-image').value = p.image;
      document.getElementById('product-modal').classList.remove('hidden');
    });
  });
  document.querySelectorAll('.delete-product-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.id;
      products = products.filter(p => p.id !== id);
      navigate('admin-products');
    });
  });
}

// Modal
document.getElementById('modal-close')?.addEventListener('click', () => {
  document.getElementById('product-modal').classList.add('hidden');
});
document.getElementById('product-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('pf-name').value;
  const price = Number(document.getElementById('pf-price').value);
  const category = document.getElementById('pf-category').value;
  const description = document.getElementById('pf-desc').value;
  const image = document.getElementById('pf-image').value;
  if (editingProduct) {
    products = products.map(p => p.id === editingProduct.id ? { ...p, name, price, category, description, image } : p);
  } else {
    products.push({ id: Date.now().toString(), name, price, category, description, image });
  }
  document.getElementById('product-modal').classList.add('hidden');
  navigate('admin-products');
});

// ===== ADMIN ORDERS =====
function renderOrdersContent() {
  return `
    <div class="orders-table-box">
      <table class="orders-table">
        <thead><tr><th>Đơn</th><th>Khách</th><th>Sản phẩm</th><th>Tổng</th><th>Trạng thái</th></tr></thead>
        <tbody>
          ${orders.map(o => `<tr>
            <td class="order-id">#${o.id.slice(-6)}</td>
            <td><div><p>${o.customerName}</p><p class="order-customer-email">${o.email}</p></div></td>
            <td>${o.items.length} món</td>
            <td class="order-total">${formatCurrency(o.total)}</td>
            <td>
              ${o.status === 'Pending' ? `
                <div class="order-actions">
                  <button class="order-btn approve" data-order-id="${o.id}" data-status="Delivered">Chọn</button>
                  <button class="order-btn cancel" data-order-id="${o.id}" data-status="Cancelled">Hủy</button>
                </div>` : `<span class="status-badge">${o.status === 'Delivered' ? 'Đã giao' : o.status === 'Cancelled' ? 'Đã hủy' : o.status}</span>`}
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

function bindOrdersPage() {
  document.querySelectorAll('[data-order-id]').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = e.currentTarget.dataset.orderId;
      const status = e.currentTarget.dataset.status;
      orders = orders.map(o => o.id === id ? { ...o, status } : o);
      navigate('admin-orders');
    });
  });
}

// ===== GLOBAL CLICK DELEGATION =====
document.addEventListener('click', e => {
  const link = e.target.closest('[data-page]');
  if (link) {
    e.preventDefault();
    const page = link.dataset.page;
    const cat = link.dataset.cat;
    if (page === 'shop' && cat) { shopCategory = cat; }
    // Guards
    if (['admin-dashboard','admin-revenue','admin-products','admin-orders'].includes(page) && (!user || user.role !== 'admin')) {
      navigate('admin'); return;
    }
    if (page === 'login' && user) { navigate('home'); return; }
    closeMobileMenu();
    navigate(page);
  }
});

// ===== INIT =====
function init() {
  renderFooter();
  renderAll();
}

init();



function navigate(page, opts = {}) {
  currentPage = page;
 
  if (opts.category) shopCategory = opts.category;
  renderAll();
  window.scrollTo(0, 0);
}