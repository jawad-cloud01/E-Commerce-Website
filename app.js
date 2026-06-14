var API_URL = 'http://localhost:3000';

var allProducts = [];
var selectedCategory = 'all';
var selectedBrand    = 'all';
var selectedPrice    = 'all';
var selectedSort     = 'default';
var cart = [];  
 
 
// <-- =================== -->
// HELPER FUNCTION
// <-- =================== -->

function showToast(message, type) {
  var container = document.getElementById('toast-container');
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3500);
}
 
function formatPrice(amount) {
  return 'PKR ' + Number(amount).toLocaleString();
}
 
function getDiscountPercent(salePrice, originalPrice) {
  if (!originalPrice || originalPrice <= salePrice) return 0;
  return Math.round(((originalPrice - salePrice) / originalPrice) * 100);
}
 
 
// <-- ============================ -->
// LOADING / ERROR / EMPTY STATES
// <-- ============================ -->
 
function showLoadingState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="spinner"></div><p class="state-title">Loading products...</p></div>';
}
 
function showErrorState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="state-icon">⚠️</div><p class="state-title">Could not load products</p><p class="state-desc">Make sure JSON Server is running:<br><code>npx json-server --watch db.json</code></p><button class="btn btn-ghost" onclick="loadProducts()">Try Again</button></div>';
}
 
function showEmptyState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="state-icon">👟</div><p class="state-title">No products found</p><p class="state-desc">Try changing your filters.</p><button class="btn btn-ghost" onclick="resetFilters()">Clear Filters</button></div>';
}
 
 
// <-- ============================ -->
// PRODUCT CARD
// <-- ============================ -->
 
function buildProductCard(product) {

  var isOutOfStock = (product.stock === 0);

  var badgeHTML = '';
  if (isOutOfStock) {
    badgeHTML = '<span class="product-badge badge-out">Out of Stock</span>';
  } else {
    var discount = getDiscountPercent(product.price, product.originalPrice);
    if (discount > 0) {
      badgeHTML = '<span class="product-badge badge-sale">' + discount + '% OFF</span>';
    } else if (product.featured) {
      badgeHTML = '<span class="product-badge badge-new">Featured</span>';
    }
  }

  var buttonHTML = '';
  if (isOutOfStock) {
    buttonHTML = '<button class="btn btn-ghost btn-full btn-sm" disabled>Out of Stock</button>';
  } else {
    
    buttonHTML = '<button class="btn btn-primary btn-full btn-sm" onclick="addToCart(\'' + product.id + '\')">🛒 Add to Cart</button>';
  }
 
  // Price sectio
  var priceHTML = '<span class="product-price">' + formatPrice(product.price) + '</span>';
  if (product.originalPrice && product.originalPrice > product.price) {
    var discount = getDiscountPercent(product.price, product.originalPrice);
    priceHTML += '<span class="product-original-price">' + formatPrice(product.originalPrice) + '</span>';
    priceHTML += '<span class="product-discount">-' + discount + '%</span>';
  }
 
  var cardHTML = '<article class="product-card" role="listitem" data-id="' + product.id + '">';
  cardHTML += '<div class="product-img-wrap">';
  cardHTML += badgeHTML;
  cardHTML += '<img src="' + product.image + '" alt="' + product.name + '" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80\'" />';
  cardHTML += '</div>';
  cardHTML += '<div class="product-body">';
  cardHTML += '<span class="product-brand">' + product.brand + '</span>';
  cardHTML += '<h3 class="product-name">' + product.name + '</h3>';
  cardHTML += '<p class="product-desc">' + product.description + '</p>';
  cardHTML += '<div class="product-meta">';
  cardHTML += '<span class="product-tag">📦 Size ' + product.size + '</span>';
  cardHTML += '<span class="product-tag">🎨 ' + product.color + '</span>';
  if (product.stock > 0) {
    cardHTML += '<span class="product-tag" style="color:var(--green);">✓ ' + product.stock + ' in stock</span>';
  }
  cardHTML += '</div>';
  cardHTML += '<div class="product-pricing">' + priceHTML + '</div>';
  cardHTML += '</div>';
  cardHTML += '<div class="product-footer">' + buttonHTML + '</div>';
  cardHTML += '</article>';
 
  return cardHTML;
}
 
 
// <-- ============================ -->
// RENDER PRODUCTS
// <-- ============================ -->
 
