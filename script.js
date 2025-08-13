// Moca Pio — simple shop functionality
const products = [
  {id:1,name:"Mini Pastel Tote",price:125000,img:"images/product1.svg"},
  {id:2,name:"Pouch Cloud",price:85000,img:"images/product2.svg"},
  {id:3,name:"Pocket Crossbody",price:150000,img:"images/product3.svg"}
];

const el = id => document.getElementById(id);
const productGrid = el('product-grid');
const slides = el('slides');
const cartCount = el('cart-count');
const cartModal = el('cart-modal');
const cartItemsEl = el('cart-items');
const cartTotalEl = el('cart-total');
const openCartBtn = el('open-cart');
const closeCartBtn = el('close-cart');
const prevBtn = el('prev');
const nextBtn = el('next');
const checkoutBtn = el('checkout-btn');
const checkoutModal = el('checkout-modal');
const checkoutForm = el('checkout-form');
const checkoutSummary = el('checkout-summary');

let cart = JSON.parse(localStorage.getItem('moca_cart')||'[]');

function saveCart(){ localStorage.setItem('moca_cart', JSON.stringify(cart)); renderCart(); }

function formatRp(n){
  return 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function renderProducts(){
  productGrid.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div');
    card.className='product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <div class="price">${formatRp(p.price)}</div>
      <button class="add" data-id="${p.id}">Tambah ke keranjang</button>
    `;
    productGrid.appendChild(card);
  });
  document.querySelectorAll('.add').forEach(b=>{
    b.addEventListener('click', e=>{
      const id = +e.currentTarget.dataset.id;
      addToCart(id);
    });
  });
}

function renderSlider(){
  slides.innerHTML = '';
  products.forEach(p=>{
    const s = document.createElement('div');
    s.className='slide';
    s.innerHTML = `<img src="${p.img}" alt="${p.name}"/><h4>${p.name}</h4><p>${formatRp(p.price)}</p><button data-id="${p.id}">Order</button>`;
    slides.appendChild(s);
  });
  // slide buttons
  slides.querySelectorAll('button').forEach(b=>{
    b.addEventListener('click', e=>{
      addToCart(+e.currentTarget.dataset.id);
    });
  });
}

function addToCart(id){
  const p = products.find(x=>x.id===id);
  const item = cart.find(x=>x.id===id);
  if(item) item.qty++;
  else cart.push({id:p.id,name:p.name,price:p.price,qty:1,img:p.img});
  saveCart();
  flashAdd();
}

function flashAdd(){
  openCartBtn.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:350});
}

function renderCart(){
  cartCount.textContent = cart.reduce((s,i)=>s+i.qty,0);
  cartItemsEl.innerHTML = '';
  if(cart.length===0) cartItemsEl.innerHTML = '<p>Keranjang kosong</p>';
  cart.forEach(it=>{
    const div = document.createElement('div');
    div.className='cart-item';
    div.innerHTML = `<img src="${it.img}" alt="${it.name}"/><div style="flex:1"><strong>${it.name}</strong><div>Qty: <input type="number" min="1" value="${it.qty}" data-id="${it.id}" style="width:60px"></div></div><div style="text-align:right">${formatRp(it.price*it.qty)}</div>`;
    cartItemsEl.appendChild(div);
    div.querySelector('input').addEventListener('change', e=>{
      const q = +e.target.value;
      const id = +e.target.dataset.id;
      if(q<=0){ cart = cart.filter(x=>x.id!==id); } else { const obj = cart.find(x=>x.id===id); if(obj) obj.qty=q; }
      saveCart();
    });
  });
  cartTotalEl.textContent = formatRp(cart.reduce((s,i)=>s+i.qty*i.price,0));
  // update checkout summary
  checkoutSummary.textContent = cart.map(i=>i.name+' x'+i.qty).join(', ')||'-';
}

openCartBtn.addEventListener('click', ()=>{ cartModal.showModal(); });
closeCartBtn.addEventListener('click', ()=>{ cartModal.close(); });

checkoutBtn.addEventListener('click', ()=>{ 
  if(cart.length===0){ alert('Keranjang kosong!'); return; }
  checkoutModal.showModal();
});

checkoutForm.addEventListener('submit', e=>{
  e.preventDefault();
  // mock order placement
  const form = new FormData(checkoutForm);
  const name = form.get('name');
  const address = form.get('address');
  const total = cart.reduce((s,i)=>s+i.qty*i.price,0);
  alert(`Terima kasih, ${name}! Pesananmu sebesar ${formatRp(total)} telah diterima. (Ini demo)`);
  cart = [];
  saveCart();
  checkoutModal.close();
  cartModal.close();
});

document.getElementById('cancel-checkout').addEventListener('click', ()=>checkoutModal.close());

prevBtn.addEventListener('click', ()=>{ slides.scrollBy({left:-240,behavior:'smooth'}) });
nextBtn.addEventListener('click', ()=>{ slides.scrollBy({left:240,behavior:'smooth'}) });

// init
document.getElementById('year').textContent = new Date().getFullYear();
renderProducts();
renderSlider();
renderCart();

// simple autoplay for slider
let autoId = setInterval(()=>{ slides.scrollBy({left:220,behavior:'smooth'}) }, 3000);
slides.addEventListener('mouseenter', ()=>clearInterval(autoId));
slides.addEventListener('mouseleave', ()=>autoId = setInterval(()=>{ slides.scrollBy({left:220,behavior:'smooth'}) }, 3000));
