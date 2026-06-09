
// ============================================
// app.js - User Panel JavaScript
// StepUp Store - Capstone Project SP26
// ============================================

// This is the base URL where JSON Server is running
var API_URL = 'http://localhost:3000';

// This array will store all products we get from JSON Server
var allProducts = [];

// These variables keep track of what filters are active right now
var selectedCategory = 'all';
var selectedBrand = 'all';
var selectedPrice = 'all';
var selectedSort = 'default';


// ============================================
// HELPER FUNCTIONS
// ============================================

// This function shows a small popup message at the bottom of the screen
// type can be 'success', 'error', or 'info'
function showToast(message, type) {
  // Get the container div where toasts go
  var container = document.getElementById('toast-container');

  // Create a new div for this toast
  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = message;

  // Add it to the page
  container.appendChild(toast);

  // Remove it automatically after 3.5 seconds
  setTimeout(function () {
    toast.remove();
  }, 3500);
}

// This function formats a number as Pakistani Rupees
// Example: formatPrice(12500) returns "PKR 12,500"
function formatPrice(amount) {
  return 'PKR ' + Number(amount).toLocaleString();
}

// This function calculates what percent discount a product has
// Example: original = 15000, sale = 12000 -> returns 20 (for 20%)
function getDiscountPercent(salePrice, originalPrice) {
  if (!originalPrice || originalPrice <= salePrice) {
    return 0; // no discount
  }
  var saved = originalPrice - salePrice;
  var percent = (saved / originalPrice) * 100;
  return Math.round(percent);
}


// ============================================
// LOADING / ERROR / EMPTY STATES
// These functions change what the product grid shows
// ============================================

// Show a spinning loader while products are being fetched
function showLoadingState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="spinner"></div><p class="state-title">Loading products...</p></div>';
}

// Show an error message if JSON Server is not running
function showErrorState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="state-icon">⚠️</div><p class="state-title">Could not load products</p><p class="state-desc">Make sure JSON Server is running:<br><code>npx json-server --watch db.json</code></p><button class="btn btn-ghost" onclick="loadProducts()">Try Again</button></div>';
}

// Show a message when no products match the current filters
function showEmptyState() {
  var grid = document.getElementById('products-grid');
  grid.innerHTML = '<div class="state-container"><div class="state-icon">👟</div><p class="state-title">No products found</p><p class="state-desc">Try changing your filters.</p><button class="btn btn-ghost" onclick="resetFilters()">Clear Filters</button></div>';
}


// ============================================
// PRODUCT CARD
// Builds the HTML for one product card
// ============================================

function buildProductCard(product) {
  // Check if the product is out of stock
  var isOutOfStock = (product.stock === 0);

  // Figure out what badge to show (sale, featured, or out of stock)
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

  // Build the "Order Now" button or "Out of Stock" button
  var buttonHTML = '';
  if (isOutOfStock) {
    buttonHTML = '<button class="btn btn-ghost btn-full btn-sm" disabled>Out of Stock</button>';
  } else {
    buttonHTML = '<button class="btn btn-primary btn-full btn-sm" onclick="quickOrder(\'' + product.id + '\')">Order Now →</button>';
  }

  // Build the price section (show original price if there is a discount)
  var priceHTML = '<span class="product-price">' + formatPrice(product.price) + '</span>';
  if (product.originalPrice && product.originalPrice > product.price) {
    var discount = getDiscountPercent(product.price, product.originalPrice);
    priceHTML += '<span class="product-original-price">' + formatPrice(product.originalPrice) + '</span>';
    priceHTML += '<span class="product-discount">-' + discount + '%</span>';
  }

  // Combine everything into one product card HTML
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


// ============================================
// RENDER PRODUCTS
// Takes an array of products and puts them on the page
// ============================================

function renderProducts(productsArray) {
  var grid = document.getElementById('products-grid');

  // If there are no products, show the empty state
  if (productsArray.length === 0) {
    showEmptyState();
    return;
  }

  // Build all the cards and join them together
  var allCardsHTML = '';
  for (var i = 0; i < productsArray.length; i++) {
    allCardsHTML += buildProductCard(productsArray[i]);
  }

  // Put the cards into the grid
  grid.innerHTML = allCardsHTML;
}


// ============================================
// FILTER & SORT LOGIC
// ============================================

// This function applies the current filters and re-renders the grid
function applyFiltersAndRender() {
  // Start with all products (only show active ones to customers)
  var filtered = [];
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].status === 'active') {
      filtered.push(allProducts[i]);
    }
  }

  // Apply category filter
  if (selectedCategory !== 'all') {
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].category === selectedCategory) {
        temp.push(filtered[i]);
      }
    }
    filtered = temp;
  }

  // Apply brand filter
  if (selectedBrand !== 'all') {
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].brand === selectedBrand) {
        temp.push(filtered[i]);
      }
    }
    filtered = temp;
  }

  // Apply max price filter
  if (selectedPrice !== 'all') {
    var maxPrice = parseInt(selectedPrice);
    var temp = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].price <= maxPrice) {
        temp.push(filtered[i]);
      }
    }
    filtered = temp;
  }

  // Apply sorting
  if (selectedSort === 'price-low') {
    filtered.sort(function (a, b) { return a.price - b.price; });
  } else if (selectedSort === 'price-high') {
    filtered.sort(function (a, b) { return b.price - a.price; });
  } else if (selectedSort === 'name') {
    filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  // Render the filtered products
  renderProducts(filtered);
}

