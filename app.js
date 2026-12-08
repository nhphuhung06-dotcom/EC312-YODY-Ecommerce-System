// ==========================================================================
// YODY OMNICHANNEL FASHION E-COMMERCE SYSTEM (EC312 - UIT)
// Core Application Logic — Upgraded with UI/UX Pro Max v2.0 Standards
// ==========================================================================

let allProducts = [];
let filteredProducts = [];
let cart = JSON.parse(localStorage.getItem('yody_cart')) || [];
let orders = JSON.parse(localStorage.getItem('yody_orders')) || [];

// Filter State
let currentCategory = 'all';
let currentPriceFilter = 'all';
let currentSizeFilter = null;
let currentColorFilter = null;
let currentMaterialFilter = 'all';
let currentSort = 'featured';
let searchQuery = '';
let currentPage = 1;
const PAGE_SIZE = 24;

// Promo & Modal State
let appliedVoucher = null;
let activeModalProduct = null;
let modalSelectedColor = '';
let modalSelectedSize = 'L';
let modalQty = 1;

// Crisp Inline SVG Icons (Zero font-dependency, WCAG compliant)
const SVG_ICONS = {
  star: '<svg class="w-3.5 h-3.5 text-amber-500 fill-amber-500 inline" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>',
  cartPlus: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>',
  trash: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>',
  check: '<svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  chevLeft: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>',
  chevRight: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>'
};

const COLOR_HEX_MAP = {
  'Đen': '#1E293B',
  'Trắng': '#FFFFFF',
  'Xanh Navy': '#0F2942',
  'Be': '#F5EBE0',
  'Xanh Cổ Vịt': '#0D5C75',
  'Ghi Xám': '#94A3B8',
  'Xanh Mint': '#A7F3D0',
  'Hồng Pastel': '#FBCFE8',
  'Rêu Đậm': '#3F6212',
  'Vàng Cát': '#FDE68A'
};

// --------------------------------------------------------------------------
// Toast Notification System (Replaces blocking browser alert())
// --------------------------------------------------------------------------
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const styles = {
    success: 'bg-emerald-900 text-white border-emerald-700',
    error: 'bg-red-700 text-white border-red-800',
    warning: 'bg-amber-900 text-white border-amber-700',
    info: 'bg-yody-navy text-white border-slate-700'
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto toast-enter flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg border text-xs font-semibold ${styles[type] || styles.info}`;
  toast.innerHTML = `
    <span class="leading-snug">${message}</span>
    <button type="button" aria-label="Đóng thông báo" class="text-white/75 hover:text-white p-1 rounded" onclick="this.parentElement.remove()">✕</button>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentElement) toast.remove();
  }, 3500);
}

function showWishlistNotice() {
  showToast('Sản phẩm yêu thích được lưu tự động trong phiên làm việc của bạn.', 'info');
}

// --------------------------------------------------------------------------
// Seed Demo Orders
// --------------------------------------------------------------------------
function seedDefaultOrders() {
  if (orders.length === 0) {
    orders = [
      {
        id: 'YD-20261125-8492',
        customer: 'Nguyễn Hữu Phú Hưng',
        phone: '0987654321',
        address: 'Khu phố 6, P. Linh Trung, TP. Thủ Đức, TP. Hồ Chí Minh',
        items: [
          { sku: 'YD1001', name: 'Áo Polo Nam Giấy Siêu Nhẹ Dáng Suông', price: 549000, size: 'L', color: 'Xanh Navy', qty: 1 }
        ],
        subtotal: 549000,
        discount: 50000,
        shippingFee: 0,
        total: 499000,
        payment: 'VNPAY',
        status: 'PAID',
        carrier: 'Giao Hàng Nhanh (GHN)',
        createdAt: '2026-11-25 01:30'
      },
      {
        id: 'YD-20261124-7123',
        customer: 'Trần Minh Khôi',
        phone: '0912345678',
        address: '123 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh',
        items: [
          { sku: 'YD1008', name: 'Áo Sơ Mi Nam Dài Tay Sợi Cafe Khử Mùi', price: 399000, size: 'M', color: 'Trắng', qty: 2 }
        ],
        subtotal: 798000,
        discount: 0,
        shippingFee: 0,
        total: 798000,
        payment: 'COD',
        status: 'PACKED',
        carrier: 'Viettel Post',
        createdAt: '2026-11-24 16:45'
      },
      {
        id: 'YD-20261124-5501',
        customer: 'Lê Hoàng Nam',
        phone: '0933221100',
        address: 'Ký túc xá Khu A, ĐHQG-HCM, Thủ Đức',
        items: [
          { sku: 'YD1015', name: 'Quần Jean Nam Co Giãn 4 Chiều Thoáng Khí', price: 449000, size: 'XL', color: 'Đen', qty: 1 }
        ],
        subtotal: 449000,
        discount: 67350,
        shippingFee: 25000,
        total: 406650,
        payment: 'COD',
        status: 'SHIPPING',
        carrier: 'Giao Hàng Nhanh (GHN)',
        createdAt: '2026-11-24 10:15'
      }
    ];
    saveOrders();
  }
}

// --------------------------------------------------------------------------
// Initialization & Keyboard Accessibility (Escape closes modals/drawers)
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide) {
    lucide.createIcons();
  }
  initData();

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      closeSizeGuideModal();
      closeCheckoutModal();
      toggleCartDrawer(false);
      document.getElementById('orderSuccessModal')?.classList.add('hidden');
      document.getElementById('searchDropdown')?.classList.add('hidden');
    }
  });

  // Close search dropdown when clicking outside
  document.addEventListener('click', (e) => {
    const searchInput = document.getElementById('searchInput');
    const dropdown = document.getElementById('searchDropdown');
    if (dropdown && searchInput && !searchInput.parentElement.parentElement.contains(e.target)) {
      dropdown.classList.add('hidden');
    }
  });
});

function initData() {
  if (typeof YODY_PRODUCTS_DATA !== 'undefined' && Array.isArray(YODY_PRODUCTS_DATA)) {
    allProducts = YODY_PRODUCTS_DATA;
    finishInit();
  } else {
    fetch('products_500.json')
      .then(res => res.json())
      .then(data => {
        allProducts = data;
        finishInit();
      })
      .catch(err => {
        console.error('Error loading products data:', err);
        showToast('Không thể tải dữ liệu sản phẩm. Vui lòng kiểm tra file products_data.js.', 'error');
      });
  }
}

function finishInit() {
  seedDefaultOrders();
  filteredProducts = [...allProducts];
  renderColorFilters();
  applyFilters();
  updateCartBadge();
  updateAdminKPIs();
  renderAdminProducts();
  renderAdminOrders();
}

