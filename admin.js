var API_URL = 'http://localhost:3000';
var allProducts = [];
var allOrders = [];
var editingProductId = null;
var deletingProductId = null;

// HELPER FUNCTIONS

function showToast(message, type) {
  var container = document.getElementById('toast-container');

  var toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.textContent = message;

  container.appendChild(toast);

  setTimeout(function () {
    toast.remove();
  }, 3500);
}


function formatPrice(amount) {
  return 'PKR ' + Number(amount).toLocaleString();
}

function formatDate(isoDate) {
  if (!isoDate) return '—';
  return new Date(isoDate).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function buildStatusBadge(status) {
  return '<span class="status-badge status-' + status + '">' + status + '</span>';
}



// LOAD ALL DATA 


async function loadProducts() {
  try {
    var response = await fetch(API_URL + '/products');

    if (!response.ok) {
      throw new Error('Server error: ' + response.status);
    }


    allProducts = await response.json();

    renderProductsTable(allProducts);
    updateProductStats();
    renderCategoryBars();

  } catch (error) {
    document.getElementById('products-tbody').innerHTML =
      '<tr><td colspan="6"><div class="state-container" style="padding:2rem;"><div class="state-icon">⚠️</div><p class="state-title">Failed to load products</p><p class="state-desc">Make sure JSON Server is running on port 3000</p></div></td></tr>';
  }
}

// Fetch all orders 
async function loadOrders() {
  try {
    var response = await fetch(API_URL + '/orders');

    if (!response.ok) {
      throw new Error('Server error: ' + response.status);
    }

    allOrders = await response.json();

    renderOrdersTable(allOrders);
    updateOrderStats();

  } catch (error) {
    document.getElementById('orders-tbody').innerHTML =
      '<tr><td colspan="8"><div class="state-container" style="padding:2rem;"><div class="state-icon">⚠️</div><p class="state-title">Failed to load orders</p></div></td></tr>';
  }
}

// Refresh everything.
async function refreshAll() {
  await loadProducts();
  await loadOrders();
  showToast('Data refreshed!', 'info');
}


// ============================================
// STATISTICS — Dashboard cards
// ============================================

function updateProductStats() {
  var total = allProducts.length;

  var active = 0;
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].status === 'active') {
      active++;
    }
  }

  var inactive = total - active;

  var outOfStock = 0;
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].stock === 0) {
      outOfStock++;
    }
  }

  // Calculate what % of products are active
  var activePercent = total > 0 ? Math.round((active / total) * 100) : 0;

  document.getElementById('stat-total-products').textContent = total;
  document.getElementById('stat-products-sub').textContent = active + ' active, ' + inactive + ' inactive';

  document.getElementById('stat-active').textContent = active;
  document.getElementById('stat-active-sub').textContent = activePercent + '% of total inventory';

  document.getElementById('stat-out-of-stock').textContent = outOfStock;
  if (outOfStock > 0) {
    document.getElementById('stat-out-sub').textContent = outOfStock + ' item(s) need restocking';
  } else {
    document.getElementById('stat-out-sub').textContent = 'All items in stock ✓';
  }
}

// Calculate and show order + revenue 
function updateOrderStats() {
  var total = allOrders.length;

  // Count pending orders
  var pending = 0;
  for (var i = 0; i < allOrders.length; i++) {
    if (allOrders[i].status === 'pending') {
      pending++;
    }
  }

  // Calculate total revenue 
  var revenue = 0;
  for (var i = 0; i < allOrders.length; i++) {
    if (allOrders[i].status !== 'cancelled') {
      revenue += allOrders[i].total || 0;
    }
  }

  document.getElementById('stat-total-orders').textContent = total;
  document.getElementById('stat-orders-sub').textContent = pending + ' pending, ' + (total - pending) + ' processed';

  // Show revenue 
  var revenueDisplay;
  if (revenue >= 1000000) {
    revenueDisplay = (revenue / 1000000).toFixed(1) + 'M';
  } else if (revenue >= 1000) {
    revenueDisplay = Math.round(revenue / 1000) + 'K';
  } else {
    revenueDisplay = revenue;
  }

  document.getElementById('stat-revenue').textContent = revenueDisplay;
  document.getElementById('stat-revenue-sub').textContent = 'From ' + total + ' total orders';
}