// Reset all filters back to default
function resetFilters() {
  selectedCategory = 'all';
  selectedBrand = 'all';
  selectedPrice = 'all';
  selectedSort = 'default';

  // Reset the UI buttons and dropdowns
  var chips = document.querySelectorAll('.filter-chip');
  for (var i = 0; i < chips.length; i++) {
    chips[i].classList.remove('active');
    if (chips[i].dataset.value === 'all') {
      chips[i].classList.add('active');
    }
  }
  document.getElementById('filter-brand').value = 'all';
  document.getElementById('filter-price').value = 'all';
  document.getElementById('filter-sort').value = 'default';

  applyFiltersAndRender();
}


// ============================================
// FETCH PRODUCTS FROM JSON SERVER (GET)
// ============================================

async function loadProducts() {
  // Show loading spinner first
  showLoadingState();

  try {
    // Make a GET request to JSON Server to get all products
    var response = await fetch(API_URL + '/products');

    // Check if the response was successful (status 200-299)
    if (!response.ok) {
      throw new Error('Server returned status: ' + response.status);
    }

    // Convert the response to a JavaScript array
    allProducts = await response.json();

    // Update the products count in the hero section
    var heroCount = document.getElementById('hero-total-products');
    if (heroCount) {
      heroCount.textContent = allProducts.length + '+';
    }

    // Fill the product dropdown in the order form
    fillProductDropdown();

    // Apply filters and show products
    applyFiltersAndRender();

  } catch (error) {
    // If something went wrong, show the error state
    showErrorState();
  }
}


// ============================================
// FILL THE ORDER FORM PRODUCT PICKER
// and auto-populate the Brand filter dropdown
// ============================================

// This function does two things:
//   1. Fills the Brand filter with unique brands from the actual product data
//      (so if admin adds a new brand, it automatically appears here)
//   2. Fills the custom product picker list with buttons for each product

