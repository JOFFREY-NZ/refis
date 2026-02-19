// =======================

// =======================
// LANGUE VEXA
// =======================
let currentLang = localStorage.getItem("vexa_lang") || "fr";

const translations = {
  fr: {
    search_placeholder: "Rechercher un produit, une boutique, un service…",
    cart_empty: "Votre panier est vide",
    add_to_cart: "Ajouter au panier",
    verified: "✔ Vérifié",
    status: "État"
  },
  en: {
    search_placeholder: "Search product, shop or service…",
    cart_empty: "Your cart is empty",
    add_to_cart: "Add to cart",
    verified: "✔ Verified",
    status: "Condition"
  }
};

function t(key){
  return translations[currentLang][key] || key;
}

function setLanguage(lang){
  currentLang = lang;
  localStorage.setItem("vexa_lang", lang);
  applyLanguage();
}

function applyLanguage(){
  const input = document.getElementById("searchInput");
  if(input) input.placeholder = t("search_placeholder");

  renderHomeProducts(true);
  renderProductsTab();
  renderCart();
}
function createLanguageSwitcher(){
  const nav = document.querySelector(".bottom-nav");
  if(!nav) return;

  const btn = document.createElement("button");
  btn.innerText = currentLang.toUpperCase();
  btn.onclick = () => {
    setLanguage(currentLang === "fr" ? "en" : "fr");
    btn.innerText = currentLang.toUpperCase();
  };

  nav.appendChild(btn);
}

window.addEventListener("load", ()=>{
  setTimeout(createLanguageSwitcher, 2000);
  setTimeout(applyLanguage, 2100);
});

// ÉTAT DES PRODUITS
// =======================
let products = [...Array(30)].map((_, i) => ({
  id: i+1,
  name: `Produit ${i+1}`,
  category: ["Maison","Mode","Services","Alimentation","Tech"][i%5],
  city: ["Goma","Beni","Butembo","Bukavu","Kampala"][i%5],
  status: ["neuf","usagé","reconditionné"][i%3],
  verified: i%2===0,
  price: 5+i,
  currency: "USD",
  img: "https://picsum.photos/300?random="+i
}));

let filteredProducts = [...products];
let cart = [];
let visibleCount = 12;
let userEmail = "";

// =======================
// STOCKAGE LOCAL PANIER
// =======================
function saveCart(){
  localStorage.setItem("vexa_cart", JSON.stringify(cart));
}

function loadCart(){
  const saved = localStorage.getItem("vexa_cart");
  if(saved) cart = JSON.parse(saved);
}

// =======================
// NAVIGATION
// =======================
function navigate(pageId){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  const page = document.getElementById(pageId);

  if(page){
    page.classList.add("active");
    page.style.opacity = 0;
    page.style.transform = "translateY(20px)";
    setTimeout(()=>{
      page.style.transition="opacity 0.4s ease, transform 0.4s ease";
      page.style.opacity = 1;
      page.style.transform = "translateY(0)";
    },50);
  }

  document.querySelectorAll(".bottom-nav button").forEach(btn=>btn.classList.remove("active"));
  document.querySelector(`.bottom-nav button[data-page="${pageId}"]`)?.classList.add("active");

  if(pageId==="home") renderHomeProducts(true);
  if(pageId==="products") renderProductsTab();
}

// =======================
// PRODUITS
// =======================
function productCardTemplate(p){
  return `
    <div class="product-card">
      <img src="${p.img}" alt="${p.name}">
      ${p.verified ? '<span class="badge">✔ Vérifié</span>' : ""}
      <h4>${p.name}</h4>
      <p class="price">${p.price} ${p.currency}</p>
      <p class="city">${p.city}</p>
      <p class="status">État : ${p.status}</p>
      <button onclick="addToCart(${p.id})">Ajouter au panier</button>
    </div>
  `;
}

function renderHomeProducts(reset=false){
  const grid = document.getElementById("home-product-grid");
  if(!grid) return;
  if(reset) grid.innerHTML = "";

  filteredProducts.slice(0, visibleCount).forEach(p=>{
    if(document.getElementById(`p-${p.id}`)) return;
    grid.innerHTML += `<div id="p-${p.id}">${productCardTemplate(p)}</div>`;
  });
}