function renderCategoryBars() {
  var container = document.getElementById('category-bars');
  var categories = ['shoes', 'clothing'];
  var html = '';

  for (var i = 0; i < categories.length; i++) {
    var cat = categories[i];

    // Find products in this category
    var items = [];
    for (var j = 0; j < allProducts.length; j++) {
      if (allProducts[j].category === cat) {
        items.push(allProducts[j]);
      }
    }

    var count = items.length;

    var totalStock = 0;
    for (var j = 0; j < items.length; j++) {
      totalStock += items[j].stock || 0;
    }

    // Calculate  % of catalog a category takes up
    var percent = allProducts.length > 0 ? Math.round((count / allProducts.length) * 100) : 0;

    html += '<div style="margin-bottom:1.25rem;">';
    html += '<div style="display:flex; justify-content:space-between; margin-bottom:0.4rem; font-size:0.85rem;">';
    html += '<span style="text-transform:capitalize; font-weight:600;">' + cat + '</span>';
    html += '<span style="color:var(--text-muted);">' + count + ' products · ' + totalStock + ' units in stock</span>';
    html += '</div>';
    html += '<div style="background:var(--surface2); border-radius:4px; height:8px; overflow:hidden;">';
    html += '<div style="background:var(--accent); height:100%; width:' + percent + '%; border-radius:4px;"></div>';
    html += '</div>';
    html += '<div style="font-size:0.75rem; color:var(--text-dim); margin-top:0.3rem;">' + percent + '% of catalog</div>';
    html += '</div>';
  }

  container.innerHTML = html;
}



// RENDER PRODUCTS TABLE

