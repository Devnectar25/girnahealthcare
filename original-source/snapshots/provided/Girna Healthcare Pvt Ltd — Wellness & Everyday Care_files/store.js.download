
/* ================= DATA ================= */
const CATEGORIES = [];

const PRODUCTS = [];

const ORDERS = [];

const STATUS_LABEL = {ordered:'Order Placed', shipped:'Shipped', delivered:'Delivered', cancelled:'Cancelled', return_requested:'Return Requested', exchange_requested:'Exchange Requested'};
const STATUS_FLOW = ['ordered','shipped','delivered'];

/* Return & exchange are only allowed within this window after delivery. */
const RETURN_EXCHANGE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes
function msSinceDelivery(o){
  return o.deliveredAt ? (Date.now() - o.deliveredAt) : Infinity;
}
function isWithinReturnWindow(o){
  return o.status==='delivered' && !!o.deliveredAt && msSinceDelivery(o) <= RETURN_EXCHANGE_WINDOW_MS;
}
function returnWindowRemainingMs(o){
  return Math.max(0, RETURN_EXCHANGE_WINDOW_MS - msSinceDelivery(o));
}
function formatCountdown(ms){
  const totalSec = Math.floor(ms/1000);
  const m = Math.floor(totalSec/60), s = totalSec%60;
  return `${m}:${s<10?'0':''}${s}`;
}
/* TEST-MODE ONLY: stamps every delivered order with a fresh "just delivered" timestamp on each
   page load, so Return/Exchange always have a full 30-minute window open for testing — instead of
   the window silently expiring between sessions. The 30-minute rule itself (RETURN_EXCHANGE_WINDOW_MS
   above) still fully applies once that timestamp is set — remove this call in init() once a real
   backend is stamping deliveredAt at actual delivery time. */
function refreshDeliveredTimestampsForTesting(){
  ORDERS.forEach(o=>{
    if(o.status==='delivered') o.deliveredAt = Date.now();
  });
}

let ADDRESSES = [];

const DEFAULT_MEMBER = {name:'',memberId:'',contact:'',email:'',address:'',joined:''};

/* ================= STATE ================= */
const state = {
  cart:{},     // id -> {product,qty,size}
  wishlist:new Set(),
  filters:{price:5000, sizes:new Set(), colors:new Set(), category:'All'},
  sort:'pop',
  loggedIn:false,
  member:{...DEFAULT_MEMBER},
};

/* ================= UTILS ================= */
const $  = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const escapeHtml=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
const fmt = n => '₹' + n.toLocaleString('en-IN');
const DEMO_STORAGE_KEY = 'dealsvault_demo_state_v1';
const starStr = r => {
  const full = Math.round(r);
  return '★'.repeat(full) + '☆'.repeat(5-full);
};
function todayLabel(){
  return new Date().toLocaleDateString('en-CA', {timeZone:'Asia/Kolkata'});
}
function memberInitials(name){
  return (name || 'Member').split(/\s+/).filter(Boolean).map(x=>x[0]).slice(0,2).join('').toUpperCase();
}
function replaceArray(target, source){
  target.splice(0, target.length, ...(source || []));
}
function createOrderId(){
  return 'DV-' + Math.floor(10000 + Math.random()*89999);
}
let saveQueue = Promise.resolve();
const savedOrders = new Map();
let catalogKey='';
const guestBagKey=()=> 'dealsvault_guest_bag:'+catalogKey;
async function api(path, method='GET', body) {
  const response = await fetch('/api/'+path, {method, headers:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
  const data = await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error || 'Request failed ('+response.status+') · '+method+' /api/'+path);
  return data;
}
function rememberOrders(){ savedOrders.clear(); ORDERS.forEach(o=>savedOrders.set(o.id, JSON.stringify(o))); }
function persistDemoState(){
 if(!state.loggedIn) { try{sessionStorage.setItem(guestBagKey(),JSON.stringify(Object.values(state.cart).map(i=>({productId:i.product.id,qty:i.qty,size:i.size}))));}catch{} return; }
 const snapshot={catalog:catalogKey,member:{...state.member},addresses:structuredClone(ADDRESSES),wishlist:[...state.wishlist],cart:Object.fromEntries(Object.entries(state.cart).map(([k,v])=>[k,{productId:v.product.id,qty:v.qty,size:v.size}]))};
 const changes=ORDERS.filter(o=>savedOrders.has(o.id) && savedOrders.get(o.id)!==JSON.stringify(o)).map(o=>structuredClone(o));
 saveQueue=saveQueue.then(async()=>{
   await api('account/save','POST',snapshot);
   for(const o of changes) {
    const saved=await api('orders/'+encodeURIComponent(o.id),'PATCH',o);
    savedOrders.set(o.id,JSON.stringify(saved));
   }
   return true;
 }).catch(e=>{toast('Could not save: '+e.message+'. Your changes are still on this page; please retry.');return false;});
 return saveQueue;
}
async function hydrateDemoState(){
 try {
  const a=await api('account'); state.loggedIn=true;state.member=a.member;
  ADDRESSES=a.data.addresses||[];const currentCatalog=a.data.catalog===catalogKey;
  state.wishlist=new Set(currentCatalog?(a.data.wishlist||[]).filter(id=>PRODUCTS.some(p=>p.id===id)):[]);state.cart={};
  for(const [k,v] of Object.entries(currentCatalog?(a.data.cart||{}):{})){const p=PRODUCTS.find(p=>p.id===v.productId);if(p && p.sizes.includes(v.size)) state.cart[k]={product:p,qty:v.qty,size:v.size};}
  replaceArray(ORDERS,a.orders);rememberOrders();
 }catch(e){state.loggedIn=false;state.member={...DEFAULT_MEMBER};ADDRESSES=[];state.wishlist=new Set();state.cart={};replaceArray(ORDERS,[]);if(!e.message.includes('(401)'))throw e;}
}
function applyMemberProfile(){
  $('#customerSessionLabel').textContent=state.loggedIn?`Signed in as ${state.member.name} · ${state.member.contact}`:'Browsing as guest · Sign in';
  $('#customerSignOut').hidden=!state.loggedIn;
  $('#drawerLogout').hidden=!state.loggedIn;
  const initial = memberInitials(state.member.name).slice(0,1) || 'M';
  $('#profileAvatar').textContent = initial;
  $('#profileName').textContent = state.loggedIn?state.member.name:'Guest';
  $('#profileMeta').textContent = state.loggedIn?`${state.member.contact} · ${state.member.email || state.member.memberId}`:'Sign in to view your account';
  $('#drawerAvatar').textContent = initial;
  $('#drawerName').textContent = state.loggedIn?state.member.name:'Guest';
  $('#drawerEmail').textContent = state.loggedIn?(state.member.email || state.member.contact):'Sign in to view your account';
  $('#psOrders').textContent = ORDERS.length;
  $('#loginIdentity').value = state.member.memberId;
  syncHeaderHeight();
}
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(t._tm); t._tm = setTimeout(()=>t.classList.remove('show'), 2000);
}
function ripple(e, el){
  const r = document.createElement('span'); r.className='ripple';
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  r.style.width = r.style.height = size+'px';
  r.style.left = (e.clientX - rect.left - size/2)+'px';
  r.style.top  = (e.clientY - rect.top  - size/2)+'px';
  el.appendChild(r); setTimeout(()=>r.remove(), 600);
}
document.addEventListener('click', e=>{
  const b = e.target.closest('.btn, .icon-btn, .chip, .size-chip');
  if(b) ripple(e, b);
});

/* ================= NAV ================= */
function setView(name){
  if(!state.loggedIn && ['profile','orders','addresses','reviews','settings'].includes(name)){pendingView=name;showAuth(true);return;}
  $$('.view').forEach(v=>v.classList.remove('active'));
  const v = $('#view-'+name);
  if(v) v.classList.add('active');
  $$('.bnav-item').forEach(b=>{
    b.classList.toggle('active', b.dataset.nav===name);
  });
  $$('.drawer-item').forEach(b=>{
    if(b.dataset.nav) b.classList.toggle('active', b.dataset.nav===name);
  });
  $('#scrollArea').scrollTop = 0;
  if(name==='wishlist') renderWishlist();
  if(name==='category') renderCategoryGrid();
  if(name==='orders')   renderOrders();
  if(name==='reviews')  renderReviews();
  if(name==='addresses') renderAddresses();
}
document.addEventListener('click', e=>{
  const n = e.target.closest('[data-nav]');
  if(n){ setView(n.dataset.nav); closeDrawer(); }
});