// --------------------------------------------------------------------------
// View Switching
// --------------------------------------------------------------------------
function switchView(viewName) {
  const storeView = document.getElementById('storeView');
  const trackingView = document.getElementById('trackingView');
  const adminView = document.getElementById('adminView');
  const navStoreBtn = document.getElementById('navStoreBtn');

  storeView.classList.add('hidden');
  trackingView.classList.add('hidden');
  adminView.classList.add('hidden');

  if (viewName === 'store') {
    storeView.classList.remove('hidden');
    navStoreBtn.classList.add('text-yody-navy', 'bg-slate-100');
  } else if (viewName === 'tracking') {
    trackingView.classList.remove('hidden');
    navStoreBtn.classList.remove('bg-slate-100');
  } else if (viewName === 'admin') {
    adminView.classList.remove('hidden');
    navStoreBtn.classList.remove('bg-slate-100');
    updateAdminKPIs();
    renderAdminProducts();
    renderAdminOrders();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetAndHome() {
  resetFilters();
  switchView('store');
}

function scrollToProducts() {
  document.getElementById('productSection').scrollIntoView({ behavior: 'smooth' });
}

// --------------------------------------------------------------------------
// Filters & Search
// --------------------------------------------------------------------------
function renderColorFilters() {
  const container = document.getElementById('colorFilterContainer');
  if (!container) return;

  const colors = Object.keys(COLOR_HEX_MAP);
  let html = `
    <button onclick="toggleColorFilter(null)" class="text-xs px-3 min-h-[30px] rounded-full border border-slate-200 ${currentColorFilter === null ? 'bg-yody-navy text-white font-bold' : 'bg-slate-50 text-slate-700 hover:bg-slate-100'} transition">
      Tất cả
    </button>
  `;

  colors.forEach(col => {
    const hex = COLOR_HEX_MAP[col] || '#ccc';
    const isActive = currentColorFilter === col;
    const isLight = col === 'Trắng' || col === 'Be' || col === 'Vàng Cát' || col === 'Xanh Mint' || col === 'Hồng Pastel';
    html += `
      <button
        onclick="toggleColorFilter('${col}')"
        title="Lọc màu ${col}"
        aria-label="Lọc màu ${col}"
        aria-pressed="${isActive}"
        class="color-swatch flex items-center justify-center ${isActive ? 'active' : ''}"
        style="background-color: ${hex};"
      >
        ${isActive ? `<span class="${isLight ? 'text-slate-900' : 'text-white'}">${SVG_ICONS.check}</span>` : ''}
      </button>
    `;
  });
  container.innerHTML = html;
}

function filterByCategory(cat) {
  currentCategory = cat;
  currentPage = 1;

  document.querySelectorAll('.cat-pill').forEach(btn => {
    if (btn.innerText.includes(cat) || (cat === 'all' && btn.innerText.includes('Tất cả'))) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  applyFilters();
}

function toggleSizeFilter(size) {
  currentSizeFilter = currentSizeFilter === size ? null : size;
  document.querySelectorAll('.size-btn').forEach(btn => {
    const active = btn.dataset.size === currentSizeFilter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
  });
  currentPage = 1;
  applyFilters();
}

function toggleColorFilter(color) {
  currentColorFilter = color;
  currentPage = 1;
  renderColorFilters();
  applyFilters();
}

function resetFilters() {
  currentCategory = 'all';
  currentPriceFilter = 'all';
  currentSizeFilter = null;
  currentColorFilter = null;
  currentMaterialFilter = 'all';
  currentSort = 'featured';
  searchQuery = '';
  currentPage = 1;

  const searchInput = document.getElementById('searchInput');
  if (searchInput) searchInput.value = '';
  document.getElementById('clearSearchBtn')?.classList.add('hidden');
  const allPrice = document.querySelector('input[name="priceRange"][value="all"]');
  if (allPrice) allPrice.checked = true;
  document.getElementById('materialFilter').value = 'all';
  document.getElementById('sortBy').value = 'featured';

  document.querySelectorAll('.cat-pill').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === 0);
  });
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  });

  renderColorFilters();
  applyFilters();
}

function applyFilters() {
  currentPriceFilter = document.querySelector('input[name="priceRange"]:checked')?.value || 'all';
  currentMaterialFilter = document.getElementById('materialFilter')?.value || 'all';
  currentSort = document.getElementById('sortBy')?.value || 'featured';

  filteredProducts = allProducts.filter(p => {
    if (currentCategory !== 'all' && p.category !== currentCategory) return false;

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      const match = p.name.toLowerCase().includes(q) ||
                    p.sku.toLowerCase().includes(q) ||
                    p.category.toLowerCase().includes(q) ||
                    p.material.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (currentPriceFilter === 'under300' && p.price >= 300000) return false;
    if (currentPriceFilter === '300to500' && (p.price < 300000 || p.price > 500000)) return false;
    if (currentPriceFilter === 'above500' && p.price <= 500000) return false;

    if (currentSizeFilter && (!p.sizes || !p.sizes.includes(currentSizeFilter))) return false;
    if (currentColorFilter && p.color !== currentColorFilter) return false;

    if (currentMaterialFilter !== 'all') {
      if (!p.material.toLowerCase().includes(currentMaterialFilter.toLowerCase())) return false;
    }

    return true;
  });

  sortProducts();

  document.getElementById('displayedCount').innerText = filteredProducts.length;
  document.getElementById('totalAvailableCount').innerText = allProducts.length;

  const isFiltered = currentCategory !== 'all' || currentPriceFilter !== 'all' || currentSizeFilter !== null || currentColorFilter !== null || currentMaterialFilter !== 'all' || searchQuery !== '';
  const filterBadge = document.getElementById('activeFilterBadge');
  if (filterBadge) filterBadge.classList.toggle('hidden', !isFiltered);

  renderProductGrid();
}

function sortProducts() {
  if (currentSort === 'sold') filteredProducts.sort((a, b) => b.sold - a.sold);
  else if (currentSort === 'priceAsc') filteredProducts.sort((a, b) => a.price - b.price);
  else if (currentSort === 'priceDesc') filteredProducts.sort((a, b) => b.price - a.price);
  else if (currentSort === 'discount') filteredProducts.sort((a, b) => b.discount - a.discount);
  else if (currentSort === 'rating') filteredProducts.sort((a, b) => b.rating - a.rating);
  else filteredProducts.sort((a, b) => a.id - b.id);
}