function renderProductsTab(){
  const grid = document.getElementById("product-list");
  if(!grid) return;
  grid.innerHTML="";
  filteredProducts.forEach(p=>{
    grid.innerHTML += productCardTemplate(p);
  });
}

// =======================
// FILTRES
// =======================
function applyFilters(){
  const categoryHome = document.querySelector("#categoryBar .active")?.dataset.category || "";
  const categoryProducts = document.querySelector("#productCategories .active")?.dataset.category || "";
  const category = categoryHome || categoryProducts;
  

  const city = document.getElementById("cityFilter").value;
  const status = document.getElementById("statusFilter")?.value || "";
  const query = normalizeSearch(searchInput.value);

  filteredProducts = products.filter(p=>{
    if(category && p.category !== category) return false;
    if(city && p.city !== city) return false;
    if(status && p.status !== status) return false;
    if(query && !p.name.toLowerCase().includes(query)) return false;
    return true;
  });

  renderHomeProducts(true);
  renderProductsTab();
}

// catégories HOME
document.querySelectorAll("#categoryBar button").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll("#categoryBar button").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    applyFilters();
  });
});

// catégories PRODUITS
document.querySelectorAll("#productCategories button").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll("#productCategories button").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    applyFilters();
  });
});

// filtre ville
document.getElementById("cityFilter").addEventListener("change", applyFilters);

// filtre état
const statusFilter = document.createElement("select");
statusFilter.id = "statusFilter";
statusFilter.innerHTML = `
  <option value="">Tous les états</option>
  <option value="neuf">Neuf</option>
  <option value="usagé">Usagé</option>
  <option value="reconditionné">Reconditionné</option>
`;
document.querySelector(".filters-container").appendChild(statusFilter);
statusFilter.addEventListener("change", applyFilters);

// recherche
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", () => {
  const query = normalizeSearch(searchInput.value);
  const suggestionBox = document.getElementById("search-suggestions");

  const suggestions = products.filter(p =>
    p.name.toLowerCase().includes(query)
  );

  suggestionBox.innerHTML = suggestions.slice(0,5)
    .map(p => `<div onclick="selectSuggestion('${p.name}')">${p.name}</div>`)
    .join("");
});


function selectSuggestion(name){
  searchInput.value = name;
  applyFilters();
  document.getElementById("search-suggestions").innerHTML="";
}

// =======================
// PANIER
// =======================
function addToCart(id){
  const product = products.find(p=>p.id===id);
  cart.push({...product, uid: Date.now()});
  saveCart();
  document.getElementById("cart-count").textContent = cart.length;
  renderCart();
}

function removeFromCart(index){
  cart.splice(index,1);
  saveCart();
  document.getElementById("cart-count").textContent = cart.length;
  renderCart();
}

function renderCart(){
  const container = document.getElementById("cart-items");
  container.innerHTML="";
  container.style.maxHeight = "300px";
  container.style.overflowY = "auto";

  let total=0;

  if(cart.length===0){
    container.innerHTML=`<p class="empty">Votre panier est vide</p>`;
    document.getElementById("cart-total").textContent="0 $";
    return;
  }

  cart.forEach((p,i)=>{
    total+=p.price;
    container.innerHTML += `
      <div class="cart-item">
        <span>${p.name}</span>
        <strong>${p.price} $</strong>
        <button class="remove-btn" onclick="removeFromCart(${i})">❌</button>
      </div>
    `;
  });

  document.getElementById("cart-total").textContent = total+" $";
}

// =======================
// WHATSAPP
// =======================
function sendWhatsApp(){
  if(cart.length===0) return alert("Panier vide !");
  let msg=`Bonjour, je souhaite commander via VEXA (${userEmail}):\n`;
  cart.forEach(p=> msg+=`- ${p.name} : ${p.price} $\n`);
  msg+=`Total: ${cart.reduce((a,b)=>a+b.price,0)} $`;
  window.open(`https://wa.me/243850522052?text=${encodeURIComponent(msg)}`,"_blank");
}

// =======================
// AUTH GOOGLE
// =======================
function handleGoogleCredentialResponse(response){
  const payload = parseJwt(response.credential);
  userEmail = payload.email;
  localStorage.setItem("vexa_user_email", userEmail);
  showConnectedMessage(userEmail);
  navigate("home");
}