/* ================= AUTH ================= */
let pendingCheckout=false, pendingView=null;
function showAuth(show){
  $('#authScreen').classList.toggle('show', show);
  document.body.classList.toggle('logged-out', show);
}
function loginMember(message='Logged in'){
  state.loggedIn = true;
  applyMemberProfile();
  showAuth(false);
  closeModals();
  closeDrawer();
  const next=pendingView || 'home';pendingView=null;setView(next);
  persistDemoState();
  toast(message);
  if(pendingCheckout){pendingCheckout=false;checkoutCart();}
}
async function loadAfterLogin(){
 const guest=Object.values(state.cart).map(i=>({productId:i.product.id,qty:i.qty,size:i.size}));
 const guestWish=[...state.wishlist];
 await hydrateDemoState();
 for(const i of guest){const p=PRODUCTS.find(p=>p.id===i.productId);if(!p)continue;const key=p.id+':'+i.size;state.cart[key]={product:p,qty:Math.min(100,(state.cart[key]?.qty||0)+i.qty),size:i.size};}
 guestWish.forEach(id=>state.wishlist.add(id));sessionStorage.removeItem(guestBagKey());
}
async function logoutMember(){
 try{await saveQueue;await api('logout','POST');state.loggedIn=false;state.cart={};state.wishlist=new Set();state.member={...DEFAULT_MEMBER};ADDRESSES=[];replaceArray(ORDERS,[]);savedOrders.clear();updateBadges();closeModals();closeDrawer();showAuth(false);setView('home');applyMemberProfile();toast('Logged out');}catch(e){toast(e.message);}
}
function switchAuthTab(name){
  $$('.auth-tab').forEach(t=>t.classList.toggle('active', t.dataset.authTab===name));
  $$('.auth-form').forEach(f=>f.classList.remove('active'));
  const form = name === 'register' ? $('#registerForm') : $('#loginForm');
  form.classList.add('active');
}
document.addEventListener('click', e=>{
  const tab = e.target.closest('[data-auth-tab]');
  if(tab) switchAuthTab(tab.dataset.authTab);
});
$('#loginForm').addEventListener('submit',async e=>{
 e.preventDefault();try{await api('login','POST',{identity:$('#loginIdentity').value,password:$('#loginPassword').value});await loadAfterLogin();loginMember('Welcome back');updateBadges();}catch(e){toast(e.message);}
});
$('#registerForm').addEventListener('submit',async e=>{
 e.preventDefault();try{await api('register','POST',Object.fromEntries(new FormData(e.target)));await loadAfterLogin();e.target.reset();loginMember('Account created');}catch(e){toast(e.message);}
});
/* ================= DRAWER ================= */
function openDrawer(){ $('#drawer').classList.add('open'); $('#backdrop').classList.add('open'); }
function closeDrawer(){ $('#drawer').classList.remove('open'); $('#backdrop').classList.remove('open'); }
$('#openDrawer').addEventListener('click', openDrawer);
$('#backdrop').addEventListener('click', closeDrawer);
$('#drawerLogout').addEventListener('click', logoutMember);
$('#customerSignOut').addEventListener('click',logoutMember);
$('#customerAccount').addEventListener('click',()=>{if(state.loggedIn)setView('profile');else showAuth(true);});
$('#logoutTile')?.addEventListener('click', logoutMember);

/* ================= CAROUSEL ================= */
let slideIdx = 0;
function initCarousel(){
  const slides = $('#slides').children.length;
  const dots = $('#dots');
  for(let i=0;i<slides;i++){
    const d=document.createElement('span'); if(i===0) d.classList.add('active');
    dots.appendChild(d);
  }
  setInterval(()=>{
    slideIdx = (slideIdx+1)%slides;
    $('#slides').style.transform = `translateX(-${slideIdx*100}%)`;
    $$('#dots span').forEach((d,i)=>d.classList.toggle('active', i===slideIdx));
  }, 3500);
}

/* ================= COUNTDOWN ================= */
function initCountdown(){
  // ends 5h from load
  const end = Date.now() + 5*3600*1000 + 27*60*1000 + 12*1000;
  const tick = ()=>{
    const d = Math.max(0, end - Date.now());
    const h = Math.floor(d/3600000);
    const m = Math.floor((d%3600000)/60000);
    const s = Math.floor((d%60000)/1000);
    $('#cdH').textContent = String(h).padStart(2,'0');
    $('#cdM').textContent = String(m).padStart(2,'0');
    $('#cdS').textContent = String(s).padStart(2,'0');
  };
  tick(); setInterval(tick, 1000);
}

/* ================= RENDER: CATS ================= */
function renderCats(){
  const row = $('#catsRow'); row.innerHTML='';
  CATEGORIES.forEach(c=>{
    const el = document.createElement('div');
    el.className='cat';
    el.innerHTML = `<div class="cat-ico" style="border-color:${c.color}"><img src="${c.img}" alt="${c.name}"></div><span>${c.name}</span>`;
    el.addEventListener('click', ()=>{
      state.filters.category = c.name;
      setView('category');
    });
    row.appendChild(el);
  });
}

/* ================= RENDER: PRODUCT CARD ================= */
function productCard(p, delay=0){
  const el = document.createElement('div');
  el.className = 'card';
  el.style.animationDelay = delay+'ms';
  el.innerHTML = `
    <div class="card-img">
      <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.title)}" loading="lazy">
      ${p.disc>0?`<span class="disc-badge">${p.disc}% OFF</span>`:''}
      <button class="wish-btn ${state.wishlist.has(p.id)?'active':''}" data-wish="${p.id}" aria-label="Wishlist">
        <svg viewBox="0 0 24 24" fill="${state.wishlist.has(p.id)?'currentColor':'none'}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
    </div>
    <div class="card-body">
      <div class="card-title">${escapeHtml(p.title)}</div>
      <div class="rating"><span class="star">★</span> ${p.rating} <span style="color:var(--line)">·</span> ${p.reviews} reviews</div>
      <div class="price-row"><span class="price">${fmt(p.price)}</span><span class="old-price">${fmt(p.old)}</span></div>
      <div class="stock-note">${p.stock>0?'In stock':'Out of stock'}</div>
    </div>`;
  el.addEventListener('click', (e)=>{
    if(e.target.closest('[data-wish]')) return;
    openProductModal(p);
  });
  el.querySelector('[data-wish]').addEventListener('click', ev=>{
    ev.stopPropagation();
    toggleWish(p.id);
  });
  return el;
}
function renderGrid(selector, list){
  const g = $(selector); g.innerHTML='';
  list.forEach((p,i)=>g.appendChild(productCard(p, i*40)));
}

// ProductAdminDb.IsFeatured is authoritative; match SKUs because live and local IDs differ.
const FEATURED_SKU_ORDER=['1000009','1000013','10000163','10000165','10000175','10000170','10000174','10000173','1000056','1000073','1000096','1000058','1000066'];
function renderFeaturedProducts(){
  const rank=new Map(FEATURED_SKU_ORDER.map((sku,i)=>[sku,i]));
  const featured=PRODUCTS.filter(p=>p.featured===true).sort((a,b)=>(rank.get(String(a.code))??999)-(rank.get(String(b.code))??999));
  const section=$('#featuredProductsSection');
  section.hidden=featured.length===0;
  renderGrid('#featuredGrid',featured);
}

/* ================= WISHLIST ================= */
function toggleWish(id){
  if(state.wishlist.has(id)){ state.wishlist.delete(id); toast('Removed from wishlist'); }
  else { state.wishlist.add(id); toast('Added to wishlist'); }
  updateBadges();
  $$(`[data-wish="${id}"]`).forEach(b=>{
    const on = state.wishlist.has(id);
    b.classList.toggle('active', on);
    b.querySelector('svg').setAttribute('fill', on?'currentColor':'none');
  });
}
function renderWishlist(){
  const items = PRODUCTS.filter(p=>state.wishlist.has(p.id));
  const g = $('#wishGrid'), empty = $('#wishEmpty');
  g.innerHTML='';
  if(items.length===0){ g.style.display='none'; empty.style.display='block'; return; }
  g.style.display='grid'; empty.style.display='none';
  items.forEach((p,i)=>g.appendChild(productCard(p, i*40)));
}