// --------------------------------------------------------------------------
// Live Search
// --------------------------------------------------------------------------
function handleSearch(val) {
  searchQuery = val;
  const clearBtn = document.getElementById('clearSearchBtn');
  const dropdown = document.getElementById('searchDropdown');

  if (val.trim() !== '') {
    clearBtn.classList.remove('hidden');
  } else {
    clearBtn.classList.add('hidden');
    dropdown.classList.add('hidden');
    currentPage = 1;
    applyFilters();
    return;
  }

  const matches = allProducts.filter(p =>
    p.name.toLowerCase().includes(val.toLowerCase()) ||
    p.sku.toLowerCase().includes(val.toLowerCase())
  ).slice(0, 5);

  if (matches.length > 0) {
    let dropHtml = '<div class="text-[11px] font-bold text-slate-500 uppercase tracking-wider px-2.5 py-1.5">Gợi ý nhanh</div>';
    matches.forEach(p => {
      dropHtml += `
        <button type="button" onclick="openProductModal(${p.id}); document.getElementById('searchDropdown').classList.add('hidden');" class="w-full text-left flex items-center gap-3 p-2 hover:bg-slate-50 rounded-xl transition">
          <img src="${p.imgUrl}" alt="" class="w-10 h-12 object-cover rounded-lg border border-slate-200 flex-shrink-0">
          <div class="flex-1 min-w-0">
            <div class="text-xs font-bold text-slate-900 truncate">${p.name}</div>
            <div class="text-xs text-red-600 font-extrabold tabular-nums">${formatVND(p.price)}</div>
          </div>
          <span class="text-[11px] text-slate-500 font-mono">${p.sku}</span>
        </button>
      `;
    });
    dropdown.innerHTML = dropHtml;
    dropdown.classList.remove('hidden');
  } else {
    dropdown.classList.add('hidden');
  }

  currentPage = 1;
  applyFilters();
}

function clearSearch() {
  document.getElementById('searchInput').value = '';
  document.getElementById('clearSearchBtn').classList.add('hidden');
  document.getElementById('searchDropdown').classList.add('hidden');
  searchQuery = '';
  currentPage = 1;
  applyFilters();
}