function renderProducts(productsArray) {
  var grid = document.getElementById('products-grid');
  if (productsArray.length === 0) {
    showEmptyState();
    return;
  }
  var allCardsHTML = '';
  for (var i = 0; i < productsArray.length; i++) {
    allCardsHTML += buildProductCard(productsArray[i]);
  }
  grid.innerHTML = allCardsHTML;
}
 
 
// <-- ============================ -->
// FILTER & SORT 
// <-- ============================ -->
 
function applyFiltersAndRender() {
  var filtered = [];
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].status === 'active') {
      filtered.push(allProducts[i]);
    }
  }
 
  // Filter by category 
  if (selectedCategory !== 'all') {
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].category === selectedCategory) temp.push(filtered[i]);
    }
    filtered = temp;
  }
 
  // Filter by brand
  if (selectedBrand !== 'all') {
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].brand === selectedBrand) temp.push(filtered[i]);
    }
    filtered = temp;
  }
 
  // Filter by max price
  if (selectedPrice !== 'all') {
    var maxPrice = parseInt(selectedPrice);
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].price <= maxPrice) temp.push(filtered[i]);
    }
    filtered = temp;
  }
 
  // Sort the results
  if (selectedSort === 'price-low') {
    filtered.sort(function (a, b) { return a.price - b.price; });
  } else if (selectedSort === 'price-high') {
    filtered.sort(function (a, b) { return b.price - a.price; });
  } else if (selectedSort === 'name') {
    filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
 
  renderProducts(filtered);
}
 
function resetFilters() {
  selectedCategory = 'all';
  selectedBrand    = 'all';
  selectedPrice    = 'all';
  selectedSort     = 'default';
 
  var chips = document.querySelectorAll('.filter-chip');
  for (var i = 0; i < chips.length; i++) {
    chips[i].classList.remove('active');
    if (chips[i].dataset.value === 'all') chips[i].classList.add('active');
  }
  document.getElementById('filter-brand').value = 'all';
  document.getElementById('filter-price').value = 'all';
  document.getElementById('filter-sort').value  = 'default';
 
  applyFiltersAndRender();
}
 
 
// <-- ============================ -->
// FETCH PRODUCTS FROM JSON SERVER (GET)
// <-- ============================ -->
 
async function loadProducts() {
  showLoadingState();
  try {
    var response = await fetch(API_URL + '/products');
    if (!response.ok) throw new Error('Server returned status: ' + response.status);
 
    allProducts = await response.json();
 
    var heroCount = document.getElementById('hero-total-products');
    if (heroCount) heroCount.textContent = allProducts.length + '+';
 
    fillBrandFilter();
    applyFiltersAndRender();
 
  } catch (error) {
    showErrorState();
  }
}
 
 
// ============================================
// FILL BRAND FILTER DROPDOWN
// ============================================
 
function fillBrandFilter() {
  var brandSelect = document.getElementById('filter-brand');
  var previousBrand = brandSelect.value; 
 
  brandSelect.innerHTML = '<option value="all">All Brands</option>';

  var seenBrands = {};
  var uniqueBrands = [];
  for (var i = 0; i < allProducts.length; i++) {
    var brand = allProducts[i].brand;
    if (brand && !seenBrands[brand]) {
      seenBrands[brand] = true;
      uniqueBrands.push(brand);
    }
  }
  uniqueBrands.sort(); 

  for (var i = 0; i < uniqueBrands.length; i++) {
    var option = document.createElement('option');
    option.value = uniqueBrands[i];
    option.textContent = uniqueBrands[i];
    brandSelect.appendChild(option);
  }

  if (previousBrand && previousBrand !== 'all') {
    brandSelect.value = previousBrand;
    if (brandSelect.value !== previousBrand) {
      brandSelect.value = 'all';
      selectedBrand = 'all';
    }
  }
}
 
 
// ============================================
// SHOPPING CART — OPEN / CLOSE.
// ============================================
 
function openCart() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-overlay').classList.add('open'); // dark background
}

function closeCart() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
}

function goToCheckout() {
  closeCart();

  setTimeout(function () {
    document.getElementById('order-section').scrollIntoView({ behavior: 'smooth' });
  }, 250);
}
 
 
// ============================================
// ADD TO CART
// ============================================
 