/* ================= BADGES ================= */
function updateBadges(){
  persistDemoState();
  const cartCount = Object.values(state.cart).reduce((s,x)=>s+x.qty,0);
  $('#cartBadge').textContent = cartCount;
  $('#cartBadge').style.display = cartCount?'flex':'none';
  $('#wishBadge').textContent = state.wishlist.size;
  $('#wishBadge').style.display = state.wishlist.size?'flex':'none';
  const psw = $('#psWish'); if(psw) psw.textContent = state.wishlist.size;
  const psr = $('#psReviews'); if(psr) psr.textContent = ORDERS.filter(o=>o.review).length;
}

/* ================= PRODUCT MODAL ================= */
let currentProduct = null, currentSize = null;
function openProductModal(p){
  currentProduct = p; currentSize = p.sizes[0];
  const imgs = (p.images && p.images.length) ? p.images : [p.img];
  const track = $('#pdGalleryTrack'); track.innerHTML='';
  const dotsWrap = $('#pdGalleryDots'); dotsWrap.innerHTML='';
  imgs.forEach((src,i)=>{
    const im = document.createElement('img'); im.src = src; im.alt = p.title;
    track.appendChild(im);
    if(imgs.length>1){
      const d = document.createElement('span'); if(i===0) d.classList.add('active');
      dotsWrap.appendChild(d);
    }
  });
  track.onscroll = ()=>{
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    dotsWrap.querySelectorAll('span').forEach((d,i)=>d.classList.toggle('active', i===idx));
  };
  $('#pdTitle').textContent = p.title;
  $('#pdStars').textContent = starStr(p.rating);
  $('#pdRating').textContent = p.stock>0?`In stock · ${p.stock} available`:'Out of stock';
  $('#pdPrice').textContent = fmt(p.price);
  $('#pdOldPrice').textContent = fmt(p.old);
  $('#pdDiscPct').textContent = `${p.disc}% off`;
  $('#pdDiscPct').style.display=p.disc>0?'':'none';
  $('#pdDesc').textContent = p.desc || 'Product description is not yet available.';
  document.querySelector('.brand-tag').textContent=p.brand||'GIRNA HEALTHCARE';
  $('#pdAddCart').disabled=p.stock<=0;$('#pdBuyNow').disabled=p.stock<=0;
  $('#pdAddCart').title=p.stock<=0?'Out of stock':'';$('#pdBuyNow').title=p.stock<=0?'Out of stock':'';
  const sz = $('#pdSizes'); sz.innerHTML='';
  p.sizes.forEach((s,i)=>{
    const b = document.createElement('button');
    b.className = 'size-chip' + (i===0?' active':'');
    b.textContent = s;
    b.addEventListener('click', ()=>{
      sz.querySelectorAll('.size-chip').forEach(x=>x.classList.remove('active'));
      b.classList.add('active'); currentSize = s;
    });
    sz.appendChild(b);
  });
  $('#productModal').classList.add('open');
}
$('#pdAddCart').addEventListener('click', ()=>{
  if(!addToCart(currentProduct, currentSize, 1))return;
  toast(`${currentProduct.title} added to bag`);
  closeModals();
});
$('#pdBuyNow').addEventListener('click', ()=>{
  if(!addToCart(currentProduct, currentSize, 1))return;
  closeModals(); openCart();
});

/* ================= CART ================= */
function addToCart(p, size, qty=1){
  const live=PRODUCTS.find(x=>x.id===p.id && x.catalog===p.catalog);
  if(!live || !live.sizes.includes(size)){toast('This product is no longer available. Please browse the current catalog.');return false;}
  const inBag=Object.values(state.cart).filter(i=>i.product.id===p.id).reduce((sum,i)=>sum+i.qty,0);
  if(live.stock<inBag+qty){toast(live.stock<=0?'This product is out of stock':'Requested quantity exceeds available stock');return false;}
  p=live;
  const key = p.id+':'+size;
  if(state.cart[key]) state.cart[key].qty += qty;
  else state.cart[key] = {product:p, size, qty};
  updateBadges(); renderCart();
  return true;
}
function changeQty(key, delta){
  const it = state.cart[key]; if(!it) return;
  if(delta>0 && it.qty+delta>it.product.stock){toast('Requested quantity exceeds available stock');return;}
  it.qty += delta;
  if(it.qty<=0) delete state.cart[key];
  updateBadges(); renderCart();
}
function removeCart(key){ delete state.cart[key]; updateBadges(); renderCart(); toast('Removed from bag'); }
function getCartTotals(){
  return Object.entries(state.cart).reduce((acc, [key, it])=>{
    const lineTotal = it.product.price * it.qty;
    acc.items.push({key, ...it, lineTotal});
    acc.sub += lineTotal;
    return acc;
  }, {items:[], sub:0});
}
const PAYMENT_METHODS = [
  {key:'qr', ico:'📱', name:'Pay by QR', desc:'Scan the QR and upload your payment screenshot for verification'},
  {key:'cod', ico:'💵', name:'Cash on Delivery', desc:'Pay when your order arrives'},
];
let selectedCheckoutAddrIndex = null;
let selectedPaymentMethod = 'qr';
let checkoutFlowActive = false;

function checkoutCart(){
  if(!state.loggedIn){pendingCheckout=true;closeModals();showAuth(true);toast('Please sign in or register to continue checkout');return;}
  const totals = getCartTotals();
  if(!totals.items.length){ toast('Your bag is empty'); return; }
  if(!ADDRESSES.length){
    closeModals();
    toast('Please add a delivery address first');
    editingAddrIndex = null; $('#addrForm').reset(); $('#addrModalTitle').textContent = 'Add Address';
    checkoutFlowActive = true;
    $('#addrModal').classList.add('open');
    return;
  }
  const defaultIdx = ADDRESSES.findIndex(a=>a.isDefault);
  selectedCheckoutAddrIndex = defaultIdx >= 0 ? defaultIdx : 0;
  closeModals();
  checkoutFlowActive = true;
  renderCheckoutAddrList();
  $('#checkoutAddrModal').classList.add('open');
}
function renderCheckoutAddrList(){
  const list = $('#checkoutAddrList'); list.innerHTML='';
  ADDRESSES.forEach((a,i)=>{
    const el = document.createElement('div');
    el.className = 'addr-card selectable' + (i===selectedCheckoutAddrIndex ? ' selected' : '');
    el.dataset.pickAddr = i;
    el.innerHTML = `
      <div class="addr-radio"></div>
      <h4>${escapeHtml(a.name)} <span class="tag${a.isDefault?' default-tag':''}">${a.isDefault?'Default':a.tag}</span></h4>
      <p>${escapeHtml(a.line)}<br>${escapeHtml(a.city)} — ${escapeHtml(a.pin)}<br>${escapeHtml(a.phone)}</p>`;
    list.appendChild(el);
  });
}
$('#checkoutAddrList').addEventListener('click', e=>{
  const card = e.target.closest('[data-pick-addr]');
  if(!card) return;
  selectedCheckoutAddrIndex = +card.dataset.pickAddr;
  renderCheckoutAddrList();
});
$('#checkoutAddNew').addEventListener('click', ()=>{
  editingAddrIndex = null;
  $('#addrForm').reset();
  $('#addrModalTitle').textContent = 'Add Address';
  $('#checkoutAddrModal').classList.remove('open');
  $('#addrModal').classList.add('open');
});
$('#checkoutAddrContinue').addEventListener('click', async ()=>{
  if(selectedCheckoutAddrIndex===null || !ADDRESSES.length){ toast('Please select a delivery address'); return; }
  if(!await persistDemoState())return;
  openCheckoutPayment();
});
function openCheckoutPayment(){
  const a = ADDRESSES[selectedCheckoutAddrIndex];
  $('#paySummaryAddr').textContent = a ? `${escapeHtml(a.line)}, ${escapeHtml(a.city)} — ${escapeHtml(a.pin)}` : '';
  const totals = getCartTotals();
  const tax = totals.items.reduce((sum,i)=>sum+Math.round(i.lineTotal*0.05),0);
  $('#paySummaryTotal').textContent = fmt(totals.sub+tax);
  renderPaymentMethods();
  $('#checkoutAddrModal').classList.remove('open');
  $('#checkoutPaymentModal').classList.add('open');
}
function renderPaymentMethods(){
  $('#qrPaymentPanel').hidden=selectedPaymentMethod!=='qr';
  $('#placeOrderBtn').textContent=selectedPaymentMethod==='qr'?'Submit Payment & Place Order':'Place Order · Cash on Delivery';
  const list = $('#paymentMethodList'); list.innerHTML='';
  PAYMENT_METHODS.forEach(m=>{
    const el = document.createElement('div');
    el.className = 'pay-method' + (m.key===selectedPaymentMethod ? ' selected' : '');
    el.dataset.pickPay = m.key;
    el.innerHTML = `<div class="pm-ico">${m.ico}</div><div class="pm-body"><h4>${m.name}</h4><p>${m.desc}</p></div>`;
    list.appendChild(el);
  });
}
$('#paymentMethodList').addEventListener('click', e=>{
  const card = e.target.closest('[data-pick-pay]');
  if(!card) return;
  selectedPaymentMethod = card.dataset.pickPay;
  renderPaymentMethods();
});
$('#checkoutBackToAddr').addEventListener('click', ()=>{
  $('#checkoutPaymentModal').classList.remove('open');
  renderCheckoutAddrList();
  $('#checkoutAddrModal').classList.add('open');
});
$('#placeOrderBtn').addEventListener('click', ()=>{
  finalizeOrder();
});
let placingOrder=false;
let checkoutAttempt=null;
async function finalizeOrder(){
 if(placingOrder)return;placingOrder=true;
 $('#placeOrderBtn').disabled=true;
 try{
  if(await saveQueue===false)throw new Error('Your address or cart has not been saved. Return to the address step and retry Continue to Payment.');
  const signature=JSON.stringify({items:Object.values(state.cart).map(i=>({productId:i.product.id,qty:i.qty,size:i.size})),address:ADDRESSES[selectedCheckoutAddrIndex],payment:selectedPaymentMethod});
  if(checkoutAttempt?.signature!==signature)checkoutAttempt={signature,id:crypto.randomUUID()};
  let paymentSlipId;
  if(selectedPaymentMethod==='qr') {
   const file=$('#paymentSlip').files[0];
   if(!file || file.size>5000000 || !['image/png','image/jpeg'].includes(file.type))throw new Error('Choose a PNG or JPEG payment screenshot under 5 MB.');
   const body=new FormData();body.append('file',file);
   const response=await fetch('/api/payment-slips',{method:'POST',body});const uploaded=await response.json();if(!response.ok)throw new Error(uploaded.error||'Upload failed');paymentSlipId=uploaded.id;
  }
  const orders=await api('orders','POST',{catalog:catalogKey,requestId:checkoutAttempt.id,items:Object.values(state.cart).map(i=>({productId:i.product.id,qty:i.qty,size:i.size})),address:ADDRESSES[selectedCheckoutAddrIndex],payment:selectedPaymentMethod,paymentSlipId});
  checkoutAttempt=null;
  $('#paymentSlip').value='';
  for(const o of orders){const p=PRODUCTS.find(p=>p.id===o.productId);if(p)p.stock=Math.max(0,p.stock-o.qty);}
  ORDERS.unshift(...orders);rememberOrders();state.cart={};checkoutFlowActive=false;selectedCheckoutAddrIndex=null;
  updateBadges();closeModals();renderCart();renderOrders();applyMemberProfile();persistDemoState();setView('orders');toast(selectedPaymentMethod==='qr'?'Order placed · Payment pending verification':'Order placed · Cash on Delivery');
 }catch(e){toast(e.message);}finally{placingOrder=false;$('#placeOrderBtn').disabled=false;}
}