// --------------------------------------------------------------------------
// Product Grid & Pagination
// --------------------------------------------------------------------------
function renderProductGrid() {
  const grid = document.getElementById('productGrid');
  const emptyState = document.getElementById('emptyState');
  const pagination = document.getElementById('paginationContainer');

  if (filteredProducts.length === 0) {
    grid.innerHTML = '';
    emptyState.classList.remove('hidden');
    pagination.innerHTML = '';
    return;
  }

  emptyState.classList.add('hidden');

  const totalPages = Math.ceil(filteredProducts.length / PAGE_SIZE);
  if (currentPage > totalPages) currentPage = totalPages;

  const startIdx = (currentPage - 1) * PAGE_SIZE;
  const currentBatch = filteredProducts.slice(startIdx, startIdx + PAGE_SIZE);

  let html = '';
  currentBatch.forEach(p => {
    const isDiscount = p.originalPrice > p.price;
    const isOutOfStock = p.stock <= 0;
    const discountPercent = p.discount || Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    const matLabel = p.material.includes('Cafe') ? 'Vải Cafe' : p.material.includes('Coolmax') ? 'Coolmax' : p.material.includes('Airycool') ? 'Airycool' : 'Cotton';

    html += `
      <article class="product-card group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between ${isOutOfStock ? 'opacity-75' : ''}">
        <div class="relative overflow-hidden aspect-[3/4] bg-slate-100 cursor-pointer" onclick="openProductModal(${p.id})">
          <img
            src="${p.imgUrl}"
            alt="${p.name}"
            loading="lazy"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${isOutOfStock ? 'grayscale' : ''}"
            onerror="this.src='https://buggy.yodycdn.com/images/home-banner-dt/8faf1cd02a5cc7ed14bfe979bc19c3b0a737486cbba4d6a8112e908495dc40c8.webp'"
          >
          ${isOutOfStock ? `
            <span class="absolute top-2.5 left-2.5 bg-slate-900 text-white font-black text-[11px] px-2.5 py-1 rounded-full shadow-sm">
              Hết hàng
            </span>
          ` : ''}
          ${isDiscount && !isOutOfStock ? `
            <span class="absolute top-2.5 right-2.5 bg-red-600 text-white font-black text-[11px] px-2 py-0.5 rounded-full shadow-sm tabular-nums">
              -${discountPercent}%
            </span>
          ` : ''}
          <span class="absolute bottom-2.5 left-2.5 bg-yody-navy/85 text-white backdrop-blur-sm text-[11px] font-bold px-2.5 py-0.5 rounded-md">
            ${matLabel}
          </span>
        </div>

        <div class="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
          <div class="space-y-1">
            <div class="flex items-center justify-between text-[11px] text-slate-500">
              <span>${p.category}</span>
              <span class="font-mono">${p.sku}</span>
            </div>
            <h3 class="text-xs font-bold text-slate-900 line-clamp-2 hover:text-yody-navy cursor-pointer leading-snug" onclick="openProductModal(${p.id})">
              ${p.name}
            </h3>
          </div>

          <div class="space-y-2.5 pt-1.5 border-t border-slate-100">
            <div class="flex items-baseline gap-2 tabular-nums">
              <span class="text-sm font-black text-red-600">${formatVND(p.price)}</span>
              ${isDiscount ? `<span class="text-xs text-slate-400 line-through">${formatVND(p.originalPrice)}</span>` : ''}
            </div>

            <div class="flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
              <span class="inline-flex items-center gap-1 font-bold text-slate-800">${SVG_ICONS.star} ${p.rating}</span>
              <span>${isOutOfStock ? '<strong class="text-red-600">Tạm hết</strong>' : `Còn ${p.stock} • Đã bán ${p.sold}`}</span>
            </div>

            <div class="grid grid-cols-2 gap-1.5 pt-0.5">
              <button onclick="quickAddToCart(${p.id})" ${isOutOfStock ? 'disabled' : ''} aria-label="Thêm ${p.name} vào giỏ hàng" class="w-full min-h-[38px] bg-slate-100 hover:bg-yody-navy hover:text-white disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 font-bold text-xs rounded-xl transition inline-flex items-center justify-center gap-1.5">
                ${SVG_ICONS.cartPlus}
                <span>${isOutOfStock ? 'Hết hàng' : 'Thêm'}</span>
              </button>
              <button onclick="openProductModal(${p.id})" class="w-full min-h-[38px] bg-amber-50 hover:bg-yody-yellow text-amber-950 font-bold text-xs rounded-xl transition">
                Chi tiết
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  });
  grid.innerHTML = html;
  renderPagination(totalPages);
}

function renderPagination(totalPages) {
  const container = document.getElementById('paginationContainer');
  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = `
    <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''} aria-label="Trang trước" class="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition">
      ${SVG_ICONS.chevLeft}
    </button>
  `;

  const startP = Math.max(1, currentPage - 2);
  const endP = Math.min(totalPages, currentPage + 2);

  if (startP > 1) {
    html += `<button onclick="changePage(1)" class="w-10 h-10 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 tabular-nums transition">1</button>`;
    if (startP > 2) html += `<span class="px-1 text-slate-400">…</span>`;
  }

  for (let i = startP; i <= endP; i++) {
    html += `
      <button onclick="changePage(${i})" aria-current="${i === currentPage ? 'page' : 'false'}" class="w-10 h-10 rounded-xl text-xs font-bold tabular-nums transition ${i === currentPage ? 'bg-yody-navy text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}">
        ${i}
      </button>
    `;
  }

  if (endP < totalPages) {
    if (endP < totalPages - 1) html += `<span class="px-1 text-slate-400">…</span>`;
    html += `<button onclick="changePage(${totalPages})" class="w-10 h-10 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 tabular-nums transition">${totalPages}</button>`;
  }

  html += `
    <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''} aria-label="Trang sau" class="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition">
      ${SVG_ICONS.chevRight}
    </button>
  `;

  container.innerHTML = html;
}

function changePage(page) {
  currentPage = page;
  renderProductGrid();
  document.getElementById('productSection').scrollIntoView({ behavior: 'smooth' });
}

// --------------------------------------------------------------------------
// Product Detail Modal
// --------------------------------------------------------------------------
function openProductModal(productId) {
  const p = allProducts.find(item => item.id === productId);
  if (!p) return;

  activeModalProduct = p;
  modalSelectedColor = p.color || 'Đen';
  modalSelectedSize = 'L';
  modalQty = 1;

  document.getElementById('modalProductSku').innerText = p.sku;
  document.getElementById('modalProductCategory').innerText = `${p.group} / ${p.category}`;
  document.getElementById('modalProductName').innerText = p.name;
  const modalImg = document.getElementById('modalProductImg');
  modalImg.src = p.imgUrl;
  modalImg.alt = p.name;
  document.getElementById('modalProductPrice').innerText = formatVND(p.price);
  document.getElementById('modalProductOrigPrice').innerText = formatVND(p.originalPrice);
  const saveEl = document.getElementById('modalSaveAmount');
  if (saveEl) {
    const saved = Math.max(0, p.originalPrice - p.price);
    saveEl.innerText = saved > 0 ? `Tiết kiệm ${formatVND(saved)}` : 'Giá niêm yết';
  }
  document.getElementById('modalProductMaterial').innerText = p.material;
  document.getElementById('modalProductStock').innerText = `Còn ${p.stock} sản phẩm trong kho`;
  document.getElementById('modalQtyInput').value = 1;

  const discountPercent = p.discount || Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
  const badge = document.getElementById('modalDiscountBadge');
  if (p.originalPrice > p.price) {
    badge.innerText = `-${discountPercent}%`;
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }

  renderModalColors(p);
  renderModalSizes(p);
  document.getElementById('productDetailModal').classList.remove('hidden');
}

function closeProductModal() {
  document.getElementById('productDetailModal')?.classList.add('hidden');
}

function renderModalColors(product) {
  const container = document.getElementById('modalColorOptions');
  const availableColors = [product.color, 'Đen', 'Trắng', 'Xanh Navy'].filter((v, i, a) => a.indexOf(v) === i);

  let html = '';
  availableColors.forEach(col => {
    const isSelected = col === modalSelectedColor;
    html += `
      <button
        onclick="selectModalColor('${col}')"
        class="px-3 min-h-[38px] rounded-xl border text-xs font-semibold inline-flex items-center gap-2 transition ${isSelected ? 'border-yody-navy bg-amber-50 text-yody-navy font-bold ring-2 ring-yody-yellow/40' : 'border-slate-200 hover:border-slate-300 text-slate-700'}"
      >
        <span class="w-3.5 h-3.5 rounded-full border border-slate-300" style="background-color: ${COLOR_HEX_MAP[col] || '#999'}"></span>
        <span>${col}</span>
      </button>
    `;
  });
  container.innerHTML = html;
  document.getElementById('modalSelectedColor').innerText = modalSelectedColor;
}

function selectModalColor(col) {
  modalSelectedColor = col;
  renderModalColors(activeModalProduct);
}

function renderModalSizes(product) {
  const container = document.getElementById('modalSizeOptions');
  const sizes = product.sizes || ['S', 'M', 'L', 'XL', '2XL'];

  let html = '';
  sizes.forEach(sz => {
    const isSelected = sz === modalSelectedSize;
    html += `
      <button
        onclick="selectModalSize('${sz}')"
        class="min-h-[42px] rounded-xl border text-xs font-bold transition ${isSelected ? 'bg-yody-navy text-white border-yody-navy shadow-sm' : 'border-slate-200 hover:border-yody-navy text-slate-700'}"
      >
        ${sz}
      </button>
    `;
  });
  container.innerHTML = html;
  document.getElementById('modalSelectedSize').innerText = modalSelectedSize;
}

function selectModalSize(sz) {
  modalSelectedSize = sz;
  renderModalSizes(activeModalProduct);
}

function changeModalQty(delta) {
  let val = parseInt(document.getElementById('modalQtyInput').value, 10) || 1;
  val += delta;
  if (val < 1) val = 1;
  if (val > (activeModalProduct?.stock || 99)) val = activeModalProduct.stock;
  document.getElementById('modalQtyInput').value = val;
  modalQty = val;
}

function addModalToCart() {
  if (!activeModalProduct) return;
  if (activeModalProduct.stock <= 0) {
    showToast(`Sản phẩm ${activeModalProduct.sku} đã hết hàng!`, 'error');
    return;
  }
  modalQty = Math.min(parseInt(document.getElementById('modalQtyInput').value, 10) || 1, activeModalProduct.stock);

  addToCartItem({
    id: activeModalProduct.id,
    sku: activeModalProduct.sku,
    name: activeModalProduct.name,
    price: activeModalProduct.price,
    originalPrice: activeModalProduct.originalPrice,
    color: modalSelectedColor,
    size: modalSelectedSize,
    imgUrl: activeModalProduct.imgUrl,
    quantity: modalQty
  });

  showToast(`Đã thêm "${activeModalProduct.name}" (${modalSelectedSize}) vào giỏ hàng.`, 'success');
  closeProductModal();
  toggleCartDrawer(true);
}

function buyNowModal() {
  addModalToCart();
  openCheckoutModal();
}

function quickAddToCart(productId) {
  const p = allProducts.find(item => item.id === productId);
  if (!p) return;
  if (p.stock <= 0) {
    showToast(`Sản phẩm ${p.sku} hiện đã hết hàng!`, 'error');
    return;
  }

  addToCartItem({
    id: p.id,
    sku: p.sku,
    name: p.name,
    price: p.price,
    originalPrice: p.originalPrice,
    color: p.color || 'Đen',
    size: 'L',
    imgUrl: p.imgUrl,
    quantity: 1
  });

  showToast(`Đã thêm "${p.name}" vào giỏ hàng.`, 'success');
  toggleCartDrawer(true);
}

// --------------------------------------------------------------------------
// Shopping Cart Operations
// --------------------------------------------------------------------------
function addToCartItem(newItem) {
  const existing = cart.find(item => item.id === newItem.id && item.color === newItem.color && item.size === newItem.size);
  if (existing) existing.quantity += newItem.quantity;
  else cart.push(newItem);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function saveCart() {
  localStorage.setItem('yody_cart', JSON.stringify(cart));
}

function updateCartBadge() {
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCountBadge').innerText = totalQty;
  document.getElementById('cartDrawerCount').innerText = totalQty;
}

function toggleCartDrawer(isOpen) {
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('cartDrawerBackdrop');
  if (!drawer || !backdrop) return;

  if (isOpen) {
    renderCartDrawer();
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
  } else {
    drawer.classList.add('translate-x-full');
    backdrop.classList.add('hidden');
  }
}

function renderCartDrawer() {
  const container = document.getElementById('cartItemsContainer');
  const checkoutBtn = document.getElementById('cartCheckoutBtn');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12 space-y-3">
        <div class="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-700">
          ${SVG_ICONS.cartPlus}
        </div>
        <h3 class="font-bold text-slate-900 text-sm">Giỏ hàng của bạn đang trống</h3>
        <p class="text-xs text-slate-600">Khám phá 500 sản phẩm thời trang YODY ngay!</p>
        <button onclick="toggleCartDrawer(false)" class="px-5 min-h-[42px] bg-yody-yellow hover:bg-yody-yellowHover text-yody-navy font-bold text-xs rounded-xl shadow-sm transition">
          Tiếp tục mua sắm
        </button>
      </div>
    `;
    checkoutBtn.disabled = true;
    checkoutBtn.classList.add('opacity-50', 'cursor-not-allowed');
    updateCartTotals(0);
    return;
  }

  checkoutBtn.disabled = false;
  checkoutBtn.classList.remove('opacity-50', 'cursor-not-allowed');

  let html = '';
  let subtotal = 0;

  cart.forEach((item, idx) => {
    subtotal += item.price * item.quantity;

    html += `
      <div class="flex gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
        <img src="${item.imgUrl}" alt="${item.name}" class="w-16 h-20 object-cover rounded-lg border border-slate-200 flex-shrink-0">
        <div class="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div class="flex items-start justify-between gap-2">
              <h4 class="text-xs font-bold text-slate-900 line-clamp-1">${item.name}</h4>
              <button onclick="removeCartItem(${idx})" aria-label="Xóa ${item.name} khỏi giỏ" class="text-slate-500 hover:text-red-600 p-1 rounded transition">
                ${SVG_ICONS.trash}
              </button>
            </div>
            <div class="text-[11px] text-slate-600 mt-0.5">
              Phân loại: <strong class="text-slate-800">${item.color} / ${item.size}</strong>
            </div>
          </div>
          <div class="flex items-center justify-between pt-1">
            <span class="text-xs font-black text-red-600 tabular-nums">${formatVND(item.price)}</span>
            <div class="flex items-center border border-slate-300 rounded-lg bg-white">
              <button onclick="updateCartItemQty(${idx}, -1)" aria-label="Giảm số lượng" class="w-7 h-7 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-l">-</button>
              <span class="w-8 text-center text-xs font-bold tabular-nums">${item.quantity}</span>
              <button onclick="updateCartItemQty(${idx}, 1)" aria-label="Tăng số lượng" class="w-7 h-7 flex items-center justify-center font-bold text-slate-700 hover:bg-slate-100 rounded-r">+</button>
            </div>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
  updateCartTotals(subtotal);
}

function updateCartItemQty(idx, delta) {
  if (cart[idx]) {
    cart[idx].quantity += delta;
    if (cart[idx].quantity <= 0) cart.splice(idx, 1);
    saveCart();
    updateCartBadge();
    renderCartDrawer();
  }
}

function removeCartItem(idx) {
  cart.splice(idx, 1);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  showToast('Đã xóa sản phẩm khỏi giỏ hàng.', 'info');
}

function updateCartTotals(subtotal) {
  const target = 200000;
  const percent = Math.min(100, Math.round((subtotal / target) * 100));
  const bar = document.getElementById('freeShipBar');
  const txt = document.getElementById('freeShipText');
  const pctTxt = document.getElementById('freeShipPercent');

  if (bar) bar.style.width = `${percent}%`;
  if (pctTxt) pctTxt.innerText = `${percent}%`;

  if (subtotal >= target) {
    if (txt) txt.innerHTML = '<span class="text-emerald-800 font-bold">Bạn đã đủ điều kiện Miễn phí vận chuyển!</span>';
  } else {
    const diff = target - subtotal;
    if (txt) txt.innerText = `Mua thêm ${formatVND(diff)} để được Freeship`;
  }

  let discountVal = 0;
  if (appliedVoucher) {
    if (appliedVoucher.type === 'fixed') discountVal = appliedVoucher.discount;
    else if (appliedVoucher.type === 'percent') discountVal = Math.round(subtotal * (appliedVoucher.discount / 100));
  }

  const shippingFee = (subtotal >= target || appliedVoucher?.type === 'freeship' || subtotal === 0) ? 0 : 25000;
  const grandTotal = Math.max(0, subtotal - discountVal + shippingFee);

  document.getElementById('cartSubtotal').innerText = formatVND(subtotal);
  document.getElementById('cartDiscountVal').innerText = `-${formatVND(discountVal)}`;
  document.getElementById('cartShippingFee').innerText = shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee);
  document.getElementById('cartGrandTotal').innerText = formatVND(grandTotal);
  document.getElementById('checkoutTotalAmount').innerText = formatVND(grandTotal);
}

// --------------------------------------------------------------------------
// Voucher Engine (Inline feedback near field)
// --------------------------------------------------------------------------
function applyVoucher() {
  const code = document.getElementById('voucherInput').value.trim().toUpperCase();
  validateAndApplyVoucherCode(code);
}

function useQuickVoucher(code) {
  document.getElementById('voucherInput').value = code;
  validateAndApplyVoucherCode(code);
}

function validateAndApplyVoucherCode(code) {
  const msgEl = document.getElementById('voucherMessage');
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const showMsg = (text, ok) => {
    if (!msgEl) return;
    msgEl.innerText = text;
    msgEl.className = `text-xs font-semibold mt-1.5 ${ok ? 'text-emerald-700' : 'text-red-600'}`;
    msgEl.classList.remove('hidden');
  };

  if (code === 'YODY50K') {
    if (subtotal < 300000) {
      showMsg('Voucher YODY50K áp dụng cho đơn từ 300.000đ trở lên.', false);
      return;
    }
    appliedVoucher = { code: 'YODY50K', discount: 50000, type: 'fixed' };
    showMsg('Đã áp dụng YODY50K: Giảm 50.000đ.', true);
    showToast('Áp dụng thành công mã YODY50K!', 'success');
  } else if (code === 'FREESHIP') {
    appliedVoucher = { code: 'FREESHIP', discount: 0, type: 'freeship' };
    showMsg('Đã áp dụng FREESHIP: Miễn phí vận chuyển.', true);
    showToast('Áp dụng thành công mã FREESHIP!', 'success');
  } else if (code === 'UITEC312') {
    appliedVoucher = { code: 'UITEC312', discount: 15, type: 'percent' };
    showMsg('Đã áp dụng UITEC312: Giảm 15% tổng đơn hàng.', true);
    showToast('Áp dụng thành công mã UITEC312!', 'success');
  } else {
    showMsg('Mã giảm giá không hợp lệ hoặc đã hết hạn.', false);
    return;
  }

  renderCartDrawer();
}

// --------------------------------------------------------------------------
// Checkout & Order Placement (Inline Field Validation)
// --------------------------------------------------------------------------
function openCheckoutModal() {
  if (cart.length === 0) {
    showToast('Giỏ hàng trống! Vui lòng chọn sản phẩm trước khi thanh toán.', 'warning');
    return;
  }
  toggleCartDrawer(false);
  document.getElementById('checkoutModal').classList.remove('hidden');
}

function closeCheckoutModal() {
  document.getElementById('checkoutModal')?.classList.add('hidden');
}

function togglePaymentPreview(method) {
  const qrBox = document.getElementById('vnpayQrBox');
  if (method === 'VNPAY') {
    qrBox.classList.remove('hidden');
    const total = document.getElementById('checkoutTotalAmount').innerText.replace(/[^0-9]/g, '');
    document.getElementById('vnpayQrImg').src = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=2|99|0987654321|YODY_VNPAY|${total}|0|0`;
  } else {
    qrBox.classList.add('hidden');
  }
}

