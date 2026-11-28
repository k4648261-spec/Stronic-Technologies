const products = [
  {id:1,name:"Relaxed Everyday Tee",category:"Women",price:699,color:"#c9b4a0",tag:"NEW"},
  {id:2,name:"Classic Overshirt",category:"Men",price:1199,color:"#82917b",tag:"BESTSELLER"},
  {id:3,name:"Minimal Crossbody Bag",category:"Accessories",price:899,color:"#9a7559",tag:"NEW"},
  {id:4,name:"Essential Knit Top",category:"Women",price:849,color:"#d5c9b8",tag:""},
  {id:5,name:"Urban Denim Jacket",category:"Men",price:1599,color:"#65778b",tag:"POPULAR"},
  {id:6,name:"Everyday Sneakers",category:"Accessories",price:1299,color:"#e2dfd5",tag:""},
  {id:7,name:"Soft Lounge Set",category:"Women",price:1399,color:"#b3a4a0",tag:"NEW"},
  {id:8,name:"Weekend Sweatshirt",category:"Men",price:1099,color:"#a6a28d",tag:""}
];

const $ = selector => document.querySelector(selector);
const money = amount => "₹" + amount.toLocaleString("en-IN");
let activeFilter = "All";
let searchTerm = "";
let cart = readStore("stronicCart", []);
let favourites = readStore("stronicFavourites", []);

function readStore(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch { return fallback; }
}
function persist(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function visibleProducts() {
  let list = products.filter(p =>
    (activeFilter === "All" || p.category === activeFilter) &&
    (p.name.toLowerCase().includes(searchTerm) || p.category.toLowerCase().includes(searchTerm))
  );
  const sort = $("#sortSelect").value;
  if (sort === "low") list.sort((a,b) => a.price-b.price);
  if (sort === "high") list.sort((a,b) => b.price-a.price);
  return list;
}
function renderProducts() {
  const list = visibleProducts();
  $("#resultCount").textContent = `${list.length} ${list.length === 1 ? "piece" : "pieces"} to explore`;
  $("#noResults").hidden = list.length !== 0;
  $("#productGrid").innerHTML = list.map(p => `
    <article class="product-card">
      <div class="product-image">
        <span class="product-tag">${p.tag || p.category.toUpperCase()}</span>
        <button class="wish-btn ${favourites.includes(p.id) ? "liked" : ""}" data-wish="${p.id}" aria-label="${favourites.includes(p.id) ? "Remove from" : "Add to"} favourites">${favourites.includes(p.id) ? "♥" : "♡"}</button>
        <div class="shape" style="--product-color:${p.color}"></div>
        <button class="quick-add" data-add="${p.id}">ADD TO BAG +</button>
      </div>
      <div class="product-info"><small>${p.category.toUpperCase()}</small><h3>${p.name}</h3><strong>${money(p.price)}</strong></div>
    </article>`).join("");
}
function saveCart() { persist("stronicCart", cart); renderCart(); }
function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.qty += 1; else cart.push({id, qty:1});
  saveCart(); toast("Added to your bag");
}
function changeQty(id, delta) {
  const item = cart.find(x => x.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(x => x.id !== id);
  saveCart();
}
function removeItem(id) { cart = cart.filter(x => x.id !== id); saveCart(); }
function renderCart() {
  cart = cart.filter(x => products.some(p => p.id === x.id) && x.qty > 0);
  const count = cart.reduce((sum,x) => sum+x.qty, 0);
  const total = cart.reduce((sum,x) => sum+products.find(p => p.id === x.id).price*x.qty, 0);
  $("#cartCount").textContent = count;
  $("#drawerCount").textContent = `(${count})`;
  $("#cartTotal").textContent = money(total);
  $("#cartItems").innerHTML = cart.length ? cart.map(x => {
    const p = products.find(y => y.id === x.id);
    return `<div class="cart-row"><div class="cart-thumb"><span style="--product-color:${p.color}"></span></div>
      <div><h4>${p.name}</h4><p>${money(p.price)}</p><div class="qty"><button data-qty="${p.id}" data-delta="-1" aria-label="Decrease quantity">−</button><span>${x.qty}</span><button data-qty="${p.id}" data-delta="1" aria-label="Increase quantity">+</button></div></div>
      <button class="remove" data-remove="${p.id}">Remove</button></div>`;
  }).join("") : '<div class="empty">Your bag is waiting for something lovely.<br>Explore the collection to get started.</div>';
  persist("stronicCart", cart);
}
function showOverlay(id) {
  const el = $("#"+id); el.classList.add("show"); el.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function hideOverlay(id) {
  const el = $("#"+id); el.classList.remove("show"); el.setAttribute("aria-hidden","true");
  if (!document.querySelector(".overlay.show")) document.body.style.overflow = "";
}
let toastTimer;
function toast(message) {
  const el = $("#toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

$("#productGrid").addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  const wish = e.target.closest("[data-wish]");
  if (add) addToCart(Number(add.dataset.add));
  if (wish) {
    const id = Number(wish.dataset.wish);
    favourites = favourites.includes(id) ? favourites.filter(x => x !== id) : [...favourites,id];
    persist("stronicFavourites", favourites); renderProducts();
    toast(favourites.includes(id) ? "Saved to favourites" : "Removed from favourites");
  }
});
$("#cartItems").addEventListener("click", e => {
  const qty = e.target.closest("[data-qty]");
  const remove = e.target.closest("[data-remove]");
  if (qty) changeQty(Number(qty.dataset.qty), Number(qty.dataset.delta));
  if (remove) removeItem(Number(remove.dataset.remove));
});
document.querySelectorAll(".filter").forEach(btn => btn.addEventListener("click", () => {
  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
  renderProducts();
}));
document.querySelectorAll(".category-tile").forEach(btn => btn.addEventListener("click", () => {
  activeFilter = btn.dataset.category;
  document.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b.dataset.filter === activeFilter));
  renderProducts(); $("#shop").scrollIntoView({behavior:"smooth"});
}));
$("#searchInput").addEventListener("input", e => { searchTerm = e.target.value.trim().toLowerCase(); renderProducts(); });
$("#sortSelect").addEventListener("change", renderProducts);
$("#cartBtn").addEventListener("click", () => showOverlay("cartOverlay"));
$("#accountBtn").addEventListener("click", () => showOverlay("accountOverlay"));
document.querySelectorAll("[data-close]").forEach(btn => btn.addEventListener("click", () => hideOverlay(btn.dataset.close)));
document.querySelectorAll(".overlay").forEach(overlay => overlay.addEventListener("click", e => {
  if (e.target === overlay) hideOverlay(overlay.id);
}));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") document.querySelectorAll(".overlay.show").forEach(el => hideOverlay(el.id));
});
$("#loginForm").addEventListener("submit", e => {
  e.preventDefault(); hideOverlay("accountOverlay"); toast("Demo sign-in complete"); e.target.reset();
});
$("#checkoutBtn").addEventListener("click", () => toast(cart.length ? "Checkout is a demo. Connect a secure backend to accept orders." : "Your bag is empty."));
$("#menuBtn").addEventListener("click", () => {
  const nav = $("#mainNav"); const open = nav.classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", String(open));
});
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", () => {
  $("#mainNav").classList.remove("open"); $("#menuBtn").setAttribute("aria-expanded","false");
}));
$("#year").textContent = new Date().getFullYear();
renderProducts(); renderCart();