function fillProductDropdown() {

  // ---- PART 1: AUTO-FILL THE BRAND FILTER ----
  // We collect all unique brands from the products array
  // instead of hardcoding them in the HTML

  var brandSelect = document.getElementById('filter-brand');

  // Remember which brand the user had selected before (so we don't reset their choice)
  var previousBrand = brandSelect.value;

  // Reset the brand dropdown to just "All Brands"
  brandSelect.innerHTML = '<option value="all">All Brands</option>';

  // Build a list of unique brands using an object as a "set"
  // We loop through all products and collect brands we haven't seen yet
  var seenBrands = {};   // key = brand name, value = true (we just use it to track seen ones)
  var uniqueBrands = []; // ordered list of brand names

  for (var i = 0; i < allProducts.length; i++) {
    var brand = allProducts[i].brand;
    // Only add if we haven't seen this brand yet
    if (brand && !seenBrands[brand]) {
      seenBrands[brand] = true;
      uniqueBrands.push(brand);
    }
  }

  // Sort brands alphabetically so the list looks neat
  uniqueBrands.sort();

  // Add each brand as an <option> in the filter dropdown
  for (var i = 0; i < uniqueBrands.length; i++) {
    var option = document.createElement('option');
    option.value = uniqueBrands[i];
    option.textContent = uniqueBrands[i];
    brandSelect.appendChild(option);
  }

  // Restore the previously selected brand if it still exists
  if (previousBrand && previousBrand !== 'all') {
    brandSelect.value = previousBrand;
    // If the brand no longer exists in products, reset to "all"
    if (brandSelect.value !== previousBrand) {
      brandSelect.value = 'all';
      selectedBrand = 'all';
    }
  }


  // ---- PART 2: FILL THE CUSTOM PRODUCT PICKER ----
  // We also update the hidden <select> (for form value/validation)
  // and the visible custom picker list (for the nice UI)

  var hiddenSelect = document.getElementById('order-product');
  var pickerList = document.getElementById('product-picker-list');

  // Reset the hidden select
  hiddenSelect.innerHTML = '<option value="">— Choose a product —</option>';

  // Clear the visual list
  // Clear the visual list
  pickerList.innerHTML = '';


  // Check if there are any active, in-stock products to show
  var hasProducts = false;

  for (var i = 0; i < allProducts.length; i++) {
    var product = allProducts[i];

    // Only show active products that have stock
    if (product.status !== 'active' || product.stock <= 0) {
      continue; // skip this product
    }

    hasProducts = true;

    // --- Add to hidden <select> (needed for form validation logic) ---
    var opt = document.createElement('option');
    opt.value = product.id;
    opt.textContent = product.name;
    opt.dataset.name = product.name;
    opt.dataset.price = product.price;
    hiddenSelect.appendChild(opt);

    // --- Add a button to the visual picker list ---
    // We use a <button> so the user can click to "select" a product
    // The button stores the product id and price as data attributes
    var btn = document.createElement('button');
    btn.type = 'button'; // important: type="button" stops it from submitting the form
    btn.dataset.productId = product.id;
    btn.dataset.productName = product.name;
    btn.dataset.productPrice = product.price;

    // Show product name and price side by side in the button
    btn.innerHTML =
      '<span>' + product.name + '</span>' +
      '<span style="color:var(--accent); font-weight:700; margin-left:auto; padding-left:1rem;">' +
      formatPrice(product.price) + '</span>';

    // When clicked, call selectProduct() with this product's details
    btn.addEventListener('click', function () {
      selectProduct(
        this.dataset.productId,
        this.dataset.productName,
        this.dataset.productPrice
      );
    });

    pickerList.appendChild(btn);
  }

  // If there are no products to show, display a message
  if (!hasProducts) {
    pickerList.innerHTML = '<div style="padding:1rem; color:var(--text-muted); font-size:0.875rem;">No products available right now.</div>';
  }
}


// ============================================
// SELECT A PRODUCT (custom picker logic)
// Called when user clicks a product button in the picker list
// ============================================

function selectProduct(productId, productName, productPrice) {

  // Step 1: Set the value of the hidden <select> to this product's id
  // This is what gets read when the form is validated and submitted
  var hiddenSelect = document.getElementById('order-product');
  hiddenSelect.value = productId;

  // Step 2: Hide the list of buttons
  document.getElementById('product-picker-list').style.display = 'none';

  // Step 3: Show the "selected" box with the product name
  var selectedBox = document.getElementById('product-picker-selected');
  var selectedLabel = document.getElementById('product-picker-label');

  selectedLabel.textContent = productName + ' — ' + formatPrice(Number(productPrice));
  selectedBox.style.display = 'block';

  // Step 4: Clear any validation error on this field (since user just chose something)
  clearFieldError('order-product', 'error-product');

  // Step 5: Update the order summary box below the form
  updateOrderSummary();
}


