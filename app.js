
const PHONE = '573227673152'; // WhatsApp Daniel
const PRODUCTS = [
  { id: 'classic-black',  name: 'Classic Black',     price: 90000, img: './assets/fossil_black.jpg',       tag: 'Hombre', desc: 'Diseño elegante en negro, perfecto para cualquier ocasión.' },
  { id: 'golden-elegance',name: 'Golden Elegance',   price: 90000, img: './assets/fossil_black_gold.jpg', tag: 'Mujer',  desc: 'Caja dorada y look premium para destacar tu estilo.' },
  { id: 'ferrari-rojo',   name: 'Ferrari Rojo',      price: 70000, img: './assets/ferrari_red.jpg',       tag: 'Unisex', desc: 'Dial inspirado en rin deportivo. Edición llamativa.' },
  { id: 'ferrari-negro',  name: 'Ferrari Negro',     price: 70000, img: './assets/ferrari_black.jpg',     tag: 'Unisex', desc: 'Estilo automovilístico sobrio y moderno.' },
  { id: 'tissot-rojo',    name: 'Tissot Sport Rojo', price: 90000, img: './assets/tissot_red.jpg',        tag: 'Hombre', desc: 'Correa de silicona roja y presencia imponente.' },
  { id: 'tissot-negro',   name: 'Tissot Sport Negro',price: 90000, img: './assets/tissot_black.jpg',      tag: 'Hombre', desc: 'Clásico deportivo con correa negra, siempre vigente.' },
];

const state = {
  cart: JSON.parse(localStorage.getItem('cart') || '[]')
};

const $grid = document.getElementById('grid');
const $year = document.getElementById('year');
const $cart = document.getElementById('cart');
const $cartItems = document.getElementById('cartItems');
const $cartTotal = document.getElementById('cartTotal');
const $floatingCart = document.getElementById('floatingCart');
const $checkout = document.getElementById('checkout');
const $checkoutTop = document.getElementById('checkout-top');
const $closeCart = document.getElementById('closeCart');

$year.textContent = new Date().getFullYear();

function money(n){ return '$' + n.toLocaleString('es-CO'); }

function renderProducts(){
  $grid.innerHTML = PRODUCTS.map(p => `
    <div class="card">
      <img src="${p.img}" alt="${p.name}" />
      <div class="card-body">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <h4 class="card-title">${p.name}</h4>
          <span class="pill">${p.tag}</span>
        </div>
        <p class="card-desc">${p.desc}</p>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span class="price">${money(p.price)}</span>
          <a class="btn" data-add="${p.id}">Agregar</a>
        </div>
      </div>
    </div>
  `).join('');
}

function saveCart(){ localStorage.setItem('cart', JSON.stringify(state.cart)); }

function addToCart(id){
  const existing = state.cart.find(i => i.id === id);
  if(existing) { existing.qty += 1; }
  else { const p = PRODUCTS.find(x => x.id===id); state.cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 }); }
  saveCart(); renderCart(); openCart();
}

function removeFromCart(id){
  state.cart = state.cart.filter(i => i.id !== id);
  saveCart(); renderCart();
}

function changeQty(id, delta){
  const item = state.cart.find(i => i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0) removeFromCart(id);
  else { saveCart(); renderCart(); }
}

function total(){ return state.cart.reduce((s,i)=> s + i.price * i.qty, 0); }

function renderCart(){
  const count = state.cart.reduce((s,i)=> s + i.qty, 0);
  $floatingCart.textContent = `🛒 (${count})`;
  if(count>0){ $floatingCart.classList.remove('hidden'); $checkoutTop.classList.remove('disabled'); $checkoutTop.textContent = `Finalizar pedido (${count})`; }
  else { $floatingCart.classList.add('hidden'); $checkoutTop.classList.add('disabled'); $checkoutTop.textContent = 'Finalizar pedido (0)'; }
  $cartItems.innerHTML = state.cart.map(i => `
    <div class="cart-item">
      <img src="${i.img}" alt="${i.name}" />
      <div class="meta">
        <div style="font-weight:700">${i.name}</div>
        <div style="color:#525f7f">${money(i.price)} c/u</div>
        <div class="qty">
          <button data-dec="${i.id}">−</button>
          <span>${i.qty}</span>
          <button data-inc="${i.id}">+</button>
          <button data-del="${i.id}" title="Quitar">🗑</button>
        </div>
      </div>
    </div>
  `).join('');
  $cartTotal.textContent = money(total());
}

function openCart(){ $cart.classList.remove('hidden'); }
function closeCart(){ $cart.classList.add('hidden'); }

document.addEventListener('click', (e)=>{
  const addId = e.target.getAttribute('data-add');
  if(addId){ addToCart(addId); }
  const incId = e.target.getAttribute('data-inc');
  if(incId){ changeQty(incId, +1); }
  const decId = e.target.getAttribute('data-dec');
  if(decId){ changeQty(decId, -1); }
  const delId = e.target.getAttribute('data-del');
  if(delId){ removeFromCart(delId); }
});

document.getElementById('floatingCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);

function checkout(){
  if(state.cart.length===0) return;
  const lines = state.cart.map(i => `🕒 ${i.name} x${i.qty} – ${money(i.price * i.qty)}`).join('%0A');
  const totalLine = `%0A💵 Total: ${money(total())}`;
  const shipping = `%0A📍 Entrega contraentrega en Bogotá`;
  const text = `Hola 👋, quiero realizar un pedido en Pa&Dan Collection:%0A${lines}${totalLine}${shipping}`;
  window.open(`https://wa.me/${PHONE}?text=${text}`, '_blank');
}

document.getElementById('checkout').addEventListener('click', checkout);
document.getElementById('checkout-top').addEventListener('click', checkout);

renderProducts();
renderCart();