function renderCart(){
  const list = $('#cartList'), empty = $('#cartEmpty'), foot = $('#cartFooter');
  const totals = getCartTotals();
  const items = totals.items;
  list.innerHTML='';
  if(items.length===0){ empty.style.display='block'; foot.style.display='none'; return; }
  empty.style.display='none'; foot.style.display='block';
  items.forEach(it=>{
    const el = document.createElement('div');
    el.className='cart-item';
    el.innerHTML = `
      <div class="ci-img"><img src="${it.product.img}" alt=""></div>
      <div class="ci-info">
        <div>
          <div class="ci-title">${it.product.title}</div>
          <div class="ci-meta">Pack: ${escapeHtml(it.size)} · ${escapeHtml(it.product.cat)}</div>
        </div>
        <div class="ci-bottom">
          <div class="qty"><button data-dec="${it.key}">−</button><span>${it.qty}</span><button data-inc="${it.key}">+</button></div>
          <span class="ci-price">${fmt(it.lineTotal)}</span>
        </div>
        <button class="ci-remove" data-rm="${it.key}">Remove</button>
      </div>`;
    list.appendChild(el);
  });
  const tax = totals.items.reduce((sum,i)=>sum+Math.round(i.lineTotal*0.05),0);
  $('#sumSub').textContent = fmt(totals.sub);
  $('#sumTax').textContent = fmt(tax);
  $('#sumTotal').textContent = fmt(totals.sub+tax);
}
$('#cartList').addEventListener('click', e=>{
  const inc = e.target.dataset.inc, dec = e.target.dataset.dec, rm = e.target.dataset.rm;
  if(inc) changeQty(inc, 1);
  if(dec) changeQty(dec, -1);
  if(rm)  removeCart(rm);
});
$('#checkoutBtn').addEventListener('click', ()=>{
  checkoutCart();
});

/* ================= CART MODAL ================= */
function openCart(){ renderCart(); $('#cartModal').classList.add('open'); }
$('#openCart').addEventListener('click', openCart);

/* ================= CLOSE MODALS ================= */
function closeModals(){ $$('.modal').forEach(m=>m.classList.remove('open')); checkoutFlowActive = false; }
document.addEventListener('click', e=>{ if(e.target.closest('[data-close]')) closeModals(); });

/* ================= BACK BUTTON CLOSES MODALS (not the whole app) =================
   Whenever a modal (product view, cart, order detail, etc.) opens, we push a throwaway
   history entry. Pressing the browser/device Back button then just pops that entry —
   which we intercept to close the modal and reveal the previous page, instead of the
   browser navigating away and "hiding" the app. Tapping the ✕/backdrop closes the modal
   the normal way and quietly consumes the same history entry via history.back(). */
let modalHistoryPushed = false;
let consumingPopstate = false;
function anyModalOpen(){ return $$('.modal.open').length > 0; }
function syncModalHistory(){
  const open = anyModalOpen();
  if(open && !modalHistoryPushed){
    modalHistoryPushed = true;
    history.pushState({dvModal:true}, '', location.href);
  } else if(!open && modalHistoryPushed){
    modalHistoryPushed = false;
    if(!consumingPopstate) history.back();
  }
}
window.addEventListener('popstate', ()=>{
  if(anyModalOpen()){
    consumingPopstate = true;
    modalHistoryPushed = false;
    $$('.modal').forEach(m=>m.classList.remove('open'));
    checkoutFlowActive = false;
    consumingPopstate = false;
  }
});
$$('.modal').forEach(m=>{
  new MutationObserver(syncModalHistory).observe(m, {attributes:true, attributeFilter:['class']});
});