// ============================================
// RESET PRODUCT PICKER
// Called when user clicks "Change" — goes back to the list
// ============================================

function resetProductPicker() {
  // Clear the hidden select's value
  var hiddenSelect = document.getElementById('order-product');
  hiddenSelect.value = '';

  // Show the list again
  document.getElementById('product-picker-list').style.display = 'block';

  // Hide the selected box
  document.getElementById('product-picker-selected').style.display = 'none';

  // Hide the order summary since nothing is selected
  document.getElementById('order-summary-box').style.display = 'none';
}


// ============================================
// ORDER FORM VALIDATION
// We show errors next to each field, not in an alert box
// ============================================

// Show a red error message under a field
function showFieldError(inputId, errorId, message) {
  var input = document.getElementById(inputId);
  var errorDiv = document.getElementById(errorId);
  if (input) input.classList.add('error');
  if (errorDiv) errorDiv.textContent = message;
}

// Remove the error message from a field
function clearFieldError(inputId, errorId) {
  var input = document.getElementById(inputId);
  var errorDiv = document.getElementById(errorId);
  if (input) {
    input.classList.remove('error');
    input.classList.add('success');
  }
  if (errorDiv) errorDiv.textContent = '';
}

// Check all order form fields and return true if everything is valid
function validateOrderForm() {
  var isValid = true; // assume valid until we find an error

  // --- Check Name ---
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

  // --- Check Email ---
  var email = document.getElementById('order-email').value.trim();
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
  var phone = document.getElementById('order-phone').value.trim();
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

  // --- Check Product ---
  var productId = document.getElementById('order-product').value;
  if (productId === '') {
    showFieldError('order-product', 'error-product', '⚠ Please select a product');
    isValid = false;
  } else {
    clearFieldError('order-product', 'error-product');
  }

  // --- Check Quantity ---
  var qty = parseInt(document.getElementById('order-qty').value);
  if (!qty || qty < 1) {
    showFieldError('order-qty', 'error-qty', '⚠ Quantity must be at least 1');
    isValid = false;
  } else if (qty > 10) {
    showFieldError('order-qty', 'error-qty', '⚠ Maximum 10 items per order');
    isValid = false;
  } else {
    clearFieldError('order-qty', 'error-qty');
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

  return isValid;
}


// ============================================
// SUBMIT ORDER TO JSON SERVER (POST)
// ============================================

async function handleOrderSubmit(e) {
  // Stop the browser from reloading the page (default form behavior)
  e.preventDefault();

  // First, validate the form. If invalid, stop here.
  if (!validateOrderForm()) {
    return;
  }

  // Get the submit button and change its text to show loading
  var submitBtn = document.getElementById('order-submit-btn');
  var btnText = document.getElementById('order-btn-text');
  submitBtn.disabled = true;
  btnText.textContent = 'Processing...';

  // Get the selected product info from the dropdown
  var productSelect = document.getElementById('order-product');
  var selectedOption = productSelect.options[productSelect.selectedIndex];
  var productId = productSelect.value;
  var productName = selectedOption.dataset.name;
  var price = parseFloat(selectedOption.dataset.price);
  var qty = parseInt(document.getElementById('order-qty').value);

  // Build the order object that we will send to JSON Server
  var orderData = {
    productId: productId,
    productName: productName,
    customerName: document.getElementById('order-name').value.trim(),
    customerEmail: document.getElementById('order-email').value.trim(),
    customerPhone: document.getElementById('order-phone').value.trim(),
    address: document.getElementById('order-address').value.trim(),
    quantity: qty,
    total: price * qty,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  try {
    // Send a POST request to JSON Server with the order data
    var response = await fetch(API_URL + '/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(orderData)
    });

    // Check if the server accepted our request
    if (!response.ok) {
      throw new Error('Server returned status: ' + response.status);
    }

    // Get the saved order back from the server (it will have a new ID)
    var savedOrder = await response.json();

    // Show a success message
    showToast('Order placed! Order ID: ' + savedOrder.id + ' — We will contact you soon.', 'success');

    // Clear the form
    document.getElementById('order-form').reset();
    document.getElementById('order-summary-box').style.display = 'none';

    // Reset the custom product picker back to the list view
    resetProductPicker();

    // Remove any success/error styles from inputs
    var inputs = document.querySelectorAll('.form-input, .form-select, .form-textarea');
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].classList.remove('success', 'error');
    }

  } catch (error) {
    // Show an error message if the request failed
    showToast('Failed to place order. Make sure JSON Server is running.', 'error');
  } finally {
    // Always re-enable the button, whether it succeeded or failed
    submitBtn.disabled = false;
    btnText.textContent = 'Confirm Order →';
  }
}