function submitOrder() {
  const nameInput = document.getElementById('orderCustomerName');
  const phoneInput = document.getElementById('orderCustomerPhone');
  const addrInput = document.getElementById('orderCustomerAddress');

  const errName = document.getElementById('errOrderName');
  const errPhone = document.getElementById('errOrderPhone');
  const errAddr = document.getElementById('errOrderAddress');

  [nameInput, phoneInput, addrInput].forEach(el => el.classList.remove('input-error'));
  [errName, errPhone, errAddr].forEach(el => { el.classList.add('hidden'); el.innerText = ''; });

  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();
  const address = addrInput.value.trim();

  let hasError = false;
  if (!name) {
    nameInput.classList.add('input-error');
    errName.innerText = 'Vui lòng nhập họ và tên người nhận.';
    errName.classList.remove('hidden');
    hasError = true;
  }
  if (!/^[0-9]{9,11}$/.test(phone)) {
    phoneInput.classList.add('input-error');
    errPhone.innerText = 'Số điện thoại phải gồm 9–11 chữ số.';
    errPhone.classList.remove('hidden');
    hasError = true;
  }
  if (address.length < 8) {
    addrInput.classList.add('input-error');
    errAddr.innerText = 'Vui lòng nhập địa chỉ giao hàng chi tiết.';
    errAddr.classList.remove('hidden');
    hasError = true;
  }
  if (hasError) {
    showToast('Vui lòng kiểm tra lại thông tin nhận hàng.', 'error');
    return;
  }

  const carrier = document.querySelector('input[name="shippingCarrier"]:checked')?.value || 'GHN';
  const payment = document.querySelector('input[name="paymentMethod"]:checked')?.value || 'COD';

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  let discountVal = 0;
  if (appliedVoucher) {
    if (appliedVoucher.type === 'fixed') discountVal = appliedVoucher.discount;
    else if (appliedVoucher.type === 'percent') discountVal = Math.round(subtotal * (appliedVoucher.discount / 100));
  }
  const shippingFee = (subtotal >= 200000 || appliedVoucher?.type === 'freeship') ? 0 : 25000;
  const total = Math.max(0, subtotal - discountVal + shippingFee);

  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  const orderId = `YD-${dateStr}-${randomNum}`;

  const newOrder = {
    id: orderId,
    customer: name,
    phone: phone,
    address: address,
    items: [...cart],
    subtotal,
    discount: discountVal,
    shippingFee,
    total,
    payment,
    status: payment === 'VNPAY' ? 'PAID' : 'PENDING_CONFIRMATION',
    carrier: carrier === 'GHN' ? 'Giao Hàng Nhanh (GHN)' : carrier === 'ViettelPost' ? 'Viettel Post' : 'Hỏa tốc 2H',
    createdAt: new Date().toLocaleString('vi-VN')
  };

  cart.forEach(cartItem => {
    const prod = allProducts.find(p => p.id === cartItem.id);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - cartItem.quantity);
      prod.sold += cartItem.quantity;
    }
  });

  orders.unshift(newOrder);
  saveOrders();

  cart = [];
  appliedVoucher = null;
  saveCart();
  updateCartBadge();

  closeCheckoutModal();
  showOrderSuccess(newOrder);
  showToast(`Đặt hàng thành công mã ${orderId}!`, 'success');

  updateAdminKPIs();
  renderAdminProducts();
  renderAdminOrders();
}