/* ================= CATEGORY FILTERS ================= */
function renderFilterBar(){
  const bar = $('#filterBar'); bar.innerHTML='';
  ['All', ...CATEGORIES.map(c=>c.name)].forEach(name=>{
    const cat = CATEGORIES.find(c=>c.name===name);
    const active = state.filters.category===name;
    const b = document.createElement('button');
    b.className = 'chip' + (active?' active':'');
    if(active && cat) b.style.background = cat.color;
    b.textContent = name;
    b.addEventListener('click', ()=>{ state.filters.category = name; renderFilterBar(); renderCategoryGrid(); });
    bar.appendChild(b);
  });
}
function renderCategoryGrid(){
  renderFilterBar();
  let list = PRODUCTS.slice();
  const f = state.filters;
  if(f.category!=='All') list = list.filter(p=>p.cat===f.category);
  list = list.filter(p=>p.price <= f.price);
  if(f.sizes.size) list = list.filter(p=>p.sizes.some(s=>f.sizes.has(s)));
  if(f.colors.size) list = list.filter(p=>p.colors.some(c=>f.colors.has(c)));
  const q = $('#searchInput').value.trim().toLowerCase();
  if(q) list = list.filter(p=>[p.title,p.cat,p.code,p.subCategory,p.weight].some(v=>String(v||'').toLowerCase().includes(q)));
  switch(state.sort){
    case 'lh': list.sort((a,b)=>a.price-b.price); break;
    case 'hl': list.sort((a,b)=>b.price-a.price); break;
    case 'new': list.sort((a,b)=>b.id-a.id); break;
    default:   list.sort((a,b)=>b.rating-a.rating);
  }
  const g = $('#categoryGrid'); g.innerHTML='';
  if(list.length===0){
    g.innerHTML = '<div class="empty"><h3>No matches</h3><p>Try relaxing your filters.</p></div>';
    return;
  }
  const appendGrid = items=>{
    const grid = document.createElement('div'); grid.className='grid';
    items.forEach((p,i)=>grid.appendChild(productCard(p, i*30)));
    return grid;
  };
  if(f.category!=='All'){
    // A single category chip is already selected — that's the separator, no headers needed.
    g.appendChild(appendGrid(list));
    return;
  }
  // "All" — group results by category, showing the top few per group with a "View All" link
  // instead of a raw item count.
  const CAT_PREVIEW_COUNT = 6;
  const groups = CATEGORIES.map(c=>({cat:c, items:list.filter(p=>p.cat===c.name)}))
    .filter(g=>g.items.length);
  const known = new Set(CATEGORIES.map(c=>c.name));
  const leftover = list.filter(p=>!known.has(p.cat));
  if(leftover.length) groups.push({cat:{name:'More', color:'#6C7E70'}, items:leftover});
  groups.forEach(({cat, items})=>{
    const isKnown = known.has(cat.name);
    const section = document.createElement('div');
    section.className = 'cat-group';
    const viewAllBtn = isKnown ? `<button class="cat-group-viewall" data-viewall="${escapeHtml(cat.name)}">View All →</button>` : '';
    section.innerHTML = `<div class="cat-group-head"><span class="cat-group-dot" style="background:${cat.color}"></span><h3 class="serif">${escapeHtml(cat.name)}</h3>${viewAllBtn}</div>`;
    section.appendChild(appendGrid(isKnown ? items.slice(0, CAT_PREVIEW_COUNT) : items));
    g.appendChild(section);
  });
}
$('#categoryGrid').addEventListener('click', e=>{
  const b = e.target.closest('[data-viewall]'); if(!b) return;
  state.filters.category = b.dataset.viewall;
  renderFilterBar();
  renderCategoryGrid();
  $('#scrollArea').scrollTop = 0;
});
$('#toggleFilter').addEventListener('click', ()=>{
  const fp = $('#filterPanel');
  fp.style.display = fp.style.display==='none'?'block':'none';
});
$('#priceRange').addEventListener('input', e=>{
  $('#priceLabel').textContent = e.target.value;
  state.filters.price = +e.target.value;
});
$('#sizeFilter').addEventListener('click', e=>{
  const b = e.target.closest('.size-chip'); if(!b) return;
  b.classList.toggle('active');
  const s = b.dataset.size;
  if(state.filters.sizes.has(s)) state.filters.sizes.delete(s);
  else state.filters.sizes.add(s);
});
$('#colorFilter').addEventListener('click', e=>{
  const b = e.target.closest('.swatch'); if(!b) return;
  b.classList.toggle('active');
  const c = b.dataset.color;
  if(state.filters.colors.has(c)) state.filters.colors.delete(c);
  else state.filters.colors.add(c);
});
$('#applyFilters').addEventListener('click', ()=>{ renderCategoryGrid(); $('#filterPanel').style.display='none'; toast('Filters applied'); });
$('#clearFilters').addEventListener('click', ()=>{
  state.filters = {price:10000, sizes:new Set(), colors:new Set(), category:'All'};
  $('#priceRange').value = 10000; $('#priceLabel').textContent = 10000;
  $$('#sizeFilter .size-chip, #colorFilter .swatch').forEach(x=>x.classList.remove('active'));
  renderCategoryGrid();
});
$('#sortSelect').addEventListener('change', e=>{ state.sort = e.target.value; renderCategoryGrid(); });