// ============================================
// QUICK ORDER
// When user clicks "Order Now" on a product card,
// this scrolls to the form and pre-selects that product
// in the custom picker
// ============================================

function quickOrder(productId) {
  var orderSection = document.getElementById('order-section');

  // Find the product in our allProducts array
  var product = null;
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].id === productId) {
      product = allProducts[i];
      break;
    }
  }

  // If found, call selectProduct() to show it as selected in the picker
  if (product) {
    selectProduct(product.id, product.name, product.price);
  }

  // Scroll smoothly down to the order form
  orderSection.scrollIntoView({ behavior: 'smooth' });

  showToast('Product selected! Fill in your details below.', 'info');
}


// ============================================
// UPDATE ORDER SUMMARY BOX
// Shows product name and total price in the form
// Reads the value from the hidden <select> element
// ============================================

function updateOrderSummary() {
  // We still read from the hidden <select> — it has the same value
  // as what the user clicked in the custom picker
  var productSelect = document.getElementById('order-product');
  var qtyInput = document.getElementById('order-qty');
  var summaryBox = document.getElementById('order-summary-box');

  var selectedOption = productSelect.options[productSelect.selectedIndex];
  var qty = parseInt(qtyInput.value) || 1;

  // Only show the summary if a product is selected
  if (productSelect.value && selectedOption && selectedOption.dataset.price) {
    var price = parseFloat(selectedOption.dataset.price);
    var total = price * qty;

    document.getElementById('summary-name').textContent = qty + 'x ' + selectedOption.dataset.name;
    document.getElementById('summary-total').textContent = formatPrice(total);
    summaryBox.style.display = 'block';
  } else {
    summaryBox.style.display = 'none';
  }
}


// ============================================
// EVENT LISTENERS
// Connect all the buttons and filters to their functions
// ============================================

function setupEventListeners() {

  // --- Category filter chips (All / Shoes / Clothing) ---
  var chips = document.querySelectorAll('.filter-chip');
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener('click', function () {
      // Remove 'active' from all chips, then add to clicked one
      var allChips = document.querySelectorAll('.filter-chip');
      for (var j = 0; j < allChips.length; j++) {
        allChips[j].classList.remove('active');
      }
      this.classList.add('active');
      selectedCategory = this.dataset.value;
      applyFiltersAndRender();
    });
  }

  // --- Brand dropdown ---
  // (options are filled by fillProductDropdown(), not hardcoded in HTML)
  document.getElementById('filter-brand').addEventListener('change', function () {
    selectedBrand = this.value;
    applyFiltersAndRender();
  });

  // --- Price dropdown ---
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

  // --- "Change" button in the custom product picker ---
  // When user clicks "Change", we go back to showing the product list
  var changeBtn = document.getElementById('product-picker-change');
  if (changeBtn) {
    changeBtn.addEventListener('click', function () {
      resetProductPicker();
    });
  }

  // --- Quantity input change: update order summary ---
  var qtyInput = document.getElementById('order-qty');
  if (qtyInput) {
    qtyInput.addEventListener('input', updateOrderSummary);
  }

  // --- Real-time validation on blur (when user leaves a field) ---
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
      var val = this.value.trim();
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
      var val = this.value.trim();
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
}


// ============================================
// START THE APP
// This runs when the HTML page has fully loaded
// ============================================

document.addEventListener('DOMContentLoaded', function () {
  setupEventListeners(); // attach all click/change listeners
  loadProducts();         // fetch products from JSON Server
});