function addToCart(productId) {
 
  var product = null;
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].id === productId) {
      product = allProducts[i];
      break;
    }
  }

  if (!product) return;

  var existingItem = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      existingItem = cart[i];
      break;
    }
  }
 
  if (existingItem) {
    if (existingItem.quantity >= product.stock) {
      showToast('Only ' + product.stock + ' in stock — max quantity reached!', 'error');
      return;
    }
    existingItem.quantity += 1;
    showToast(product.name + ' quantity updated!', 'success');
  } else {
    cart.push({
      id:       product.id,
      name:     product.name,
      price:    product.price,
      image:    product.image,
      stock:    product.stock,
      quantity: 1
    });
    showToast(product.name + ' added to cart!', 'success');
  }
  renderCart();
  updateCartBadge();
  updateCartSummaryInForm();
}
 
 
// ============================================
// REMOVE FROM CART.
// ============================================
 
function removeFromCart(productId) {
  var indexToRemove = -1;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      indexToRemove = i;
      break;
    }
  }
 
  if (indexToRemove !== -1) {
    var removedName = cart[indexToRemove].name;
    cart.splice(indexToRemove, 1);
    showToast(removedName + ' removed from cart.', 'info');
  }
  renderCart();
  updateCartBadge();
  updateCartSummaryInForm();
}
 
function changeCartQty(productId, change) {
  var item = null;
  for (var i = 0; i < cart.length; i++) {
    if (cart[i].id === productId) {
      item = cart[i];
      break;
    }
  }
 
  if (!item) return;
 
  var newQty = item.quantity + change;
 
  if (newQty < 1) {
    removeFromCart(productId);
    return;
  }
 
  if (newQty > item.stock) {
    showToast('Only ' + item.stock + ' in stock!', 'error');
    return;
  }
 
  item.quantity = newQty;

  renderCart();
  updateCartBadge();
  updateCartSummaryInForm();
}
 
 
// <-- ============================ -->
// RENDER CART
// <-- ============================ -->
 
function renderCart() {
  var body = document.getElementById('cart-drawer-body');
  var totalEl = document.getElementById('cart-total-amount');

  if (cart.length === 0) {
    body.innerHTML =
      '<div class="cart-empty">' +
        '<div class="cart-empty-icon">🛒</div>' +
        '<p class="cart-empty-text">Your cart is empty</p>' +
        '<p class="cart-empty-sub">Click "Add to Cart" on any product above</p>' +
      '</div>';
    totalEl.textContent = formatPrice(0);
    return;
  }

  var html = '';
  var grandTotal = 0;
 
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var itemTotal = item.price * item.quantity; 
    grandTotal += itemTotal;
 
    html += '<div class="cart-item">';
 
    html += '<img class="cart-item-img" src="' + item.image + '" alt="' + item.name + '" onerror="this.src=\'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80\'" />';
 
    html += '<div class="cart-item-info">';

    html += '<div class="cart-item-name">' + item.name + '</div>';

    html += '<div class="cart-item-price">' + formatPrice(item.price) + ' each</div>';

    html += '<div class="cart-item-qty-row">';
  
    html += '<button class="cart-qty-btn" onclick="changeCartQty(\'' + item.id + '\', -1)" aria-label="Decrease quantity">−</button>';
    
    html += '<span class="cart-qty-num">' + item.quantity + '</span>';
  
    html += '<button class="cart-qty-btn" onclick="changeCartQty(\'' + item.id + '\', 1)" aria-label="Increase quantity">+</button>';
 
    html += '<span class="cart-item-subtotal">' + formatPrice(itemTotal) + '</span>';
    html += '</div>';
 
    html += '</div>'; 
 
    html += '<button class="cart-remove-btn" onclick="removeFromCart(\'' + item.id + '\')" aria-label="Remove ' + item.name + ' from cart">✕</button>';
 
    html += '</div>'; 
  }
 
  body.innerHTML = html;
  totalEl.textContent = formatPrice(grandTotal);
}
 
 
// ============================================
// UPDATE CART 
// <-- ============================ -->
 
function updateCartBadge() {
  var badge = document.getElementById('cart-count-badge');
  var btn   = document.getElementById('cart-nav-btn');
 
  var totalItems = 0;
  for (var i = 0; i < cart.length; i++) {
    totalItems += cart[i].quantity;
  }
 
  if (totalItems > 0) {
    badge.textContent = totalItems;
    badge.style.display = 'inline';   
  } else {
    badge.style.display = 'none';      
  }
}
 
 
// <-- ============================ -->
// UPDATE CART SUMMARY IN ORDER FORM
// <-- ============================ -->
 
