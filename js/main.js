// =======================
// Splash Screen
// =======================
window.addEventListener("load", () => {
  const splash = document.getElementById("splash");
  if (!splash) return;

  setTimeout(() => {
    splash.style.display = "none";
  }, 3000);
});

// =======================
// Navigation
// =======================
function navigate(pageId) {
  const pages = document.querySelectorAll(".page");
  const targetPage = document.getElementById(pageId);
  if (!targetPage) return;

  pages.forEach(p => p.classList.remove("active"));
  targetPage.classList.add("active");

  document
    .querySelectorAll(".bottom-nav button")
    .forEach(btn => btn.classList.remove("active"));

  const activeBtn = document.querySelector(
    `.bottom-nav button[data-page="${pageId}"]`
  );
  if (activeBtn) activeBtn.classList.add("active");

  if (pageId === "cart") updateCart();
}

// =======================
// Données Produits (SOURCE UNIQUE)
// =======================
const products = [
  { id: 1, name: "Riz local 25kg", city: "Beni", category: "Maison", price: 45, currency: "USD", views: 120, img: "cover.jpg" },
  { id: 2, name: "Haricots rouges", city: "Butembo", category: "Maison", price: 18, currency: "USD", views: 80, img: "cover.jpg" },
  { id: 3, name: "Huile végétale", city: "Goma", category: "Maison", price: 22, currency: "USD", views: 150, img: "cover.jpg" },
  { id: 4, name: "Sucre brun", city: "Kampala", category: "Maison", price: 12, currency: "USD", views: 60, img: "cover.jpg" },
  { id: 5, name: "Ciment", city: "Butembo", category: "Services", price: 9, currency: "USD", views: 200, img: "cover.jpg" },
  { id: 6, name: "Poissons fumés", city: "Goma", category: "Mode", price: 16, currency: "USD", views: 95, img: "cover.jpg" }
];

// =======================
// Produits récents (Accueil)
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const homeGrid = document.getElementById("home-product-grid");
  if (!homeGrid) return;

  const recent = [...products]
    .sort((a, b) => b.views - a.views)
    .slice(0, 4);

  homeGrid.innerHTML = recent.map(p => `
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p class="price">${p.price} ${p.currency}</p>
      <p class="city">${p.city}</p>
    </div>
  `).join("");
});

// =======================
// Filtres & Recherche
// =======================
let selectedCategory = "";

function filterCategory(category) {
  selectedCategory = category;
  applyFilters();
}

function applyFilters() {
  const search = document.getElementById("searchInput")?.value.toLowerCase() || "";
  const city = document.getElementById("cityFilter")?.value || "";

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search) &&
    (!city || p.city === city) &&
    (!selectedCategory || p.category === selectedCategory)
  );

  renderProducts(filtered);
}

// =======================
// Affichage Produits
// =======================
function renderProducts(list) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  grid.innerHTML = list.length
    ? list.map(p => `
        <div class="product-card">
          <img src="${p.img}" alt="${p.name}">
          <h4>${p.name}</h4>
          <p class="city">${p.city}</p>
          <p class="price">${p.price} ${p.currency}</p>
          <button onclick="addToCart(${p.id})">Ajouter</button>
        </div>
      `).join("")
    : "<p>Aucun produit trouvé.</p>";
}

// =======================
// Initialisation Produits
// =======================
document.addEventListener("DOMContentLoaded", () => {
  renderProducts(products);
});

// =======================
// Panier
// =======================
let cart = [];

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  cart.push(product);
  updateCart();
}

function updateCart() {
  const cartItems = document.getElementById("cart-items");
  const cartCount = document.getElementById("cart-count");
  if (!cartItems || !cartCount) return;

  let total = 0;
  cartItems.innerHTML = cart.map((p, i) => {
    total += p.price;
    return `<li>${i + 1}. ${p.name} – ${p.price} ${p.currency}</li>`;
  }).join("");

  cartItems.innerHTML += `<li><strong>Total : ${total} USD</strong></li>`;
  cartCount.textContent = cart.length;
}

// =======================
// WhatsApp
// =======================
function sendWhatsApp() {
  if (!cart.length) return alert("Votre panier est vide.");

  let msg = "🛒 COMMANDE VEXA\n\n";
  cart.forEach((p, i) => {
    msg += `${i + 1}. ${p.name} – ${p.price} ${p.currency}\n`;
  });

  window.open(
    `https://wa.me/243850522052?text=${encodeURIComponent(msg)}`,
    "_blank"
  );
}
const searchInput = document.getElementById("searchInput");
const suggestionsBox = document.getElementById("search-suggestions");

searchInput.addEventListener("input", () => {
  const value = searchInput.value.toLowerCase().trim();
  suggestionsBox.innerHTML = "";

  if (!value) {
    suggestionsBox.style.display = "none";
    return;
  }

  const matches = products.filter(p =>
    p.name.toLowerCase().includes(value)
  );

  matches.slice(0,5).forEach(p => {
    const div = document.createElement("div");
    div.textContent = p.name;
    div.onclick = () => {
      searchInput.value = p.name;
      suggestionsBox.style.display = "none";
      renderProducts([p]);
    };
    suggestionsBox.appendChild(div);
  });

  suggestionsBox.style.display = matches.length ? "block" : "none";
});