/* ================= ORDERS ================= */
function orderFootActions(o, size){
  const sm = size==='sm' ? ' btn-sm' : '';
  const noteSize = size==='sm' ? '11px' : '12.5px';
  if(o.status==='return_requested'){
    return `<span style="flex:1;font-size:${noteSize};color:var(--muted);align-self:center">Return requested — under review</span>`;
  }
  if(o.status==='exchange_requested'){
    return `<span style="flex:1;font-size:${noteSize};color:var(--muted);align-self:center">Exchange requested — under review</span>`;
  }
  if(o.status==='delivered'){
    if(o.product.returnable===false){
      return `<span style="flex:1;font-size:${noteSize};color:var(--muted);align-self:center">Not eligible for return</span><button class="btn btn-primary${sm}" data-reorder="${o.id}">Reorder</button>`;
    }
    if(isWithinReturnWindow(o)){
      const reorderPart = size==='lg' ? `<button class="btn btn-primary" data-reorder="${o.id}">Reorder</button>` : '';
      return `<button class="btn btn-outline${sm}" data-return="${o.id}">Return</button><button class="btn btn-outline${sm}" data-exchange="${o.id}">Exchange</button>${reorderPart}`;
    }
    return `<span style="flex:1;font-size:${noteSize};color:var(--muted);align-self:center">Return & exchange window closed</span><button class="btn btn-primary${sm}" data-reorder="${o.id}">Reorder</button>`;
  }
  if(o.status==='cancelled'){
    return `<button class="btn btn-primary${sm}" data-reorder="${o.id}">Reorder</button>`;
  }
  const cancelPart = o.status==='ordered' && o.product.cancellable!==false
    ? `<button class="btn btn-outline${sm}" data-cancel="${o.id}">Cancel</button>`
    : `<span style="flex:1;font-size:${noteSize};color:var(--muted);align-self:center">This order can no longer be cancelled</span>`;
  return size==='lg' ? `${cancelPart}<button class="btn btn-primary" data-reorder="${o.id}">Reorder</button>` : cancelPart;
}
function orderWindowNoteHtml(o){
  if(o.status!=='delivered' || o.product.returnable===false) return '';
  if(isWithinReturnWindow(o)){
    const ms = returnWindowRemainingMs(o);
    const urgent = ms <= 5*60*1000;
    return `<div class="window-note${urgent?' urgent':''}" data-window-note="${o.id}">Return/Exchange window: ${formatCountdown(ms)} left</div>`;
  }
  return `<div class="window-note" data-window-note="${o.id}">Return/Exchange window closed</div>`;
}
function orderReviewBadgeHtml(o){
  if(o.status!=='delivered') return '';
  if(o.review){
    return `<button class="review-badge reviewed" data-review="${o.id}" title="Edit your review">★ ${o.review.rating}</button>`;
  }
  return `<button class="review-badge" data-review="${o.id}" title="Rate & review">☆</button>`;
}
function renderOrders(){
  const list = $('#orderList'); list.innerHTML='';
  $('#psOrders').textContent = ORDERS.length;
  const psr = $('#psReviews'); if(psr) psr.textContent = ORDERS.filter(o=>o.review).length;
  ORDERS.forEach(o=>{
    const el = document.createElement('div');
    el.className='order-card';
    el.innerHTML = `
      <div class="order-top">
        <div class="order-thumb">
          <img src="${o.product.img}" alt="">
          ${orderReviewBadgeHtml(o)}
        </div>
        <div class="o-info">
          <div>
            <div class="o-title">${o.product.title}</div>
            <div class="o-id">Order #${o.id} · ${o.date}</div>
            <span class="o-status ${o.status}">${STATUS_LABEL[o.status]}</span>
          </div>
          <div class="o-meta"><span>Pack: ${escapeHtml(o.size)} · Qty: ${o.qty}</span><span class="o-price">${fmt(o.product.price*o.qty)}</span></div>
          ${orderWindowNoteHtml(o)}<p>Payment: ${escapeHtml(o.paymentStatus || o.payment)}</p>${(o.history||[]).map(h=>`<p>${escapeHtml(h.at)} · ${escapeHtml(h.narration)}</p>`).join('')} 
        </div>
      </div>
      <div class="order-foot">
        <button class="btn btn-ghost btn-sm" data-track="${o.id}">Track</button>
        ${orderFootActions(o, 'sm')}
      </div>`;
    list.appendChild(el);
  });
  if(ORDERS.length===0){
    list.innerHTML='<div class="empty"><h3>No orders yet</h3><p>Your orders will appear here.</p></div>';
  }
}
/* Keep the return/exchange countdown live and flip actions off the moment the window closes. */
setInterval(()=>{
  if($('#view-orders')?.classList.contains('active') && ORDERS.some(o=>o.status==='delivered' && o.deliveredAt)){
    renderOrders();
  }
}, 1000);
$('#orderList').addEventListener('click', e=>{
  const card = e.target.closest('.order-card');
  const track = e.target.dataset.track, cancel = e.target.dataset.cancel, ret = e.target.dataset.return, exch = e.target.dataset.exchange, rev = e.target.dataset.review, reo = e.target.dataset.reorder;
  if(track){ const o = ORDERS.find(x=>x.id===track); if(o) openOrderModal(o); return; }
  if(cancel){ openCancelModal(cancel); return; }
  if(ret){ openReturnModal(ret); return; }
  if(exch){ openExchangeModal(exch); return; }
  if(rev){ openReviewModal(rev); return; }
  if(reo){ const o = ORDERS.find(x=>x.id===reo); if(o){ addToCart(o.product, o.size, 1); openCart(); } return; }
  if(card && !e.target.closest('button')){
    const id = card.querySelector('.o-id').textContent.match(/#(\S+)/)[1];
    const o = ORDERS.find(x=>x.id===id); if(o) openOrderModal(o);
  }
});
function openOrderModal(o){
  $('#omMeta').textContent = `ORDER #${o.id} · ${o.date}`;
  $('#omImg').src = o.product.img;
  $('#omTitle').textContent = o.product.title;
  $('#omPrice').textContent = `${fmt(o.product.price*o.qty)} · Size ${o.size} · Qty ${o.qty}`;
  $('#omAddr').textContent = o.address
    ? `${o.address.name}, ${o.address.line}, ${o.address.city} — ${o.address.pin} · ${o.address.phone}${o.payment ? ' · Paid via '+o.payment : ''}`
    : 'Address on file with your account';
  const omNote = $('#omNote');
  if(o.status==='cancelled' && o.cancelReason){
    omNote.textContent = `Cancelled — Reason: ${o.cancelReason}`;
    omNote.style.display = 'block';
  } else if(o.status==='return_requested' && o.returnReason){
    omNote.textContent = `Return reason: ${o.returnReason} · ${o.returnPhotoCount||0} photo${o.returnPhotoCount===1?'':'s'} attached · under review`;
    omNote.style.display = 'block';
  } else if(o.status==='exchange_requested' && o.exchangeReason){
    omNote.textContent = `Exchange reason: ${o.exchangeReason}${o.exchangeToSize ? ' · New pack: '+o.exchangeToSize : ''} · under review`;
    omNote.style.display = 'block';
  } else if(o.status==='delivered' && o.product.returnable!==false){
    omNote.textContent = isWithinReturnWindow(o)
      ? `Return/Exchange window: ${formatCountdown(returnWindowRemainingMs(o))} left`
      : 'Return & exchange window closed';
    omNote.style.display = 'block';
  } else {
    omNote.style.display = 'none';
  }
  const tl = $('#omTimeline'); tl.innerHTML='';
  const steps = [
    {key:'ordered',   title:'Order Placed',   desc:`Placed on ${o.date}`},
    {key:'shipped',   title:'Shipped',        desc:o.status==='ordered'?'Preparing for dispatch':'Out for delivery via Deals Vault Express'},
    {key:'delivered', title:'Delivered',      desc:o.status==='delivered'?'Delivered to your door':'Expected in 2-3 days'},
  ];
  const idx = STATUS_FLOW.indexOf(o.status);
  const noProgress = o.status==='cancelled' || o.status==='return_requested';
  steps.forEach((s,i)=>{
    const cls = noProgress ? '' : (i<idx?'done':(i===idx?'active':''));
    const step = document.createElement('div');
    step.className = 'tl-step ' + cls;
    step.innerHTML = `<div class="tl-dot">${cls==='done'?'✓':(i+1)}</div><div class="tl-content"><h5>${s.title}</h5><p>${s.desc}</p></div>`;
    tl.appendChild(step);
  });
  const revSection = $('#omReviewSection'), revBody = $('#omReviewBody');
  if(o.status==='delivered'){
    revSection.style.display = 'block';
    if(o.review){
      revBody.innerHTML = `
        <div class="rc-stars">${starStr(o.review.rating)}</div>
        ${o.review.text ? `<p class="rc-text">${escapeHtml(o.review.text)}</p>` : ''}
        <p class="rc-date">Reviewed on ${o.review.date}${o.review.photoCount ? ' · '+o.review.photoCount+' photo'+(o.review.photoCount===1?'':'s') : ''}</p>
        <button class="rc-edit" data-review="${o.id}">Edit review</button>`;
    } else {
      revBody.innerHTML = `<button class="btn btn-outline" data-review="${o.id}" style="width:100%">★ Rate & Review this product</button>`;
    }
    revBody.querySelectorAll('[data-review]').forEach(b=>b.addEventListener('click', ()=>openReviewModal(o.id)));
  } else {
    revSection.style.display = 'none';
  }
  const ac = $('#omActions'); ac.innerHTML = orderFootActions(o, 'lg');
  ac.querySelectorAll('button').forEach(b=>{
    b.addEventListener('click', ()=>{
      if(b.dataset.cancel){ openCancelModal(o.id); }
      if(b.dataset.return){ openReturnModal(o.id); }
      if(b.dataset.exchange){ openExchangeModal(o.id); }
      if(b.dataset.reorder){ addToCart(o.product, o.size, 1); closeModals(); openCart(); }
    });
  });
  $('#orderModal').classList.add('open');
}

/* ================= CANCEL / RETURN ================= */
const CANCEL_REASONS = ['Ordered by mistake','Found a better price elsewhere','Delivery is taking too long','Changed my mind','Other'];
const RETURN_REASONS = ['Damaged product received','Wrong item delivered','Pack not as expected','Quality not as expected','Other'];
let cancelTargetOrderId = null, selectedCancelReason = null;
let returnTargetOrderId = null, selectedReturnReason = null, returnPhotos = [];

function renderReasonList(container, reasons, selected){
  container.innerHTML='';
  reasons.forEach(r=>{
    const el = document.createElement('div');
    el.className = 'reason-option' + (r===selected ? ' selected' : '');
    el.dataset.reason = r;
    el.innerHTML = `<span class="reason-radio"></span><span>${r}</span>`;
    container.appendChild(el);
  });
}
function openCancelModal(orderId){
  const o = ORDERS.find(x=>x.id===orderId); if(!o) return;
  if(o.product.cancellable===false){ toast('This item is made-to-order and cannot be cancelled'); return; }
  cancelTargetOrderId = orderId;
  selectedCancelReason = null;
  renderReasonList($('#cancelReasonList'), CANCEL_REASONS, null);
  $('#cancelOtherText').style.display='none'; $('#cancelOtherText').value='';
  $('#cancelModal').classList.add('open');
}
$('#cancelReasonList').addEventListener('click', e=>{
  const opt = e.target.closest('.reason-option'); if(!opt) return;
  selectedCancelReason = opt.dataset.reason;
  renderReasonList($('#cancelReasonList'), CANCEL_REASONS, selectedCancelReason);
  $('#cancelOtherText').style.display = selectedCancelReason==='Other' ? 'block' : 'none';
});
$('#confirmCancelBtn').addEventListener('click', ()=>{
  if(!selectedCancelReason){ toast('Please select a reason'); return; }
  const o = ORDERS.find(x=>x.id===cancelTargetOrderId); if(!o) return;
  o.status = 'cancelled';
  o.cancelReason = selectedCancelReason==='Other' ? ($('#cancelOtherText').value.trim() || 'Other') : selectedCancelReason;
  persistDemoState(); closeModals(); renderOrders();
  toast('Order cancelled');
});

function openReturnModal(orderId){
  const o = ORDERS.find(x=>x.id===orderId); if(!o) return;
  if(o.product.returnable===false){ toast('This item is not eligible for return'); return; }
  if(!isWithinReturnWindow(o)){ toast('Return window has closed — returns are only accepted within 30 minutes of delivery'); renderOrders(); return; }
  returnTargetOrderId = orderId;
  selectedReturnReason = null;
  returnPhotos = [];
  renderReasonList($('#returnReasonList'), RETURN_REASONS, null);
  $('#returnPhotoPreview').innerHTML='';
  $('#returnPhotoInput').value='';
  $('#returnModal').classList.add('open');
}
$('#returnReasonList').addEventListener('click', e=>{
  const opt = e.target.closest('.reason-option'); if(!opt) return;
  selectedReturnReason = opt.dataset.reason;
  renderReasonList($('#returnReasonList'), RETURN_REASONS, selectedReturnReason);
});
$('#returnPhotoInput').addEventListener('change', e=>{
  returnPhotos = Array.from(e.target.files || []);
  const prev = $('#returnPhotoPreview'); prev.innerHTML='';
  returnPhotos.forEach(file=>{
    const img = document.createElement('img');
    img.className = 'return-photo-thumb';
    img.src = URL.createObjectURL(file);
    prev.appendChild(img);
  });
});
$('#confirmReturnBtn').addEventListener('click', async ()=>{
  if(!selectedReturnReason){ toast('Please select a reason'); return; }
  if(!returnPhotos.length){ toast('Please upload at least one photo'); return; }
  const o = ORDERS.find(x=>x.id===returnTargetOrderId); if(!o) return;
  if(!isWithinReturnWindow(o)){ toast('Return window has closed — returns are only accepted within 30 minutes of delivery'); closeModals(); renderOrders(); return; }
  if(!await uploadPhotos(o.id,returnPhotos))return;
  o.status = 'return_requested';
  o.returnReason = selectedReturnReason;
  o.returnPhotoCount = returnPhotos.length;
  persistDemoState(); closeModals(); renderOrders();
  toast('Return request submitted');
});

/* ================= EXCHANGE ================= */
const EXCHANGE_REASONS = ['Wrong pack delivered','Wrong item delivered','Defective/damaged item','Want a different pack','Other'];
let exchangeTargetOrderId = null, selectedExchangeReason = null, selectedExchangeSize = null, exchangePhotos = [];

function renderExchangeSizeRow(o){
  const wrap = $('#exchangeSizeWrap'), row = $('#exchangeSizeRow');
  row.innerHTML='';
  const sizes = (o.product.sizes || []).filter(s=>s && s!=='One Size');
  if(sizes.length < 2){ wrap.style.display='none'; selectedExchangeSize = o.size; return; }
  wrap.style.display='block';
  selectedExchangeSize = o.size;
  sizes.forEach(s=>{
    const b = document.createElement('button');
    b.className = 'size-chip' + (s===o.size ? ' active' : '');
    b.type = 'button';
    b.textContent = s;
    b.addEventListener('click', ()=>{
      row.querySelectorAll('.size-chip').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
      selectedExchangeSize = s;
    });
    row.appendChild(b);
  });
}
function openExchangeModal(orderId){
  const o = ORDERS.find(x=>x.id===orderId); if(!o) return;
  if(o.product.returnable===false){ toast('This item is not eligible for exchange'); return; }
  if(!isWithinReturnWindow(o)){ toast('Exchange window has closed — exchanges are only accepted within 30 minutes of delivery'); renderOrders(); return; }
  exchangeTargetOrderId = orderId;
  selectedExchangeReason = null;
  exchangePhotos = [];
  renderReasonList($('#exchangeReasonList'), EXCHANGE_REASONS, null);
  renderExchangeSizeRow(o);
  $('#exchangeWindowNote').textContent = `Exchange window: ${formatCountdown(returnWindowRemainingMs(o))} left`;
  $('#exchangePhotoPreview').innerHTML='';
  $('#exchangePhotoInput').value='';
  $('#exchangeModal').classList.add('open');
}
$('#exchangeReasonList').addEventListener('click', e=>{
  const opt = e.target.closest('.reason-option'); if(!opt) return;
  selectedExchangeReason = opt.dataset.reason;
  renderReasonList($('#exchangeReasonList'), EXCHANGE_REASONS, selectedExchangeReason);
});
$('#exchangePhotoInput').addEventListener('change', e=>{
  exchangePhotos = Array.from(e.target.files || []);
  const prev = $('#exchangePhotoPreview'); prev.innerHTML='';
  exchangePhotos.forEach(file=>{
    const img = document.createElement('img');
    img.className = 'return-photo-thumb';
    img.src = URL.createObjectURL(file);
    prev.appendChild(img);
  });
});
$('#confirmExchangeBtn').addEventListener('click', async ()=>{
  if(!selectedExchangeReason){ toast('Please select a reason'); return; }
  const o = ORDERS.find(x=>x.id===exchangeTargetOrderId); if(!o) return;
  if(!isWithinReturnWindow(o)){ toast('Exchange window has closed — exchanges are only accepted within 30 minutes of delivery'); closeModals(); renderOrders(); return; }
  if(!await uploadPhotos(o.id,exchangePhotos))return;
  o.status = 'exchange_requested';
  o.exchangeReason = selectedExchangeReason;
  o.exchangeToSize = selectedExchangeSize || o.size;
  o.exchangePhotoCount = exchangePhotos.length;
  persistDemoState(); closeModals(); renderOrders();
  toast('Exchange request submitted');
});

/* ================= RATE & REVIEW ================= */
let reviewTargetOrderId = null, selectedReviewRating = 0, reviewPhotos = [];

function renderStarPicker(selected){
  $$('#reviewStarPicker .star-pick').forEach(s=>{
    s.classList.toggle('active', +s.dataset.star <= selected);
  });
}
$('#reviewStarPicker').addEventListener('click', e=>{
  const s = e.target.closest('.star-pick'); if(!s) return;
  selectedReviewRating = +s.dataset.star;
  renderStarPicker(selectedReviewRating);
});
function openReviewModal(orderId){
  const o = ORDERS.find(x=>x.id===orderId); if(!o) return;
  if(o.status!=='delivered'){ toast('You can review a product once it is delivered'); return; }
  reviewTargetOrderId = orderId;
  const existing = o.review;
  selectedReviewRating = existing ? existing.rating : 0;
  reviewPhotos = [];
  $('#reviewModalTitle').textContent = existing ? 'Edit Your Review' : 'Rate & Review';
  $('#reviewProdImg').src = o.product.img;
  $('#reviewProdTitle').textContent = o.product.title;
  renderStarPicker(selectedReviewRating);
  $('#reviewText').value = existing ? (existing.text || '') : '';
  $('#reviewPhotoPreview').innerHTML='';
  $('#reviewPhotoInput').value='';
  $('#confirmReviewBtn').textContent = existing ? 'Update Review' : 'Submit Review';
  $('#reviewModal').classList.add('open');
}
$('#reviewPhotoInput').addEventListener('change', e=>{
  reviewPhotos = Array.from(e.target.files || []);
  const prev = $('#reviewPhotoPreview'); prev.innerHTML='';
  reviewPhotos.forEach(file=>{
    const img = document.createElement('img');
    img.className = 'return-photo-thumb';
    img.src = URL.createObjectURL(file);
    prev.appendChild(img);
  });
});
$('#confirmReviewBtn').addEventListener('click', async ()=>{
  if(!selectedReviewRating){ toast('Please select a star rating'); return; }
  const o = ORDERS.find(x=>x.id===reviewTargetOrderId); if(!o) return;
  if(!await uploadPhotos(o.id,reviewPhotos))return;
  const existingPhotoCount = (o.review && o.review.photoCount) || 0;
  o.review = {
    rating: selectedReviewRating,
    text: $('#reviewText').value.trim(),
    photoCount: reviewPhotos.length || existingPhotoCount,
    date: todayLabel()
  };
  persistDemoState(); closeModals(); renderOrders();
  if($('#orderModal').classList.contains('open')) openOrderModal(o);
  toast('Thanks for your review!');
});
function renderReviews(){
  const list = $('#reviewsList'), empty = $('#reviewsEmpty');
  list.innerHTML='';
  const reviewed = ORDERS.filter(o=>o.review);
  if(!reviewed.length){ empty.style.display='block'; return; }
  empty.style.display='none';
  reviewed.forEach(o=>{
    const el = document.createElement('div');
    el.className = 'review-card';
    el.innerHTML = `
      <img src="${o.product.img}" alt="">
      <div style="flex:1">
        <div class="rc-title">${o.product.title}</div>
        <div class="rc-stars">${starStr(o.review.rating)}</div>
        ${o.review.text ? `<p class="rc-text">${escapeHtml(o.review.text)}</p>` : ''}
        <p class="rc-date">Reviewed on ${o.review.date} · Order #${o.id}</p>
        <button class="rc-edit" data-review="${o.id}">Edit review</button>
      </div>`;
    list.appendChild(el);
  });
}
$('#reviewsList').addEventListener('click', e=>{
  const rev = e.target.dataset.review;
  if(rev) openReviewModal(rev);
});

/* ================= ADDRESSES ================= */
let editingAddrIndex = null;
function renderAddresses(){
  const list = $('#addrList'); list.innerHTML='';
  ADDRESSES.forEach((a,i)=>{
    const el = document.createElement('div');
    el.className='addr-card' + (a.isDefault ? ' default' : '');
    el.innerHTML = `
      <h4>${escapeHtml(a.name)} <span class="tag${a.isDefault?' default-tag':''}">${a.isDefault?'Default':a.tag}</span>${a.isDefault?'':` <span class="tag">${escapeHtml(a.tag)}</span>`}</h4>
      <p>${escapeHtml(a.line)}<br>${escapeHtml(a.city)} — ${escapeHtml(a.pin)}<br>${escapeHtml(a.phone)}</p>
      <div class="addr-actions">
        ${a.isDefault ? '' : `<button class="set-default-btn" data-addr-default="${i}">Set as Default</button>`}
        <button data-addr-edit="${i}">Edit</button><button data-addr-del="${i}">Delete</button>
      </div>`;
    list.appendChild(el);
  });
  if(ADDRESSES.length===0) list.innerHTML='<div class="empty" style="padding:30px"><p>No addresses saved yet.</p></div>';
}
$('#addrList').addEventListener('click', e=>{
  const del = e.target.dataset.addrDel, ed = e.target.dataset.addrEdit, def = e.target.dataset.addrDefault;
  if(del!==undefined){
    const wasDefault = ADDRESSES[+del]?.isDefault;
    ADDRESSES.splice(+del,1);
    if(wasDefault && ADDRESSES.length) ADDRESSES[0].isDefault = true;
    renderAddresses(); persistDemoState(); toast('Address removed');
  }
  if(def!==undefined){
    ADDRESSES.forEach((a,i)=>a.isDefault = (i===+def));
    renderAddresses(); persistDemoState(); toast('Default address updated');
  }
  if(ed!==undefined){
    editingAddrIndex = +ed;
    const a = ADDRESSES[editingAddrIndex];
    const f = $('#addrForm');
    f.name.value=a.name||''; f.phone.value=a.phone||''; f.line.value=a.line||'';
    f.city.value=a.city||''; f.pin.value=a.pin||''; f.tag.value=a.tag||'Home';
    $('#addrModalTitle').textContent = 'Edit Address';
    $('#addrModal').classList.add('open');
  }
});
$('#addAddress').addEventListener('click', ()=>{
  editingAddrIndex = null;
  $('#addrForm').reset();
  $('#addrModalTitle').textContent = 'Add Address';
  $('#addrModal').classList.add('open');
});
let savingAddress=false;
$('#addrForm').addEventListener('submit', async e=>{
  e.preventDefault();
  if(savingAddress)return;
  savingAddress=true;
  try {
  const fd = Object.fromEntries(new FormData(e.target));
  if(editingAddrIndex !== null){
    ADDRESSES[editingAddrIndex] = {...ADDRESSES[editingAddrIndex], ...fd};
  } else {
    ADDRESSES.push({...fd, isDefault: ADDRESSES.length===0});
    editingAddrIndex=ADDRESSES.length-1;
  }
  if(checkoutFlowActive)selectedCheckoutAddrIndex=editingAddrIndex;
  renderAddresses();
  if(!await persistDemoState())return;
  editingAddrIndex = null;
  toast('Address saved'); e.target.reset();
  if(checkoutFlowActive){
    $('#addrModal').classList.remove('open');
    renderCheckoutAddrList();
    $('#checkoutAddrModal').classList.add('open');
  } else {
    closeModals();
  }
  } finally {savingAddress=false;}
});

/* ================= EDIT PROFILE ================= */
$('#openEditProfile').addEventListener('click', ()=>{
  const f = $('#editProfileForm');
  f.name.value = state.member.name || '';
  f.contact.value = state.member.contact || '';
  f.email.value = state.member.email || '';
  f.address.value = state.member.address || '';
  $('#editProfileModal').classList.add('open');
});
$('#editProfileForm').addEventListener('submit', e=>{
  e.preventDefault();
  const fd = new FormData(e.target);
  state.member = {...state.member, ...Object.fromEntries(fd)};
  applyMemberProfile();
  persistDemoState();
  closeModals();
  toast('Profile updated');
});

/* ================= TOGGLES ================= */
document.addEventListener('click', e=>{
  const t = e.target.closest('[data-toggle]');
  if(!t) return;
  if(t.dataset.toggle === 'theme'){ toggleTheme(); return; }
  t.classList.toggle('on');
});

/* ================= THEME (DARK MODE) ================= */
const THEME_KEY = 'dealsvault_theme';
function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  const tg = $('#darkModeToggle');
  if(tg) tg.classList.toggle('on', theme === 'dark');
}
function toggleTheme(){
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  try{ localStorage.setItem(THEME_KEY, next); }catch(e){}
}
function initTheme(){
  let saved = null;
  try{ saved = localStorage.getItem(THEME_KEY); }catch(e){}
  if(!saved) saved = 'light';
  applyTheme(saved);
}