function saveOrders() {
  localStorage.setItem('yody_orders', JSON.stringify(orders));
}

function showOrderSuccess(order) {
  document.getElementById('successOrderId').innerText = order.id;
  document.getElementById('successCustomer').innerText = `${order.customer} (${order.phone})`;
  document.getElementById('successAmount').innerText = formatVND(order.total);
  document.getElementById('successPayment').innerText = order.payment;
  document.getElementById('successStatus').innerText = order.status === 'PAID' ? 'Đã thanh toán (VNPAY)' : 'Chờ xác nhận (COD)';
  document.getElementById('orderSuccessModal').classList.remove('hidden');
}

function closeSuccessAndTrack() {
  const orderId = document.getElementById('successOrderId').innerText;
  document.getElementById('orderSuccessModal').classList.add('hidden');
  switchView('tracking');
  document.getElementById('trackInput').value = orderId;
  lookupOrder();
}

function printOrderInvoice() {
  window.print();
}

// --------------------------------------------------------------------------
// Order Tracking
// --------------------------------------------------------------------------
function lookupOrder() {
  const input = document.getElementById('trackInput');
  const errEl = document.getElementById('trackError');
  const resultBox = document.getElementById('trackingResult');
  const query = input.value.trim().toLowerCase();

  input.classList.remove('input-error');
  errEl.classList.add('hidden');

  if (!query) {
    input.classList.add('input-error');
    errEl.innerText = 'Vui lòng nhập mã đơn hàng hoặc số điện thoại.';
    errEl.classList.remove('hidden');
    return;
  }

  const found = orders.find(o => o.id.toLowerCase() === query || o.phone.includes(query));

  if (!found) {
    resultBox.innerHTML = `
      <div class="text-center py-6 text-slate-600 space-y-2">
        <h3 class="font-bold text-slate-900 text-sm">Không tìm thấy đơn hàng</h3>
        <p class="text-xs">Kiểm tra lại mã đơn (VD: YD-20261125-8492) hoặc số điện thoại đặt hàng.</p>
      </div>
    `;
    resultBox.classList.remove('hidden');
    return;
  }

  const steps = [
    { title: 'Đặt hàng thành công', date: found.createdAt, done: true },
    { title: 'Xác nhận đơn hàng', date: 'Xử lý tự động OMS', done: true },
    { title: 'Đóng gói tại kho YODY', date: 'Kho Trung tâm YODY', done: ['PACKED', 'SHIPPING', 'DELIVERED', 'PAID'].includes(found.status) },
    { title: 'Bàn giao vận chuyển', date: found.carrier, done: ['SHIPPING', 'DELIVERED'].includes(found.status) },
    { title: 'Giao hàng thành công', date: 'Dự kiến 1–2 ngày', done: found.status === 'DELIVERED' }
  ];

  let timelineHtml = '<div class="space-y-4">';
  steps.forEach((st, idx) => {
    timelineHtml += `
      <div class="flex items-start gap-4">
        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${st.done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}">
          ${st.done ? SVG_ICONS.check : idx + 1}
        </div>
        <div>
          <h4 class="text-xs font-bold ${st.done ? 'text-slate-900' : 'text-slate-500'}">${st.title}</h4>
          <span class="text-[11px] text-slate-500">${st.date}</span>
        </div>
      </div>
    `;
  });
  timelineHtml += '</div>';

  resultBox.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <span class="text-[11px] font-bold text-amber-800 uppercase">Mã đơn hàng</span>
          <h2 class="text-lg font-black font-mono text-yody-navy">${found.id}</h2>
        </div>
        <span class="px-3 py-1 bg-amber-100 text-amber-950 font-extrabold text-xs rounded-full">
          ${found.status === 'PAID' ? 'ĐÃ THANH TOÁN (VNPAY)' : found.status === 'SHIPPING' ? 'ĐANG GIAO HÀNG' : found.status === 'DELIVERED' ? 'GIAO THÀNH CÔNG' : 'CHỜ XÁC NHẬN'}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
          <div class="text-slate-500">Người nhận:</div>
          <div class="font-bold text-slate-900">${found.customer} — ${found.phone}</div>
          <div class="text-slate-600 mt-1">${found.address}</div>
        </div>
        <div>
          <div class="text-slate-500">Đơn vị vận chuyển:</div>
          <div class="font-bold text-slate-900">${found.carrier}</div>
          <div class="text-slate-500 mt-2">Tổng thanh toán:</div>
          <div class="text-base font-black text-red-600 tabular-nums">${formatVND(found.total)}</div>
        </div>
      </div>

      <div>
        <h3 class="font-bold text-xs text-slate-800 uppercase tracking-wider mb-3">Lộ trình vận chuyển</h3>
        ${timelineHtml}
      </div>
    </div>
  `;
  resultBox.classList.remove('hidden');
}

// --------------------------------------------------------------------------
// AI Smart Size Consultant
// --------------------------------------------------------------------------
function openSizeGuideModal() {
  document.getElementById('sizeGuideModal').classList.remove('hidden');
}

function closeSizeGuideModal() {
  document.getElementById('sizeGuideModal')?.classList.add('hidden');
}

function calculateAiSize() {
  const h = parseFloat(document.getElementById('aiHeightInput').value) || 172;
  const w = parseFloat(document.getElementById('aiWeightInput').value) || 67;
  const bodyType = document.getElementById('aiBodyType').value;

  const bmi = w / ((h / 100) * (h / 100));
  const ease = bodyType === 'slim' ? -0.75 : bodyType === 'stout' ? 1.0 : 0.0;
  const eAdj = bmi + ease;

  let recommended = 'L';
  let reason = '';

  if (eAdj < 18.5) {
    recommended = h > 180 ? 'M' : 'S';
    reason = `Chỉ số BMI ${bmi.toFixed(1)} (Hiệu chỉnh ${eAdj.toFixed(1)}). Size ${recommended} giữ phom gọn gàng và chuẩn chiều dài áo.`;
  } else if (eAdj < 22.5) {
    recommended = h > 176 ? 'L' : 'M';
    reason = `Chỉ số BMI ${bmi.toFixed(1)} (Hiệu chỉnh ${eAdj.toFixed(1)}). Size ${recommended} mang lại phom Regular Fit cân đối nhất.`;
  } else if (eAdj < 25.5) {
    recommended = 'L';
    reason = `Chỉ số BMI ${bmi.toFixed(1)} (Hiệu chỉnh ${eAdj.toFixed(1)}). Size L tạo độ thoải mái vùng ngực và vai.`;
  } else if (eAdj < 28.5) {
    recommended = 'XL';
    reason = `Chỉ số BMI ${bmi.toFixed(1)} (Hiệu chỉnh ${eAdj.toFixed(1)}). Size XL giúp áo suông tự nhiên, không ôm sát vòng eo.`;
  } else {
    recommended = '2XL';
    reason = `Chỉ số BMI ${bmi.toFixed(1)} (Hiệu chỉnh ${eAdj.toFixed(1)}). Size 2XL tối ưu sự thoải mái với chất liệu co giãn.`;
  }

  document.getElementById('aiRecommendedSize').innerText = recommended;
  document.getElementById('aiRecommendationReason').innerText = reason;
  showToast(`Đề xuất kích cỡ phù hợp: Size ${recommended}`, 'success');
}

function applyAiSizeToModal() {
  const sz = document.getElementById('aiRecommendedSize').innerText;
  modalSelectedSize = sz;
  if (activeModalProduct) renderModalSizes(activeModalProduct);
  closeSizeGuideModal();
  showToast(`Đã áp dụng Size ${sz} cho sản phẩm.`, 'info');
}

// --------------------------------------------------------------------------
// Admin Dashboard
// --------------------------------------------------------------------------
function switchAdminTab(tab) {
  const prodTab = document.getElementById('adminProductTab');
  const orderTab = document.getElementById('adminOrderTab');
  const prodBtn = document.getElementById('adminTabProdBtn');
  const orderBtn = document.getElementById('adminTabOrderBtn');

  if (tab === 'products') {
    prodTab.classList.remove('hidden');
    orderTab.classList.add('hidden');
    prodBtn.classList.add('active');
    prodBtn.setAttribute('aria-selected', 'true');
    orderBtn.classList.remove('active');
    orderBtn.setAttribute('aria-selected', 'false');
  } else {
    prodTab.classList.add('hidden');
    orderTab.classList.remove('hidden');
    orderBtn.classList.add('active');
    orderBtn.setAttribute('aria-selected', 'true');
    prodBtn.classList.remove('active');
    prodBtn.setAttribute('aria-selected', 'false');
    renderAdminOrders();
  }
}

function updateAdminKPIs() {
  document.getElementById('kpiTotalSku').innerText = allProducts.length;
  document.getElementById('kpiTotalOrders').innerText = orders.length;
  const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  document.getElementById('kpiTotalRevenue').innerText = formatVND(totalRev);
  const totalStock = allProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
  document.getElementById('kpiTotalStock').innerText = totalStock.toLocaleString('vi-VN');
}

function renderAdminProducts() {
  const tbody = document.getElementById('adminProductTableBody');
  if (!tbody) return;

  const search = document.getElementById('adminSearchProd')?.value.trim().toLowerCase() || '';
  const list = allProducts.filter(p => !search || p.name.toLowerCase().includes(search) || p.sku.toLowerCase().includes(search));
  document.getElementById('adminProdCount').innerText = list.length;

  let html = '';
  list.slice(0, 100).forEach((p, idx) => {
    html += `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3 text-slate-500 font-mono tabular-nums">${idx + 1}</td>
        <td class="p-3">
          <img src="${p.imgUrl}" alt="" class="w-8 h-10 object-cover rounded border border-slate-200">
        </td>
        <td class="p-3 font-mono font-bold text-yody-navy">${p.sku}</td>
        <td class="p-3 font-medium text-slate-900 max-w-xs truncate">${p.name}</td>
        <td class="p-3 text-slate-600">${p.category}</td>
        <td class="p-3 text-right font-extrabold text-red-600 tabular-nums">${formatVND(p.price)}</td>
        <td class="p-3 text-center">
          <input
            type="number"
            min="0"
            value="${p.stock}"
            aria-label="Tồn kho ${p.sku}"
            onchange="updateProductStockInline(${p.id}, this.value)"
            class="w-16 text-center py-1 rounded-lg border font-bold text-xs tabular-nums ${p.stock < 25 ? 'bg-red-50 border-red-300 text-red-700' : 'bg-emerald-50 border-emerald-200 text-emerald-800'}"
          >
        </td>
        <td class="p-3 text-center text-slate-700 font-semibold tabular-nums">${p.sold}</td>
        <td class="p-3 text-center">
          <button onclick="openProductModal(${p.id})" class="px-2.5 py-1.5 bg-slate-100 hover:bg-yody-navy hover:text-white text-slate-800 rounded-lg font-bold text-[11px] transition">
            Xem SP
          </button>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

function filterAdminProducts() {
  renderAdminProducts();
}

function updateProductStockInline(productId, rawVal) {
  const p = allProducts.find(item => item.id === productId);
  const val = parseInt(rawVal, 10);
  if (!p || isNaN(val) || val < 0) {
    renderAdminProducts();
    showToast('Số lượng tồn kho không hợp lệ.', 'error');
    return;
  }
  p.stock = val;
  updateAdminKPIs();
  renderAdminProducts();
  showToast(`Đã cập nhật tồn kho ${p.sku} thành ${val}.`, 'success');
}

function renderAdminOrders() {
  const tbody = document.getElementById('adminOrderTableBody');
  if (!tbody) return;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="p-6 text-center text-slate-500">Chưa có đơn hàng nào.</td></tr>';
    return;
  }

  let html = '';
  orders.forEach(o => {
    html += `
      <tr class="hover:bg-slate-50 transition">
        <td class="p-3 font-mono font-bold text-yody-navy">${o.id}</td>
        <td class="p-3 font-semibold text-slate-900">${o.customer}</td>
        <td class="p-3 text-slate-700 font-mono tabular-nums">${o.phone}</td>
        <td class="p-3 text-slate-700">${o.items.length} SP</td>
        <td class="p-3 text-right font-extrabold text-red-600 tabular-nums">${formatVND(o.total)}</td>
        <td class="p-3 font-bold text-xs">${o.payment}</td>
        <td class="p-3 text-center">
          <span class="px-2.5 py-1 rounded-full font-bold text-[11px] ${o.status === 'PAID' ? 'bg-blue-100 text-blue-900' : o.status === 'SHIPPING' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}">
            ${o.status}
          </span>
        </td>
        <td class="p-3 text-center">
          <select aria-label="Đổi trạng thái đơn ${o.id}" onchange="updateOrderStatus('${o.id}', this.value)" class="text-xs font-semibold bg-white border border-slate-200 rounded-lg px-2 py-1">
            <option value="PENDING_CONFIRMATION" ${o.status === 'PENDING_CONFIRMATION' ? 'selected' : ''}>Chờ duyệt</option>
            <option value="PACKED" ${o.status === 'PACKED' ? 'selected' : ''}>Đã đóng gói</option>
            <option value="SHIPPING" ${o.status === 'SHIPPING' ? 'selected' : ''}>Đang giao</option>
            <option value="DELIVERED" ${o.status === 'DELIVERED' ? 'selected' : ''}>Đã nhận</option>
            <option value="PAID" ${o.status === 'PAID' ? 'selected' : ''}>Đã TT VNPAY</option>
          </select>
        </td>
      </tr>
    `;
  });
  tbody.innerHTML = html;
}

function updateOrderStatus(orderId, newStatus) {
  const o = orders.find(item => item.id === orderId);
  if (o) {
    o.status = newStatus;
    saveOrders();
    renderAdminOrders();
    showToast(`Đơn ${orderId} đã chuyển sang trạng thái ${newStatus}.`, 'success');
  }
}

function exportDataExcel() {
  window.location.href = 'YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx';
}

// --------------------------------------------------------------------------
// Utilities
// --------------------------------------------------------------------------
function formatVND(num) {
  if (typeof num !== 'number') num = parseInt(num, 10) || 0;
  return num.toLocaleString('vi-VN') + 'đ';
}
