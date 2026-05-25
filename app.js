const API_URL = "http://localhost:3000/products";
const productList = document.getElementById("product-list");
async function getProducts() {
    try {
        const response = await fetch(API_URL);

        // Rubric Requirement: Check if response is okay
        if (!response.ok) {
            throw new Error("Could not fetch data from the server.");
        }

        const data = await response.json();

        // Once we have data, we send it to the "Display" function
        renderProducts(data);

    } catch (error) {
        console.error(error);
        productList.innerHTML = `<p class="text-danger text-center">Error: ${error.message}. Is your JSON server running?</p>`;
    }
}
function renderProducts(products) {
    // 1. Clear the "Loading..." text
    productList.innerHTML = "";

    // 2. Loop through each product
    products.forEach(product => {
        // 3. Create a Bootstrap Card for each product
        const card = `
            <div class="col-md-4">
                <div class="card h-100 shadow-sm">
                    <img src="${product.image}" 
     class="card-img-top" 
     style="height: 300px; object-status: center; object-fit: cover;" 
     alt="${product.name}">
                    <div class="card-body">
                        <span class="badge bg-secondary mb-2">${product.category}</span>
                        <h5 class="card-title">${product.name}</h5>
                        <p class="card-text text-muted">${product.description}</p>
                        <div class="d-flex justify-content-between align-items-center">
                            <span class="fw-bold text-primary">$${product.price}</span>
                            <button class="btn btn-sm btn-outline-dark">View Product</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 4. Add this card to our product list div
        productList.innerHTML += card;
    });
}
// Start the app
getProducts();