function renderProductsTable(products) {
  var tbody = document.getElementById('products-tbody');
  var countEl = document.getElementById('products-count');

  countEl.textContent = '(' + products.length + ')';

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6"><div class="state-container" style="padding:2rem;"><div class="state-icon">📦</div><p class="state-title">No products found</p></div></td></tr>';
    return;
  }

  var html = '';

  for (var i = 0; i < products.length; i++) {
    var product = products[i];

    // Decide what color to use for the stock number
    var stockColor = 'var(--green)';
    if (product.stock === 0) {
      stockColor = 'var(--red)';
    } else if (product.stock < 5) {
      stockColor = 'var(--orange)';
    }

    // Show original price crossed out if there's a discount
    var priceHTML = '<div style="font-weight:600;">' + formatPrice(product.price) + '</div>';
    if (product.originalPrice && product.originalPrice > product.price) {
      priceHTML += '<div style="font-size:0.75rem; color:var(--text-dim); text-decoration:line-through;">' + formatPrice(product.originalPrice) + '</div>';
    }

    html += '<tr data-id="' + product.id + '">';
    html += '<td>';
    html += '<div style="display:flex; align-items:center; gap:0.75rem;">';
    html += '<img class="table-img" src="' + (product.image || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&q=60') + '" alt="' + product.name + '" onerror="this.src=\'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&q=60\'" />';
    html += '<div>';
    html += '<div style="font-weight:600; font-size:0.875rem;">' + product.name + '</div>';
    html += '<div style="font-size:0.75rem; color:var(--text-muted);">' + product.brand + ' · Size ' + (product.size || '—') + '</div>';
    html += '</div>';
    html += '</div>';
    html += '</td>';
    html += '<td><span style="text-transform:capitalize;">' + product.category + '</span></td>';
    html += '<td>' + priceHTML + '</td>';
    html += '<td><span style="color:' + stockColor + '; font-weight:600;">' + product.stock + '</span></td>';
    html += '<td>' + buildStatusBadge(product.status) + '</td>';
    html += '<td>';
    html += '<div class="table-actions">';
    html += '<button class="btn btn-ghost btn-sm" onclick="loadEditForm(\'' + product.id + '\')">✏️ Edit</button>';
    html += '<button class="btn btn-danger btn-sm" onclick="confirmDelete(\'' + product.id + '\', \'' + product.name.replace(/'/g, "\\'") + '\')">🗑 Del</button>';
    html += '</div>';
    html += '</td>';
    html += '</tr>';
  }

  tbody.innerHTML = html;
}


// RENDER ORDERS TABLE

function renderOrdersTable(orders) {
  var tbody = document.getElementById('orders-tbody');
  var countEl = document.getElementById('orders-count');

  if (orders.length === 0) {
    countEl.textContent = '(0)';
    tbody.innerHTML = '<tr><td colspan="8"><div class="state-container" style="padding:2rem;"><div class="state-icon">🛒</div><p class="state-title">No orders yet</p></div></td></tr>';
    return;
  }


  var groups = {};
  var groupOrder = [];

  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    // get the time
    var minute = (o.createdAt || '').substring(0, 16);

    // Build a unique key: email + minute 
    var key = (o.customerEmail || 'unknown') + '|' + minute;

    if (!groups[key]) {
      groups[key] = [];
      groupOrder.push(key);
    }


    groups[key].push(o);
  }


  countEl.textContent = '(' + groupOrder.length + ' orders, ' + orders.length + ' items)';

  // ---- create the TABLE HTML ----


  var html = '';

  for (var g = 0; g < groupOrder.length; g++) {
    var key = groupOrder[g];
    var group = groups[key];

    var first = group[0];

    var sessionTotal = 0;
    for (var j = 0; j < group.length; j++) {
      sessionTotal += group[j].total || 0;
    }

    // ---- Determine the overall status for the group ----
    var firstStatus = group[0].status;
    var allSameStatus = true;
    for (var j = 1; j < group.length; j++) {
      if (group[j].status !== firstStatus) {
        allSameStatus = false;
        break;
      }
    }
    var groupStatus = allSameStatus ? firstStatus : 'mixed';

    // ---- items list in HTML ----

    var itemsHTML = '';
    for (var j = 0; j < group.length; j++) {
      var item = group[j];
      itemsHTML +=
        '<div style="padding:0.3rem 0.5rem; border-bottom:1px solid var(--border);">' +
        '<span style="font-weight:600;">' + item.quantity + '×</span> ' + item.productName +
        '</div>';
    }

    // ---- Collect all order IDs in the group ----

    var allIds = [];
    for (var j = 0; j < group.length; j++) {
      allIds.push(group[j].id);
    }
    var idsJSON = JSON.stringify(allIds).replace(/"/g, '&quot;');

    // ---- Build the table row ----

    html += '<tr>';
    html += '<td style="font-weight:600; color:var(--accent); white-space:nowrap;">';
    html += '#' + first.id;
    if (group.length > 1) {
      html += '<br><span style="font-size:0.7rem; color:var(--text-dim);">+' + (group.length - 1) + ' more items</span>';
    }
    html += '</td>';


    html += '<td>';
    html += '<div style="font-weight:600; font-size:0.875rem;">' + first.customerName + '</div>';
    html += '<div style="font-size:0.75rem; color:var(--text-muted);">' + (first.customerEmail || '') + '</div>';
    if (first.customerPhone) {
      html += '<div style="font-size:0.72rem; color:var(--text-dim);">' + first.customerPhone + '</div>';
    }

    if (first.address) {
      html += '<div style="font-size:0.72rem; color:var(--text-muted); margin-top:0.25rem; padding-top:0.25rem; border-top:1px solid var(--border);">📍 ' + first.address + '</div>';
    }
    html += '</td>';

    html += '<td style="font-size:0.875rem; min-width:200px;">';
    html += '<div style="border:1px solid var(--border); border-radius:6px; overflow:hidden;">' + itemsHTML + '</div>';
    html += '</td>';

    var totalQty = 0;
    for (var j = 0; j < group.length; j++) totalQty += group[j].quantity;
    html += '<td style="text-align:center; font-weight:600;">' + totalQty + '</td>';
    html += '<td style="font-weight:600;">' + formatPrice(sessionTotal) + '</td>';
    if (groupStatus === 'mixed') {
      html += '<td><span class="status-badge" style="background:rgba(136,136,136,0.12); color:var(--text-muted);">● mixed</span></td>';
    } else {
      html += '<td>' + buildStatusBadge(groupStatus) + '</td>';
    }

    html += '<td style="font-size:0.8rem; color:var(--text-muted);">' + formatDate(first.createdAt) + '</td>';
    html += '<td>';
    html += '<button class="btn btn-ghost btn-sm" onclick="openOrderModal(' + "'" + idsJSON + "'" + ', \'' + groupStatus + '\')">Update</button>';
    html += '</td>';

    html += '</tr>';
  }

  tbody.innerHTML = html;
}


//===================
// EDIT PRODUCT 
//==================

// Load a product's data into the edit form
function loadEditForm(productId) {
  var product = null;
  for (var i = 0; i < allProducts.length; i++) {
    if (allProducts[i].id === productId) {
      product = allProducts[i];
      break;
    }
  }

  if (!product) return;

  editingProductId = productId;

  document.getElementById('edit-id').value = product.id;
  document.getElementById('edit-name').value = product.name;
  document.getElementById('edit-brand').value = product.brand;
  document.getElementById('edit-category').value = product.category;
  document.getElementById('edit-price').value = product.price;
  document.getElementById('edit-original-price').value = product.originalPrice || '';
  document.getElementById('edit-stock').value = product.stock;
  document.getElementById('edit-size').value = product.size || '';
  document.getElementById('edit-color').value = product.color || '';
  document.getElementById('edit-description').value = product.description || '';
  document.getElementById('edit-image').value = product.image || '';
  document.getElementById('edit-status').value = product.status;
  document.getElementById('edit-featured').value = String(product.featured);

  // Update the edit panel title
  document.getElementById('edit-panel-mode').textContent = 'Editing: ' + product.name;
  var panel = document.getElementById('edit-panel');//show edit panel
  panel.style.display = 'block';
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Clear any old validation errors
  clearEditErrors();
}

// Clear all error messages in the edit form
function clearEditErrors() {
  var fields = ['name', 'brand', 'price', 'stock'];
  for (var i = 0; i < fields.length; i++) {
    var errorEl = document.getElementById('edit-error-' + fields[i]);
    var inputEl = document.getElementById('edit-' + fields[i]);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) {
      inputEl.classList.remove('error');
      inputEl.classList.remove('success');
    }
  }
}