function updateCartSummaryInForm() {
  var summaryBox   = document.getElementById('order-cart-summary');
  var itemsDiv     = document.getElementById('order-cart-items');
  var totalEl      = document.getElementById('order-cart-total');
 
  if (cart.length === 0) {
    summaryBox.style.display = 'none';
    return;
  }
 
  var html = '';
  var grandTotal = 0;
 
  for (var i = 0; i < cart.length; i++) {
    var item = cart[i];
    var itemTotal = item.price * item.quantity;
    grandTotal += itemTotal;

    html += '<div style="display:flex; justify-content:space-between; align-items:center; padding:0.4rem 0; border-bottom:1px solid var(--border);">';
    html += '<span style="font-size:0.875rem;">' + item.quantity + ' × ' + item.name + '</span>';
    html += '<span style="font-size:0.875rem; font-weight:600; color:var(--accent);">' + formatPrice(itemTotal) + '</span>';
    html += '</div>';
  }
 
  itemsDiv.innerHTML = html;
  totalEl.textContent = formatPrice(grandTotal);
  summaryBox.style.display = 'block'; 
}
 
 
// <-- ============================ -->
// ORDER FORM VALIDATION
// <-- ============================ -->
 
function showFieldError(inputId, errorId, message) {
  var input    = document.getElementById(inputId);
  var errorDiv = document.getElementById(errorId);
  if (input)    input.classList.add('error');
  if (errorDiv) errorDiv.textContent = message;
}

function clearFieldError(inputId, errorId) {
  var input    = document.getElementById(inputId);
  var errorDiv = document.getElementById(errorId);
  if (input) {
    input.classList.remove('error');
    input.classList.add('success');
  }
  if (errorDiv) errorDiv.textContent = '';
}
 
function validateOrderForm() {
  var isValid = true; 
 
  // --- Name ---
  var name = document.getElementById('order-name').value.trim();
  if (name === '') {
    showFieldError('order-name', 'error-name', '⚠ Full name is required');
    isValid = false;
  } else if (name.length < 3) {
    showFieldError('order-name', 'error-name', '⚠ Name must be at least 3 characters');
    isValid = false;
  } else {
    clearFieldError('order-name', 'error-name');
  }
 
  // ---  Email ---
  var email      = document.getElementById('order-email').value.trim();
  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === '') {
    showFieldError('order-email', 'error-email', '⚠ Email address is required');
    isValid = false;
  } else if (!emailRegex.test(email)) {
    showFieldError('order-email', 'error-email', '⚠ Please enter a valid email (e.g. you@example.com)');
    isValid = false;
  } else {
    clearFieldError('order-email', 'error-email');
  }
 
  // --- Check Phone ---
  var phone      = document.getElementById('order-phone').value.trim();
  var phoneRegex = /^(03\d{2}[-\s]?\d{7}|0\d{9,10})$/;
  if (phone === '') {
    showFieldError('order-phone', 'error-phone', '⚠ Phone number is required');
    isValid = false;
  } else if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
    showFieldError('order-phone', 'error-phone', '⚠ Enter a valid Pakistani phone number (e.g. 0300-1234567)');
    isValid = false;
  } else {
    clearFieldError('order-phone', 'error-phone');
  }
 
  // --- Check Address ---
  var address = document.getElementById('order-address').value.trim();
  if (address === '') {
    showFieldError('order-address', 'error-address', '⚠ Delivery address is required');
    isValid = false;
  } else if (address.length < 10) {
    showFieldError('order-address', 'error-address', '⚠ Please write a more complete address');
    isValid = false;
  } else {
    clearFieldError('order-address', 'error-address');
  }
 
  var cartError = document.getElementById('error-cart');
  if (cart.length === 0) {
    cartError.textContent = '⚠ Your cart is empty — please add at least one product before ordering';
    isValid = false;
  } else {
    cartError.textContent = '';
  }
 
  return isValid;
}
 
// <-- ============================ -->
// SUBMIT ORDER TO JSON
// <-- ============================ -->
 