function parseJwt(token){
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g,'+').replace(/_/g,'/');
  return JSON.parse(atob(base64));
}

// =======================
// MESSAGE CONNECTÉ
// =======================
function showConnectedMessage(email){
  const msg = document.createElement("div");
  msg.className = "connected-msg";
  msg.innerText = `Connecté en tant que ${email}`;
  document.body.appendChild(msg);

  msg.style.opacity=0;
  msg.style.transition="opacity 0.5s ease";
  setTimeout(()=> msg.style.opacity=1,50);

  setTimeout(()=>{
    msg.style.opacity=0;
    setTimeout(()=> msg.remove(),600);
  },1500);
}

// =======================
// SCROLL INFINI HOME
// =======================
window.addEventListener("scroll", ()=>{
  if(!document.getElementById("home").classList.contains("active")) return;
  if(window.innerHeight + window.scrollY >= document.body.offsetHeight-300){
    visibleCount += 8;
    renderHomeProducts();
  }
});

// =======================
// INITIALISATION
// =======================
window.addEventListener("load", ()=>{
  const splash = document.getElementById("splash");
  const app = document.getElementById("app");

  loadCart();
  document.getElementById("cart-count").textContent = cart.length;
  renderCart();

  setTimeout(()=>{
    splash.classList.add("fade-out");
    setTimeout(()=>{
      splash.style.display="none";
      const detectedEmail = localStorage.getItem("vexa_user_email");
      if(detectedEmail){
        userEmail = detectedEmail;
        showConnectedMessage(userEmail);
        navigate("home");
      } else {
        document.getElementById("login-container").classList.remove("hidden");
      }
      app.classList.remove("hidden");
    },600);
  },1800);
});
// =======================
// ONBOARDING VEXA
// =======================
function startOnboarding(){
  if(localStorage.getItem("vexa_onboarding_done")) return;

  const steps = [
    {
      element: "#searchInput",
      text: "🔎 Recherchez un produit, une boutique ou un service ici."
    },
    {
      element: "#cityFilter",
      text: "📍 Filtrez les produits par ville."
    },
    {
      element: "#categoryBar",
      text: "📦 Choisissez une catégorie de produits."
    },
    {
      element: "#cart-count",
      text: "🛒 Votre panier apparaît ici."
    }
  ];

  let stepIndex = 0;

  const overlay = document.createElement("div");
  overlay.id = "onboarding-overlay";
  document.body.appendChild(overlay);

  const tooltip = document.createElement("div");
  tooltip.id = "onboarding-tooltip";
  document.body.appendChild(tooltip);

  function showStep(){
    const step = steps[stepIndex];
    const el = document.querySelector(step.element);
    if(!el){
      nextStep();
      return;
    }

    const rect = el.getBoundingClientRect();

    tooltip.innerHTML = `
      <p>${step.text}</p>
      <button onclick="nextStep()">Suivant</button>
    `;

    tooltip.style.top = rect.top + window.scrollY + rect.height + 10 + "px";
    tooltip.style.left = rect.left + window.scrollX + "px";

    el.classList.add("onboarding-highlight");
  }

  window.nextStep = function(){
    document.querySelectorAll(".onboarding-highlight")
      .forEach(el=>el.classList.remove("onboarding-highlight"));

    stepIndex++;

    if(stepIndex >= steps.length){
      finishOnboarding();
      return;
    }
    showStep();
  }

  function finishOnboarding(){
    localStorage.setItem("vexa_onboarding_done", "true");
    overlay.remove();
    tooltip.remove();
  }

  showStep();
}

// lancer après chargement accueil
window.addEventListener("load", ()=>{
  setTimeout(startOnboarding, 2200);
});
// =======================
// CORRECTION AUTOMATIQUE
// =======================
const synonyms = {
  telephone: "smartphone",
  phone: "smartphone",
  tv: "television",
  ordinateur: "laptop",
  chaussure: "chaussures"
};

function normalizeSearch(text){
  text = text.toLowerCase().trim();

  if(synonyms[text]) return synonyms[text];

  // correction simple fautes courantes
  const corrections = {
    smarphone: "smartphone",
    televion: "television",
    lapto: "laptop"
  };

  return corrections[text] || text;
}