// Validate edit form fields before saving
function validateEditForm() {
  var isValid = true;

  var name = document.getElementById('edit-name').value.trim();
  var brand = document.getElementById('edit-brand').value.trim();
  var price = parseFloat(document.getElementById('edit-price').value);
  var stock = parseInt(document.getElementById('edit-stock').value);

  if (!name) {
    document.getElementById('edit-error-name').textContent = '⚠ Product name is required';
    document.getElementById('edit-name').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('edit-error-name').textContent = '';
    document.getElementById('edit-name').classList.remove('error');
  }

  if (!brand) {
    document.getElementById('edit-error-brand').textContent = '⚠ Brand is required';
    document.getElementById('edit-brand').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('edit-error-brand').textContent = '';
    document.getElementById('edit-brand').classList.remove('error');
  }

  if (!price || price < 1) {
    document.getElementById('edit-error-price').textContent = '⚠ Enter a valid price';
    document.getElementById('edit-price').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('edit-error-price').textContent = '';
    document.getElementById('edit-price').classList.remove('error');
  }

  if (isNaN(stock) || stock < 0) {
    document.getElementById('edit-error-stock').textContent = '⚠ Stock cannot be negative';
    document.getElementById('edit-stock').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('edit-error-stock').textContent = '';
    document.getElementById('edit-stock').classList.remove('error');
  }

  return isValid;
}

// Save the edited produc.
async function saveEdit() {
  if (!editingProductId) return;
  if (!validateEditForm()) return;

  // Disable button to prevent double clicks
  var saveBtn = document.getElementById('save-edit-btn');
  var saveTxt = document.getElementById('save-btn-text');
  saveBtn.disabled = true;
  saveTxt.textContent = 'Saving...';

  // Build the updated product object with all fields
  var updatedProduct = {
    id: editingProductId,
    name: document.getElementById('edit-name').value.trim(),
    brand: document.getElementById('edit-brand').value.trim(),
    category: document.getElementById('edit-category').value,
    price: parseFloat(document.getElementById('edit-price').value),
    originalPrice: parseFloat(document.getElementById('edit-original-price').value) || null,
    stock: parseInt(document.getElementById('edit-stock').value),
    size: document.getElementById('edit-size').value.trim(),
    color: document.getElementById('edit-color').value.trim(),
    description: document.getElementById('edit-description').value.trim(),
    image: document.getElementById('edit-image').value.trim(),
    status: document.getElementById('edit-status').value,
    featured: document.getElementById('edit-featured').value === 'true',
    updatedAt: new Date().toISOString()
  };

  try {
    // PUT request — sends the full product object as the new data
    var response = await fetch(API_URL + '/products/' + editingProductId, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(updatedProduct)
    });

    if (!response.ok) {
      throw new Error('Server returned: ' + response.status);
    }

    showToast('"' + updatedProduct.name + '" updated successfully', 'success');
    cancelEdit();         // hide the edit panel
    await loadProducts(); // reload table with new data

  } catch (error) {
    showToast('Failed to save changes. Please try again.', 'error');
  } finally {
    saveBtn.disabled = false;
    saveTxt.textContent = 'Save Changes';
  }
}