async function handleOrderSubmit(e) {
 
  e.preventDefault();
 
  if (!validateOrderForm()) return;
 
  var submitBtn = document.getElementById('order-submit-btn');
  var btnText   = document.getElementById('order-btn-text');
  submitBtn.disabled = true;
  btnText.textContent = 'Processing...';

  var customerName  = document.getElementById('order-name').value.trim();
  var customerEmail = document.getElementById('order-email').value.trim();
  var customerPhone = document.getElementById('order-phone').value.trim();
  var address       = document.getElementById('order-address').value.trim();
 
  try {
    for (var i = 0; i < cart.length; i++) {
      var item = cart[i];

      var orderData = {
        productId:     item.id,
        productName:   item.name,
        customerName:  customerName,
        customerEmail: customerEmail,
        customerPhone: customerPhone,
        address:       address,
        quantity:      item.quantity,
        total:         item.price * item.quantity, 
        status:        'pending',
        createdAt:     new Date().toISOString()
      };

      var response = await fetch(API_URL + '/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        throw new Error('Server error on item: ' + item.name);
      }
    }

    var itemCount = cart.length;

    showToast(
      'Order placed! ' + itemCount + ' item' + (itemCount > 1 ? 's' : '') + ' ordered. We will contact you soon.',
      'success'
    );

    cart = [];
    renderCart();
    updateCartBadge();
    updateCartSummaryInForm();

    document.getElementById('order-form').reset();

    var inputs = document.querySelectorAll('.form-input, .form-textarea');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].classList.remove('success', 'error');
    }

  } catch (error) {
    showToast('Failed to place order. Make sure JSON Server is running.', 'error');
  } finally {
    submitBtn.disabled = false;
    btnText.textContent = 'Confirm Order →';
  }
}
 
 
// <---------------------------------->
// EVENT LISTENERS
// <---------------------------------->
 
function setupEventListeners() {
 
  var chips = document.querySelectorAll('.filter-chip');
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener('click', function () {
      var allChips = document.querySelectorAll('.filter-chip');
      for (var j = 0; j < allChips.length; j++) {
        allChips[j].classList.remove('active');
      }
      this.classList.add('active');
      selectedCategory = this.dataset.value;
      applyFiltersAndRender();
    });
  }
 
  // --- Brand filter dropdown ---
  document.getElementById('filter-brand').addEventListener('change', function () {
    selectedBrand = this.value;
    applyFiltersAndRender();
  });
 
  // --- Price filter dropdown ---
  document.getElementById('filter-price').addEventListener('change', function () {
    selectedPrice = this.value;
    applyFiltersAndRender();
  });
 
  // --- Sort dropdown ---
  document.getElementById('filter-sort').addEventListener('change', function () {
    selectedSort = this.value;
    applyFiltersAndRender();
  });
 
  // --- Order form submit ---
  var orderForm = document.getElementById('order-form');
  if (orderForm) {
    orderForm.addEventListener('submit', handleOrderSubmit);
  }
 
  // ---field validation---
 
  var nameInput = document.getElementById('order-name');
  if (nameInput) {
    nameInput.addEventListener('blur', function () {
      var val = this.value.trim();
      if (val === '') {
        showFieldError('order-name', 'error-name', '⚠ Full name is required');
      } else if (val.length < 3) {
        showFieldError('order-name', 'error-name', '⚠ Name too short');
      } else {
        clearFieldError('order-name', 'error-name');
      }
    });
  }
 
  var emailInput = document.getElementById('order-email');
  if (emailInput) {
    emailInput.addEventListener('blur', function () {
      var val        = this.value.trim();
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (val === '') {
        showFieldError('order-email', 'error-email', '⚠ Email is required');
      } else if (!emailRegex.test(val)) {
        showFieldError('order-email', 'error-email', '⚠ Invalid email format');
      } else {
        clearFieldError('order-email', 'error-email');
      }
    });
  }
 
  var phoneInput = document.getElementById('order-phone');
  if (phoneInput) {
    phoneInput.addEventListener('blur', function () {
      var val        = this.value.trim();
      var phoneRegex = /^(03\d{2}[-\s]?\d{7}|0\d{9,10})$/;
      if (val === '') {
        showFieldError('order-phone', 'error-phone', '⚠ Phone number is required');
      } else if (!phoneRegex.test(val.replace(/\s/g, ''))) {
        showFieldError('order-phone', 'error-phone', '⚠ Invalid phone number');
      } else {
        clearFieldError('order-phone', 'error-phone');
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
  });
}
 
//<---------------------------------->
// START THE APP
//<---------------------------------->
 
document.addEventListener('DOMContentLoaded', function () {
  setupEventListeners(); 
  loadProducts();         
  renderCart();           
});