/* ================= SEARCH ================= */
$('#searchInput').addEventListener('input', ()=>{
  if($('#view-category').classList.contains('active')) renderCategoryGrid();
});
$('#searchInput').addEventListener('focus', ()=>setView('category'));

/* ================= COLLECTIONS ================= */
document.addEventListener('click', e=>{
  const c = e.target.closest('[data-collection]');
  if(c){ state.filters.category=c.dataset.collection; setView('category'); }
});

/* ================= HEADER HEIGHT SYNC ================= */
function syncHeaderHeight(){
  const h = document.querySelector('.header');
  if(h) document.documentElement.style.setProperty('--header-h', h.offsetHeight + 'px');
}
window.addEventListener('resize', syncHeaderHeight);
window.addEventListener('orientationchange', syncHeaderHeight);
window.addEventListener('load', syncHeaderHeight);
if(document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

/* ================= INIT ================= */
async function init(){
  initTheme();
  try {
    const [products,catalog]=await Promise.all([api('products'),api('catalog')]);
    catalogKey=catalog.key;replaceArray(PRODUCTS,products);
    const categoryNames={'COSMATIC':'Personal Care','PERSONAL CARE':'Personal Care','HOME CARE':'Home Care','GIRNA':'Healthcare','HEALTH CARE':'Healthcare','FOOD & BEVERGED':'Food & Beverages','FOOD & BEVERAGES':'Food & Beverages'};
    PRODUCTS.forEach(p=>p.cat=categoryNames[p.cat]||p.cat);
    const categories=[...new Set(catalog.categories.map(c=>categoryNames[c.name]||c.name))];
    const categoryImages={
      'Healthcare':'/categories/healthcare.png',
      'Personal Care':'/categories/personal-care.png',
      'Home Care':'/categories/home-care.png',
      'Food & Beverages':'/categories/food-beverages.png'
    };
    replaceArray(CATEGORIES,categories.map(name=>({name,color:'#174D36',img:categoryImages[name]||'/product-placeholder.svg'})));
    $('#sizeFilter').innerHTML=[...new Set(PRODUCTS.flatMap(p=>p.sizes))].map(size=>`<button class="size-chip" data-size="${escapeHtml(size)}">${escapeHtml(size)}</button>`).join('');
    await hydrateDemoState();
  }catch(e){toast(e.message);return;}
  if(!state.loggedIn){try{for(const i of JSON.parse(sessionStorage.getItem(guestBagKey())||'[]')){const p=PRODUCTS.find(p=>p.id===i.productId);if(p && p.sizes.includes(i.size))state.cart[p.id+':'+i.size]={product:p,qty:i.qty,size:i.size};}}catch{}}
  applyMemberProfile();
  renderCats();
  renderGrid('#trendingGrid', PRODUCTS.slice(0,6));
  renderGrid('#recommendGrid', PRODUCTS.slice(6,12));
  renderFeaturedProducts();
  renderFilterBar();
  renderCategoryGrid();
  renderOrders();
  renderAddresses();
  updateBadges();
  initCarousel();
  initCountdown();
  showAuth(false);
  syncHeaderHeight();
}
init();
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement && !e.target.dataset.fallback){e.target.dataset.fallback='true';e.target.src='/product-placeholder.svg';}},true);
$('#continueShopping').addEventListener('click',()=>{pendingCheckout=false;pendingView=null;showAuth(false);});


async function uploadPhotos(orderId,photos){
 try{for(const photo of photos){const body=new FormData();body.append('file',photo);const r=await fetch('/api/orders/'+encodeURIComponent(orderId)+'/photos',{method:'POST',body});if(!r.ok){const d=await r.json();throw new Error(d.error||'Photo upload failed');}}return true;}catch(e){toast(e.message);return false;}
}