// Close edit panel without saving
function cancelEdit() {
  editingProductId = null;
  document.getElementById('edit-panel').style.display = 'none';
  document.getElementById('edit-form').reset();
  clearEditErrors();
}



// ADD PRODUCT — POST request


// Validate the Add Product form
function validateAddForm() {
  var isValid = true;

  // Check Product Name
  var name = document.getElementById('add-name').value.trim();
  if (name.length < 2) {
    document.getElementById('add-error-name').textContent = '⚠ Product name is required';
    document.getElementById('add-name').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-name').textContent = '';
    document.getElementById('add-name').classList.remove('error');
  }

  // Check Brand
  var brand = document.getElementById('add-brand').value.trim();
  if (brand === '') {
    document.getElementById('add-error-brand').textContent = '⚠ Brand is required';
    document.getElementById('add-brand').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-brand').textContent = '';
    document.getElementById('add-brand').classList.remove('error');
  }

  // Check Category
  var category = document.getElementById('add-category').value;
  if (category === '') {
    document.getElementById('add-error-category').textContent = '⚠ Please select a category';
    document.getElementById('add-category').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-category').textContent = '';
    document.getElementById('add-category').classList.remove('error');
  }

  // Check Price
  var price = parseFloat(document.getElementById('add-price').value);
  if (!price || price < 1) {
    document.getElementById('add-error-price').textContent = '⚠ Enter a valid price';
    document.getElementById('add-price').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-price').textContent = '';
    document.getElementById('add-price').classList.remove('error');
  }

  // Check Stock
  var stock = parseInt(document.getElementById('add-stock').value);
  if (isNaN(stock) || stock < 0) {
    document.getElementById('add-error-stock').textContent = '⚠ Stock must be 0 or more';
    document.getElementById('add-stock').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-stock').textContent = '';
    document.getElementById('add-stock').classList.remove('error');
  }

  // Check Description
  var description = document.getElementById('add-description').value.trim();
  if (description.length < 5) {
    document.getElementById('add-error-description').textContent = '⚠ Description is required';
    document.getElementById('add-description').classList.add('error');
    isValid = false;
  } else {
    document.getElementById('add-error-description').textContent = '';
    document.getElementById('add-description').classList.remove('error');
  }

  return isValid;
}

// Handle the Add Product form submission
async function handleAddProduct(e) {
  // Stop the browser from reloading the page
  e.preventDefault();

  // If validation fails, stop
  if (!validateAddForm()) return;

  var addBtn = document.getElementById('add-submit-btn');
  var addTxt = document.getElementById('add-btn-text');
  addBtn.disabled = true;
  addTxt.textContent = 'Adding...';

  // Build the new product object
  var newProduct = {
    name: document.getElementById('add-name').value.trim(),
    brand: document.getElementById('add-brand').value.trim(),
    category: document.getElementById('add-category').value,
    price: parseFloat(document.getElementById('add-price').value),
    originalPrice: parseFloat(document.getElementById('add-original-price').value) || null,
    stock: parseInt(document.getElementById('add-stock').value),
    size: document.getElementById('add-size').value.trim() || 'N/A',
    color: document.getElementById('add-color').value.trim() || 'N/A',
    description: document.getElementById('add-description').value.trim(),
    image: document.getElementById('add-image').value.trim() || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80',
    status: document.getElementById('add-status').value,
    featured: document.getElementById('add-featured').value === 'true',
    createdAt: new Date().toISOString()
  };

  try {
    // POST request — sends new product to JSON Server, which saves it and gives it an ID
    var response = await fetch(API_URL + '/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newProduct)
    });

    if (!response.ok) {
      throw new Error('Server returned: ' + response.status);
    }

    var createdProduct = await response.json();
    showToast('"' + createdProduct.name + '" added to inventory!', 'success');

    // Reset the form
    resetAddForm();

    // Reload the products table so the new product appears
    await loadProducts();

  } catch (error) {
    showToast('Failed to add product. Check your connection.', 'error');
  } finally {
    addBtn.disabled = false;
    addTxt.textContent = '➕ Add Product';
  }
}

