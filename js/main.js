// =======================
// ÉTAT
// =======================
let products = [...Array(30)].map((_, i) => ({
  id: i+1,
  name: `Produit ${i+1}`,
  category: ["Maison","Mode","Services","Alimentation","Tech"][i%5],
  city: ["Goma","Beni","Butembo","Bukavu","Kampala"][i%5],
  price: 5+i,
  currency: "USD",
  img: "https://via.placeholder.com/300"
}));

let filteredProducts = [...products];
let cart = [];
let visibleCount = 12;
let userEmail = "";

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
function renderHomeProducts(reset=false){
  const grid = document.getElementById("home-product-grid");
  if(!grid) return;
  if(reset) grid.innerHTML = "";

  filteredProducts.slice(0, visibleCount).forEach(p=>{
    if(document.getElementById(`p-${p.id}`)) return;
    grid.innerHTML += `
      <div class="product-card" id="p-${p.id}">
        <img src="${p.img}" alt="${p.name}">
        <h4>${p.name}</h4>
        <p class="price">${p.price} ${p.currency}</p>
        <p class="city">${p.city}</p>
        <button onclick="addToCart(${p.id})">Ajouter au panier</button>
      </div>
    `;
  });
}

function renderProductsTab(){
  const grid = document.getElementById("product-list");
  if(!grid) return;
  grid.innerHTML="";
  filteredProducts.forEach(p=>{
    grid.innerHTML += `
      <div class="product-card">
        <img src="${p.img}" alt="${p.name}">
        <h4>${p.name}</h4>
        <p class="price">${p.price} ${p.currency}</p>
        <p class="city">${p.city}</p>
        <button onclick="addToCart(${p.id})">Ajouter au panier</button>
      </div>
    `;
  });
}

// =======================
// PANIER
// =======================
function addToCart(id){
  const product = products.find(p=>p.id===id);
  cart.push(product);
  document.getElementById("cart-count").textContent = cart.length;
  renderCart();
}

function renderCart(){
  const container = document.getElementById("cart-items");
  container.innerHTML="";
  let total=0;
  if(cart.length===0){
    container.innerHTML=`<p class="empty">Votre panier est vide</p>`;
    document.getElementById("cart-total").textContent="0 $";
    return;
  }
  cart.forEach(p=>{
    total+=p.price;
    container.innerHTML += `<div class="cart-item"><span>${p.name}</span><strong>${p.price} $</strong></div>`;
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
  const url=`https://wa.me/243850522052?text=${encodeURIComponent(msg)}`;
  window.open(url,"_blank");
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
// AUTH APPLE
// =======================
function handleAppleSignIn(event){
  const email = event.detail.email || localStorage.getItem("apple_email");
  userEmail = email;
  localStorage.setItem("vexa_user_email", userEmail);
  showConnectedMessage(userEmail);
  navigate("home");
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
  setTimeout(()=>{ msg.style.opacity=1; },50);

  setTimeout(()=>{
    msg.style.opacity=0;
    setTimeout(()=> msg.remove(),600);
  },1500);
}

// =======================
// SCROLL INFINI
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