// Clear all fields and errors in the Add Product form
function resetAddForm() {
  document.getElementById('add-product-form').reset();

  var fields = ['name', 'brand', 'category', 'price', 'stock', 'description'];
  for (var i = 0; i < fields.length; i++) {
    var errorEl = document.getElementById('add-error-' + fields[i]);
    var inputEl = document.getElementById('add-' + fields[i]);
    if (errorEl) errorEl.textContent = '';
    if (inputEl) {
      inputEl.classList.remove('error');
      inputEl.classList.remove('success');
    }
  }
}



// DELETE PRODUCT — DELETE request


// Show the delete confirmation popup
function confirmDelete(productId, productName) {
  deletingProductId = productId;

  // Show the product name in the confirmation message
  document.getElementById('confirm-text').textContent =
    'Are you sure you want to delete "' + productName + '"? This cannot be undone.';

  // Open the modal
  document.getElementById('delete-modal').classList.add('open');
}

// Close the delete confirmation popup without deleting
function closeDeleteModal() {
  deletingProductId = null;
  document.getElementById('delete-modal').classList.remove('open');
}

// send the DELETE request to JSON Server...
async function executeDelete() {
  if (!deletingProductId) return;

  var confirmBtn = document.getElementById('confirm-delete-btn');
  confirmBtn.disabled = true;
  confirmBtn.textContent = 'Deleting...';

  try {
    // DELETE request — removes the product with this ID
    var response = await fetch(API_URL + '/products/' + deletingProductId, {
      method: 'DELETE'
    });

    if (!response.ok) {
      throw new Error('Server returned: ' + response.status);
    }

    showToast('Product deleted successfully', 'success');
    closeDeleteModal();

    // If we were editing this product, close the edit panel too
    if (editingProductId === deletingProductId) {
      cancelEdit();
    }

    // Reload the table
    await loadProducts();

  } catch (error) {
    showToast('Failed to delete product. Please try again.', 'error');
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.textContent = 'Yes, Delete';
  }
}



// UPDATE ORDER STATUS — PATCH request



//store an ARRAY of IDs (even if there is only one)
var editingOrderIds = [];

function openOrderModal(orderIdsInput, currentStatus) {
  try {

    var parsed = JSON.parse(orderIdsInput);
    if (Array.isArray(parsed)) {
      editingOrderIds = parsed;
    } else {
      editingOrderIds = [String(parsed)];
    }
  } catch (e) {

    editingOrderIds = [orderIdsInput];
  }

  // Find the first order to show some info in the modal description
  var firstOrder = null;
  for (var i = 0; i < allOrders.length; i++) {
    if (allOrders[i].id === editingOrderIds[0]) {
      firstOrder = allOrders[i];
      break;
    }
  }

  // build a description text for the modal
  if (firstOrder) {
    var desc = firstOrder.customerName + ' — ';
    if (editingOrderIds.length === 1) {
      // Single item: show product name
      desc += firstOrder.productName;
    } else {
      // Multiple items: show how many items are being updated
      desc += editingOrderIds.length + ' items in this order';
    }
    document.getElementById('order-modal-desc').textContent = desc;
  }

  // Pre-select the current status in the dropdown
  // If status is "mixed", default to "pending" so admin must pick something
  var statusToSelect = (currentStatus === 'mixed') ? 'pending' : currentStatus;
  document.getElementById('order-new-status').value = statusToSelect;

  // Open the modal
  document.getElementById('order-modal').classList.add('open');
}

// Close the order modal without saving
function closeOrderModal() {
  editingOrderIds = [];
  document.getElementById('order-modal').classList.remove('open');
}

// ============================================
// SAVE ORDER STATUS — PATCH request
// ============================================

async function saveOrderStatus() {
  if (editingOrderIds.length === 0) return;

  var newStatus = document.getElementById('order-new-status').value;
  var saveBtn = document.getElementById('save-order-status-btn');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving...';

  try {
    // Loop through every order ID in the group and PATCH each one
    for (var i = 0; i < editingOrderIds.length; i++) {
      var id = editingOrderIds[i];

      // PATCH request — only updates 'status' and 'updatedAt', nothing else
      var response = await fetch(API_URL + '/orders/' + id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          updatedAt: new Date().toISOString()
        })
      });

      // If any single PATCH fails, throw an error to stop the loop
      if (!response.ok) {
        throw new Error('Server error on order #' + id + ': ' + response.status);
      }
    }

    // All PATCHes succeeded
    var count = editingOrderIds.length;
    showToast(
      count + ' item' + (count > 1 ? 's' : '') + ' updated to "' + newStatus + '"',
      'success'
    );

    closeOrderModal();
    await loadOrders(); // reload the table to show the new statuses

  } catch (error) {
    showToast('Failed to update order status. Please try again.', 'error');
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Update Status';
  }
}


// ============================================
// TABLE FILTERING (admin-side search and filters)
// ============================================

// Filter the products table when admin searches or changes filters
function filterProductsTable() {
  var searchText = document.getElementById('admin-search').value.toLowerCase().trim();
  var statusFilter = document.getElementById('admin-filter-status').value;
  var categoryFilter = document.getElementById('admin-filter-category').value;

  var filtered = [];

  for (var i = 0; i < allProducts.length; i++) {
    var product = allProducts[i];

    // Check if product name or brand matches the search text
    var matchesSearch = true;
    if (searchText !== '') {
      matchesSearch = product.name.toLowerCase().includes(searchText) ||
        product.brand.toLowerCase().includes(searchText);
    }

    // Check if product matches the status filter
    var matchesStatus = (statusFilter === 'all' || product.status === statusFilter);

    // Check if product matches the category filter
    var matchesCategory = (categoryFilter === 'all' || product.category === categoryFilter);

    // Only include if all filters match
    if (matchesSearch && matchesStatus && matchesCategory) {
      filtered.push(product);
    }
  }

  renderProductsTable(filtered);
}

// Filter the orders table by status
function filterOrdersTable() {
  var statusFilter = document.getElementById('order-status-filter').value;

  var filtered = [];

  for (var i = 0; i < allOrders.length; i++) {
    if (statusFilter === 'all' || allOrders[i].status === statusFilter) {
      filtered.push(allOrders[i]);
    }
  }

  renderOrdersTable(filtered);
}


// ============================================
// EVENT LISTENERS
// ============================================

function setupEventListeners() {

  // Add product form submit
  document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);

  // Confirm delete button
  document.getElementById('confirm-delete-btn').addEventListener('click', executeDelete);

  // Close delete modal when clicking the dark overlay behind it
  document.getElementById('delete-modal').addEventListener('click', function (e) {
    if (e.target === document.getElementById('delete-modal')) {
      closeDeleteModal();
    }
  });

  // Close order modal when clicking the dark overlay
  document.getElementById('order-modal').addEventListener('click', function (e) {
    if (e.target === document.getElementById('order-modal')) {
      closeOrderModal();
    }
  });

  // Save order status button
  document.getElementById('save-order-status-btn').addEventListener('click', saveOrderStatus);

  // Search bar — use debounce so we don't filter on every single keystroke

  var searchTimeout;
  document.getElementById('admin-search').addEventListener('input', function () {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(filterProductsTable, 300);
  });

  // Status and category filter dropdowns
  document.getElementById('admin-filter-status').addEventListener('change', filterProductsTable);
  document.getElementById('admin-filter-category').addEventListener('change', filterProductsTable);

  // Order status filter dropdown
  document.getElementById('order-status-filter').addEventListener('change', filterOrdersTable);

  // Close modals when pressing Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeDeleteModal();
      closeOrderModal();
    }
  });
}



// START THE APP


document.addEventListener('DOMContentLoaded', function () {
  setupEventListeners(); // attach all event listeners
  loadProducts();         // GET products from JSON Server
  loadOrders();           // GET orders from JSON Server
});