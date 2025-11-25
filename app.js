
    // Authentication is handled centrally in `ecommerece.html` using a JWT-backed auth server.
    // This file will attempt to call the global helpers if present. If not, it will use a minimal fallback.
    const API_BASE = window.AUTH_API_BASE || 'http://localhost:4000';

    async function doLoginLocal(email, password){ if(window.doLogin) return window.doLogin(email, password); throw new Error('Auth helper not available'); }
    async function doRegisterLocal(email, password){ if(window.doRegister) return window.doRegister(email, password); throw new Error('Auth helper not available'); }
    async function doLogoutLocal(){ if(window.doLogout) return window.doLogout(); localStorage.removeItem('ms_token'); localStorage.removeItem('ms_user'); }

function populateCategoryFilter() {
  const select = document.getElementById('categoryFilter');
  const products = getProducts();
  const categories = Array.from(new Set(products.map(p => p.category)));
  select.innerHTML = '<option value="all">All categories</option>' + categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
}
    const LS_PRODUCTS = 'ms_products_v1';
    const LS_ORDERS = 'ms_orders_v1';
    const LS_COUPONS = 'ms_coupons_v1';

    function getProducts(){ return JSON.parse(localStorage.getItem(LS_PRODUCTS) || '[]'); }
    function saveProducts(arr){ localStorage.setItem(LS_PRODUCTS, JSON.stringify(arr)); }
    function getOrders(){ return JSON.parse(localStorage.getItem(LS_ORDERS) || '[]'); }
    function saveOrders(arr){ localStorage.setItem(LS_ORDERS, JSON.stringify(arr)); }
    function getCoupons(){ return JSON.parse(localStorage.getItem(LS_COUPONS) || '[]'); }
    function saveCoupons(arr){ localStorage.setItem(LS_COUPONS, JSON.stringify(arr)); }

    function cartKey(uid){ return `ms_cart_${uid}`; }
    function wishlistKey(uid){ return `ms_wish_${uid}`; }

    function seedIfEmpty(){
      if(getProducts().length === 0){
        const sample = [
          {id: 'p1', name:'Wedge Sandals', category:'Shoes', price:79.99, stock:25, img:'img/Wedge Sandals.png', desc:'Comfortable everyday wear.', rating:4.5, reviews:[]},
          {id: 'p2', name:'Zipup Jumper', category:'Clothing', price:899, stock:40, img:'img/Zipup Jumper.png', desc:'Soft cotton hoodie.', rating:4.2, reviews:[]},
          {id: 'p3', name:'Acer Nitro', category:'Electronics', price:129.99, stock:10, img:'img/Acer Nitro.png', desc:'Noise-cancelling sound.', rating:4.7, reviews:[]},
        ];
        saveProducts(sample);
      }
      if(getCoupons().length===0){ saveCoupons([{code:'WELCOME10',percent:10}]); }
    }

    seedIfEmpty();

    const sections = {
      home: document.getElementById('homeSection'),
      catalog: document.getElementById('catalogSection'),
      cart: document.getElementById('cartSection'),
      checkout: document.getElementById('checkoutSection'),
      account: document.getElementById('accountSection'),
      wishlist: document.getElementById('wishlistSection'),
      admin: document.getElementById('adminSection')
    };

    const authBtn = document.getElementById('authBtn');
    const accountBox = document.getElementById('accountBox');
    const cartCountEl = document.getElementById('cartCount');
    const wishCountEl = document.getElementById('wishCount');

    // navigation
    document.getElementById('btnHome').addEventListener('click',()=>show('home'));
    document.getElementById('btnCatalog').addEventListener('click',()=>show('catalog'));
    document.getElementById('btnCart').addEventListener('click',()=>show('cart'));
    document.getElementById('btnWishlist').addEventListener('click',()=>show('wishlist'));
   

    document.getElementById('searchInput').addEventListener('input',(e)=>{
      const q = e.target.value.toLowerCase(); renderCatalog(q);
    });

    function hideAll(){ Object.values(sections).forEach(s=>s.style.display='none'); }
    function show(which){ hideAll(); if(which==='home') sections.home.style.display='block'; else if(which==='catalog') sections.catalog.style.display='block'; else if(which==='cart') sections.cart.style.display='block'; else if(which==='checkout') sections.checkout.style.display='block'; else if(which==='account') sections.account.style.display='block'; else if(which==='wishlist') sections.wishlist.style.display='block'; else if(which==='admin') sections.admin.style.display='block'; window.scrollTo(0,0); refreshUI(); }

   
    const authModal = document.getElementById('authModalSection');
    const authForm = document.getElementById('authForm');
    const authEmail = document.getElementById('authEmail');
    const authPassword = document.getElementById('authPassword');
    const authModalTitle = document.getElementById('authModalTitle');
    const authSubmitBtn = document.getElementById('authSubmitBtn');
    const toggleAuthMode = document.getElementById('toggleAuthMode');
    const authError = document.getElementById('authError');
    let isLoginMode = true;

    function openAuthModal(loginMode=true){
      isLoginMode = loginMode;
      authModal.classList.add('open');
      authModalTitle.textContent = loginMode ? 'Login' : 'Register';
      authSubmitBtn.textContent = loginMode ? 'Login' : 'Register';
      toggleAuthMode.textContent = loginMode ? "Don't have an account? Register" : "Already have an account? Login";
      authError.textContent = '';
      authEmail.value = '';
      authPassword.value = '';
    }

    authBtn.addEventListener('click', async ()=>{
      const user = currentUser();
      if(user){
        if(confirm('Sign out?')){
          if(window.doLogout && typeof window.doLogout === 'function') await window.doLogout(); else await doLogoutLocal();
        }
      } else {
        openAuthModal(true);
      }
    });

    document.getElementById('closeAuthModal').addEventListener('click',()=>{
      authModal.classList.remove('open');
    });

    toggleAuthMode.addEventListener('click',()=>{
      openAuthModal(!isLoginMode);
    });

    authForm.addEventListener('submit', async function(e){
      e.preventDefault();
      const email = authEmail.value.trim();
      const pass = authPassword.value;
      if(!email || !pass) { authError.textContent = 'Please enter email and password.'; return; }
      try {
        if(isLoginMode){
          await doLoginLocal(email, pass);
          authModal.classList.remove('open');
          alert('Logged in');
        } else {
          await doRegisterLocal(email, pass);
          authModal.classList.remove('open');
          alert('Registered and logged in');
        }
      } catch(e){
        authError.textContent = e.message || 'Authentication failed';
      }
    });

    // Auth state is handled in the single-page app main file (ecommerece.html).
    // Leave this listener out to avoid duplicate onAuthStateChanged handlers.

    function currentUser(){ return JSON.parse(localStorage.getItem('ms_user')||'null'); }


    function openProduct(id) {
      const p = getProducts().find(x => x.id === id);
      if (!p) return;
      const details = document.getElementById('productDetails');
      details.innerHTML = `
        <div style="display:flex;flex-direction:column;align-items:center;">
          <img src="${p.img}" style="width:90%;max-width:320px;height:180px;object-fit:cover;border-radius:12px;margin-bottom:1rem;box-shadow:0 2px 8px #eee;" />
          <h2 style="margin-bottom:.5rem;">${p.name}</h2>
          <div class="small" style="margin-bottom:.3rem;">${p.category} • ₱${p.price.toFixed(2)}</div>
          <div class="small" style="margin-bottom:.3rem;">${renderStars(p.rating)} (${p.rating})</div>
          <p style="margin:1rem 0;text-align:center;">${p.desc}</p>
          <div style="margin-bottom:1rem;width:100%;">${renderReviews(p.reviews)}</div>
          <div style="display:flex;gap:1rem;justify-content:center;margin-bottom:1rem;">
            <button id="modalAddToCartBtn">Add to Cart</button>
            <button id="modalBuyNowBtn" style="background:var(--accent);color:#fff;">Buy Now</button>
            <button id="modalWishBtn" class="ghost" style="font-size:1.3rem;">${getWishlist().includes(p.id) ? '♥' : '♡'}</button>
          </div>
          <form id="reviewForm" style="width:100%;max-width:320px;margin-top:1rem;display:flex;flex-direction:column;gap:.5rem;">
            <h4 style="margin-bottom:.2rem;">Leave a Review</h4>
            <input id="reviewerName" placeholder="Your name" required style="padding:.5rem;border-radius:8px;border:1px solid #e2e8f0;" />
            <select id="reviewerRating" required style="padding:.5rem;border-radius:8px;border:1px solid #e2e8f0;">
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Good</option>
              <option value="3">3 - Average</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Terrible</option>
            </select>
            <textarea id="reviewerText" placeholder="Your review" required style="padding:.5rem;border-radius:8px;border:1px solid #e2e8f0;"></textarea>
            <button type="submit">Submit Review</button>
          </form>
        </div>
      `;
      document.getElementById('productModalSection').classList.add('open');
  
      document.getElementById('modalAddToCartBtn').onclick = function() {
        addToCart(p.id);
      };
     
      document.getElementById('modalBuyNowBtn').onclick = function() {
        addToCart(p.id);
        show('checkout');
        renderCheckout();
        document.getElementById('productModalSection').classList.remove('open');
      };
    
      document.getElementById('modalWishBtn').onclick = function() {
        toggleWish(p.id);
        openProduct(p.id);
      };
      
      document.getElementById('reviewForm').onsubmit = function(e) {
        e.preventDefault();
        const name = document.getElementById('reviewerName').value.trim();
        const rating = parseInt(dotheument.getElementById('reviewerRating').value);
        const text = document.getElementById('reviewerText').value.trim();
        if (!name || !text || !rating) return;
        const products = getProducts();
        const prod = products.find(x => x.id === id);
        if (!prod) return;
        prod.reviews = prod.reviews || [];
        prod.reviews.push({ name, rating, text, date: new Date().toISOString() });
        prod.rating = calcAvgRating(prod.reviews);
        saveProducts(products);
        openProduct(id);
      };
    }
   
    function renderFeatured(){
      const list = document.getElementById('featuredList'); list.innerHTML='';
      const products = getProducts().slice(0,6);
      products.forEach(p=>{
        const el = document.createElement('div'); el.className='card product-card';
        el.innerHTML = `<img src="${p.img}" alt="${p.name}"/>
          <div>
            <div style="display:flex;justify-content:space-between">
              <div>
                <strong>${p.name}</strong>
                <div class="small">${p.category}</div>
                <div class="small">${renderStars(p.rating)} (${p.rating})</div>
              </div>
              <div class="price">₱${p.price.toFixed(2)}</div>
            </div>
          </div>`;
      
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => {
          openProduct(p.id);
        });
        list.appendChild(el);
      });
    }

   
function getCatalogFilterValues() {
  const catalogSection = document.getElementById('catalogSection');
  if (catalogSection && catalogSection.style.display !== 'none') {
    return {
      category: document.getElementById('catalogCategoryFilter').value,
      maxPrice: parseFloat(document.getElementById('catalogPriceRange').value),
      sort: document.getElementById('catalogSortSelect').value
    };
  } else {
    return {
      category: document.getElementById('categoryFilter').value,
      maxPrice: parseFloat(document.getElementById('priceRange').value),
      sort: document.getElementById('sortSelect').value
    };
  }
}

function renderCatalog(q = '') {
  const container = document.getElementById('catalogList'); container.innerHTML = '';
  const { category, maxPrice, sort } = getCatalogFilterValues();
  let products = getProducts().filter(p => {
    let match = true;
    if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) match = false;
    if (category !== 'all' && p.category !== category) match = false;
    if (!isNaN(maxPrice) && maxPrice > 0 && p.price > maxPrice) match = false;
    return match;
  });
  // Sort logic
  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'newest') products.sort((a, b) => b.id.localeCompare(a.id));
  products.forEach(p => {
    const el = document.createElement('div'); el.className = 'card product-card';
    el.innerHTML = `<img src="${p.img}" alt="${p.name}"/>
      <div>
        <div style="display:flex;justify-content:space-between">
          <div>
            <strong>${p.name}</strong>
            <div class="small">${p.category}</div>
            <div class="small">${renderStars(p.rating)} (${p.rating})</div>
          </div>
          <div class="price">₱${p.price.toFixed(2)}</div>
        </div>
        <div style="display:flex;gap:.4rem;margin-top:.6rem">
          <button data-id="${p.id}" class="wishBtn ghost">♥</button>
        </div>
      </div>`;
    el.style.cursor = 'pointer';
    el.addEventListener('click', (e) => {
      if (e.target.classList.contains('wishBtn')) return;
      openProduct(p.id);
    });
    el.querySelector('.wishBtn').addEventListener('click', (e) => {
      toggleWish(p.id);
      e.stopPropagation();
    });
    container.appendChild(el);
  });
}

// Catalog filter event listeners
function setupCatalogFilters() {
  // Populate category filter
  const select = document.getElementById('catalogCategoryFilter');
  const products = getProducts();
  const categories = Array.from(new Set(products.map(p => p.category)));
  select.innerHTML = '<option value="all">All categories</option>' + categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
  // Set initial values
  document.getElementById('catalogCategoryFilter').value = 'all';
  document.getElementById('catalogPriceRange').value = 1000;
  document.getElementById('catalogPriceLabel').textContent = '₱1000';
  document.getElementById('catalogSortSelect').value = 'newest';
  // Event listeners
  document.getElementById('catalogCategoryFilter').addEventListener('change', () => {
    renderCatalog(document.getElementById('searchInput').value.toLowerCase());
  });
  document.getElementById('catalogPriceRange').addEventListener('input', (e) => {
    document.getElementById('catalogPriceLabel').textContent = '₱' + e.target.value;
    renderCatalog(document.getElementById('searchInput').value.toLowerCase());
  });
  document.getElementById('catalogSortSelect').addEventListener('change', () => {
    renderCatalog(document.getElementById('searchInput').value.toLowerCase());
  });
}

// Call setupCatalogFilters on page load
window.addEventListener('DOMContentLoaded', () => {
  setupCatalogFilters();
});
    document.getElementById('closeProductModal').addEventListener('click',()=>document.getElementById('productModalSection').classList.remove('open'));

    // ------------------------
    // Cart management
    // ------------------------
    function getCart(){ const u = currentUser(); const key = cartKey(u?u.uid:'guest'); return JSON.parse(localStorage.getItem(key) || '[]'); }
    function saveCart(arr){ const u = currentUser(); const key = cartKey(u?u.uid:'guest'); localStorage.setItem(key, JSON.stringify(arr)); }

    function addToCart(productId, qty=1){
      const products = getProducts(); const p = products.find(x=>x.id===productId); if(!p){ alert('Product not found'); return; }
      const cart = getCart(); const existing = cart.find(c=>c.id===productId);
      if(existing){ existing.qty += qty; } else { cart.push({id:productId,qty:qty}); }
      saveCart(cart); refreshUI(); alert('Added to cart');
    }

    function renderCart(){
      const list = document.getElementById('cartList'); list.innerHTML='';
      const cart = getCart(); const products = getProducts(); let total=0;
      cart.forEach(item=>{
        const p = products.find(x=>x.id===item.id);
        if(!p) return;
        const el = document.createElement('div'); el.className='card cart-item';
        el.innerHTML = `<img src="${p.img}" style="width:72px;height:72px;object-fit:cover;border-radius:8px"/><div style="flex:1"><strong>${p.name}</strong><div class="small">₱${p.price.toFixed(2)} x ${item.qty}</div></div><div><div class="small">₱${(p.price*item.qty).toFixed(2)}</div><button class="removeBtn" data-id="${p.id}">Remove</button></div>`;
        list.appendChild(el);
        total += p.price * item.qty;
      });
      document.getElementById('cartTotal').textContent = total.toFixed(2);
      list.querySelectorAll('.removeBtn').forEach(b=>b.addEventListener('click',()=>{ removeFromCart(b.dataset.id); }));
    }
    function removeFromCart(id){ const cart = getCart().filter(c=>c.id!==id); saveCart(cart); renderCart(); refreshUI(); }

    document.getElementById('checkoutBtn').addEventListener('click',()=>{ show('checkout'); renderCheckout(); });

    function renderCheckout(){
      const cart = getCart(); const products = getProducts(); let total=0; const summary = document.getElementById('checkoutSummary'); summary.innerHTML='';
      cart.forEach(item=>{ const p = products.find(x=>x.id===item.id); total += p.price * item.qty; summary.innerHTML += `<div class="small">${p.name} x ${item.qty} — ₱${(p.price*item.qty).toFixed(2)}</div>`; });
      summary.innerHTML += `<hr /><div><strong>Subtotal: ₱${total.toFixed(2)}</strong></div>`;
    }

    document.getElementById('placeOrderBtn').addEventListener('click',()=>{
      const user = currentUser(); if(!user){ if(!confirm('You are not logged in. Place order as guest?')) return; }
      const cart = getCart(); if(cart.length===0){ alert('Cart empty'); return; }
      const orders = getOrders();
      const shipping = document.getElementById('shippingOption').value;
      const shipName = document.getElementById('shipName').value || 'Guest';
      const shipAddress = document.getElementById('shipAddress').value || '-';
      const payment = document.getElementById('paymentMethod').value;
      // Apply coupon logic could be inserted here
      const newOrder = { id: 'o'+Date.now(), user: user?user.uid:'guest', email: user?user.email:'guest', items: cart, shipping, shipName, shipAddress, payment, status:'Processing', total: parseFloat(document.getElementById('cartTotal').textContent), createdAt: new Date().toISOString() };
      orders.push(newOrder); saveOrders(orders);
      // clear cart
      saveCart([]);
      alert('Order placed (mock). Order ID: '+newOrder.id);
      show('account'); renderAccount();
    });

    // ------------------------
    // Wishlist
    // ------------------------
    function getWishlist(){ const u = currentUser(); const key = wishlistKey(u?u.uid:'guest'); return JSON.parse(localStorage.getItem(key) || '[]'); }
    function saveWishlist(arr){ const u = currentUser(); const key = wishlistKey(u?u.uid:'guest'); localStorage.setItem(key, JSON.stringify(arr)); }
    function toggleWish(id){ const wl = getWishlist(); const idx = wl.indexOf(id); if(idx===-1) wl.push(id); else wl.splice(idx,1); saveWishlist(wl); refreshUI(); }

    // ------------------------
    // Account & Order History
    // ------------------------

    function renderAccount() {
      const info = document.getElementById('accountInfo');
      const user = currentUser();
      if (!user) {
        info.innerHTML = '<div>Please login to see account details.</div>';
        return;
      }
      let adminInfo = '';
      if (isAdmin()) adminInfo = '<div class="small" style="color:#0b78e3;font-weight:bold">You are an admin.</div>';
      info.innerHTML = `<div class="small">Logged in as <strong>${user.email}</strong></div>${adminInfo}<button id="logoutBtn">Logout</button>`;
      document.getElementById('logoutBtn').addEventListener('click', async () => { if(window.doLogout && typeof window.doLogout === 'function') await window.doLogout(); else await doLogoutLocal(); });

      // Shopee-style order tabs and search
      const orderTabs = document.querySelectorAll('.orderTabBtn');
      let activeStatus = 'all';
      orderTabs.forEach(btn => {
        btn.onclick = function() {
          orderTabs.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          activeStatus = btn.dataset.status;
          renderOrderList();
        };
      });
      document.getElementById('orderSearchInput').oninput = renderOrderList;

      function renderOrderList() {
        const ol = document.getElementById('orderHistory');
        ol.innerHTML = '';
        const searchVal = document.getElementById('orderSearchInput').value.toLowerCase();
        let orders = getOrders().filter(o => o.user === user.uid);
        if (activeStatus !== 'all') orders = orders.filter(o => o.status === activeStatus);
        if (searchVal) {
          orders = orders.filter(o => {
            const products = getProducts();
            const itemNames = o.items.map(i => {
              const prod = products.find(p => p.id === i.id);
              return prod ? prod.name : '';
            }).join(' ');
            return (o.id.toLowerCase().includes(searchVal) || o.email.toLowerCase().includes(searchVal) || itemNames.toLowerCase().includes(searchVal));
          });
        }
        const products = getProducts();
        orders.forEach(o => {
          let cancelBtn = '';
          if (o.status !== 'Shipped' && o.status !== 'Delivered' && o.status !== 'Cancelled') {
            cancelBtn = `<button class='cancelOrderBtn' data-id='${o.id}' style='background:#e00;color:#fff;margin-top:.5rem;'>Cancel Order</button>`;
          }
          let itemsHtml = o.items.map(item => {
            const prod = products.find(x => x.id === item.id);
            if (!prod) return '';
            return `
              <div style='display:flex;align-items:center;margin-bottom:.7rem;'>
                <img src='${prod.img}' style='width:60px;height:60px;object-fit:cover;border-radius:8px;margin-right:1rem;'>
                <div style='flex:1;'>
                  <strong>${prod.name}</strong><br>
                  <span class='small'>Variation: ${prod.category}</span><br>
                  <span class='small'>Qty: ${item.qty}</span>
                </div>
                <div class='price'>₱${(prod.price * item.qty).toFixed(2)}</div>
              </div>
            `;
          }).join('');
          ol.innerHTML += `
            <div class='card' style='margin-bottom:1.2rem;'>
              <div style='display:flex;justify-content:space-between;align-items:center;'>
                <div><strong>Order ID: ${o.id}</strong></div>
                <div style='color:var(--accent);font-weight:bold;'>${o.status}</div>
              </div>
              <div class='small'>Date: ${new Date(o.createdAt).toLocaleString()}</div>
              <div class='small'>Shipping: ${o.shipping}</div>
              <div class='small'>Name: ${o.shipName}</div>
              <div class='small'>Address: ${o.shipAddress}</div>
              <div class='small'>Payment: ${o.payment}</div>
              <div class='small'>Email: ${o.email}</div>
              <hr />
              ${itemsHtml}
              <hr />
              <div style='display:flex;justify-content:space-between;align-items:center;'>
                <div class='small'><b>Order Total: ₱${o.total ? o.total.toFixed(2) : '0.00'}</b></div>
                <div style='display:flex;gap:.7rem;'>
                  ${cancelBtn}
                  <button class='buyAgainBtn' data-id='${o.id}' style='background:var(--accent);color:#fff;'>Buy Again</button>
                  <button class='viewCancelBtn' data-id='${o.id}' style='background:#eee;color:#222;'>View Cancellation Details</button>
                  <button class='contactSellerBtn' data-id='${o.id}' style='background:#ffe3db;color:var(--accent);'>Contact Seller</button>
                </div>
              </div>
            </div>
          `;
        });
        // Attach cancel event
        ol.querySelectorAll('.cancelOrderBtn').forEach(btn => {
          btn.onclick = function() {
            if (!confirm('Cancel this order?')) return;
            const orders = getOrders();
            const ord = orders.find(x => x.id === btn.dataset.id);
            if (ord && ord.status !== 'Shipped' && ord.status !== 'Delivered' && ord.status !== 'Cancelled') {
              ord.status = 'Cancelled';
              saveOrders(orders);
              renderOrderList();
              alert('Order cancelled.');
            }
          };
        });
        // Buy Again, View Cancellation, Contact Seller (mock)
        ol.querySelectorAll('.buyAgainBtn').forEach(btn => {
          btn.onclick = function() { alert('Buy Again (mock)'); };
        });
        ol.querySelectorAll('.viewCancelBtn').forEach(btn => {
          btn.onclick = function() { alert('View Cancellation Details (mock)'); };
        });
        ol.querySelectorAll('.contactSellerBtn').forEach(btn => {
          btn.onclick = function() { alert('Contact Seller (mock)'); };
        });
      }
      // Initial render
      renderOrderList();
    }

    // ------------------------
    // Admin features (simple guard)
    // Admin is identified if currentUser().email equals adminEmail, or you can flag in localStorage
    // ------------------------
    const adminEmail = 'beyyaah_21@gmail.com'; // change to your admin email
    function isAdmin(){ const u = currentUser(); return u && u.email===adminEmail; }

    function renderAdmin(){
      // Attach logout event for admin page button
      const adminLogoutBtn = document.getElementById('adminPageLogoutBtn');
      if (adminLogoutBtn) {
        adminLogoutBtn.onclick = async () => { if(window.doLogout && typeof window.doLogout === 'function') await window.doLogout(); else await doLogoutLocal(); };
      }
      if(!isAdmin()){
        document.getElementById('adminSection').innerHTML = '<div class="container"><div class="card"><h3>Admin</h3><p>You are not authorized to view this page.</p></div></div>';
        return;
      }
      // Tab logic
      function showAdminTab(tab) {
        document.getElementById('adminTabProducts').style.display = tab === 'products' ? 'block' : 'none';
        document.getElementById('adminTabAddProduct').style.display = tab === 'add' ? 'block' : 'none';
        document.getElementById('adminTabOrders').style.display = tab === 'orders' ? 'block' : 'none';
        document.getElementById('adminTabAnalytics').style.display = tab === 'analytics' ? 'block' : 'none';
      }
      // Attach tab events
      document.getElementById('tabAdminProducts').onclick = () => { showAdminTab('products'); };
      document.getElementById('tabAdminAddProduct').onclick = () => { showAdminTab('add'); };
      document.getElementById('tabAdminOrders').onclick = () => { showAdminTab('orders'); };
      document.getElementById('tabAdminAnalytics').onclick = () => { showAdminTab('analytics'); };
      // Default tab
      showAdminTab('products');

      // Products list (styled as user product cards)
      const adminProducts = document.getElementById('adminProducts'); adminProducts.innerHTML='';
      getProducts().forEach(p=>{
        const card = document.createElement('div');
        card.className = 'card product-card';
        card.innerHTML = `
          <img src="${p.img}" alt="${p.name}"/>
          <div>
            <div style="display:flex;justify-content:space-between">
              <div>
                <strong>${p.name}</strong>
                <div class="small">${p.category} • ${p.stock} in stock</div>
              </div>
              <div class="price">₱${p.price.toFixed(2)}</div>
            </div>
            <div style="display:flex;gap:.4rem;margin-top:.6rem">
              <button data-id="${p.id}" class="editP">Edit</button>
              <button data-id="${p.id}" class="delP" style="background:#e00;color:#fff">Delete</button>
            </div>
          </div>
        `;
        adminProducts.appendChild(card);
      });
      adminProducts.querySelectorAll('.editP').forEach(b=>b.addEventListener('click',()=>{
        const id=b.dataset.id;
        const p = getProducts().find(x=>x.id===id);
        if(!p) return;
        showAdminTab('add');
        document.getElementById('pId').value=p.id;
        document.getElementById('pName').value=p.name;
        document.getElementById('pCategory').value=p.category;
        document.getElementById('pPrice').value=p.price;
        document.getElementById('pStock').value=p.stock;
        document.getElementById('pImage').value=p.img;
        document.getElementById('pDesc').value=p.desc;
      }));
      adminProducts.querySelectorAll('.delP').forEach(b=>b.addEventListener('click',()=>{
        if(confirm('Delete product?')){
          const prods = getProducts().filter(x=>x.id!==b.dataset.id);
          saveProducts(prods);
          renderAdmin();
          renderCatalog();
          renderFeatured();
        }
      }));

      // Orders tab
      const adminOrders = document.getElementById('adminOrders'); adminOrders.innerHTML='';
      getOrders().forEach(o=>{
        const d = document.createElement('div');
        d.className='small card';
        d.innerHTML = `<div><strong>${o.id}</strong> • ${o.email} • ₱${o.total} • <select data-id='${o.id}' class='statusSel'><option>Processing</option><option>Shipped</option><option>Delivered</option><option>Cancelled</option></select> <button data-id='${o.id}' class='updBtn'>Update</button></div>`;
        adminOrders.appendChild(d);
        d.querySelector('.statusSel').value = o.status;
        d.querySelector('.updBtn').addEventListener('click',()=>{
          const orders = getOrders();
          const ord = orders.find(x=>x.id===o.id);
          ord.status = d.querySelector('.statusSel').value;
          saveOrders(orders);
          renderAdmin();
        });
      });

      // Analytics tab
      const report = document.getElementById('salesReport');
      const orders = getOrders();
      const totalSales = orders.reduce((s,o)=>s+(o.total||0),0);
      report.innerHTML = `<div class='small'>Orders: ${orders.length} • Total Sales: ₱${totalSales.toFixed(2)}</div>`;

      // Coupons (now in analytics tab)
      const couponList = document.getElementById('couponList');
      couponList.innerHTML='';
      getCoupons().forEach(c=>{
        const el = document.createElement('div');
        el.className='small';
        el.textContent = `${c.code} • ${c.percent}%`;
        couponList.appendChild(el);
      });
    }

    document.getElementById('saveProductBtn').addEventListener('click',()=>{
      if(!isAdmin()){ alert('Not authorized'); return; }
      const id = document.getElementById('pId').value || 'p'+Date.now();
      const name = document.getElementById('pName').value; const cat = document.getElementById('pCategory').value; const price = parseFloat(document.getElementById('pPrice').value)||0; const stock = parseInt(document.getElementById('pStock').value)||0; const img = document.getElementById('pImage').value; const desc = document.getElementById('pDesc').value;
      const prods = getProducts(); const idx = prods.findIndex(x=>x.id===id);
      const payload = {id,name,category:cat,price,stock,img,desc,rating:4,reviews:[]};
  if(idx===-1) prods.push(payload); else prods[idx]=payload; saveProducts(prods); populateCategoryFilter(); renderCatalog(); renderAdmin(); renderFeatured(); alert('Saved');
    });

    document.getElementById('addCouponBtn').addEventListener('click',()=>{
      if(!isAdmin()){ alert('Not authorized'); return; }
      const code = document.getElementById('couponCode').value.trim(); const pct = parseInt(document.getElementById('couponDisc').value)||0;
      if(!code) return alert('Enter code'); const coupons = getCoupons(); coupons.push({code,percent:pct}); saveCoupons(coupons); renderAdmin();
    });

    // ------------------------
    // Utilities & UI refresh
    // --- Ratings & Reviews helpers ---
    function renderStars(rating) {
      rating = Math.round(rating * 2) / 2;
      let stars = '';
      for(let i=1;i<=5;i++) {
        if(rating >= i) stars += '★';
        else if(rating >= i-0.5) stars += '☆';
        else stars += '☆';
      }
      return `<span style='color:#f5b50a;font-size:1.1em'>${stars}</span>`;
    }
    function renderReviews(reviews) {
      if(!reviews || reviews.length===0) return '<div class="small">No reviews yet.</div>';
      return reviews.map(r=>`<div style='margin-bottom:.5rem'><strong>${r.name}</strong> <span class='small'>${renderStars(r.rating)} ${new Date(r.date).toLocaleDateString()}</span><br/><span>${r.text}</span></div>`).join('');
    }
    function calcAvgRating(reviews) {
      if(!reviews || reviews.length===0) return 4.5;
      let sum = reviews.reduce((a,b)=>a+b.rating,0);
      return Math.round((sum/reviews.length)*10)/10;
    }
    // ------------------------
    function refreshUI(){
      renderFeatured(); renderCatalog();
      // counts
      cartCountEl.textContent = getCart().length;
  // Only count wishlist items that exist in products
  const wl = getWishlist();
  const products = getProducts();
  const validWishCount = wl.filter(id => products.some(p => p.id === id)).length;
  wishCountEl.textContent = validWishCount;
      // account
      const u = currentUser(); if(u) accountBox.innerHTML = `<div class="small">${u.email}</div><div class="small">UID: ${u.uid}</div>`; else accountBox.innerHTML = 'Not logged in';
      // auth btn label
      authBtn.textContent = u? 'Logout':'Login';
      // render account and admin if visible
      if(sections.account.style.display!=='none') renderAccount();
      if(sections.admin.style.display!=='none') renderAdmin();
      // wishlist view
      renderWishlist();
      // cart view
      if(sections.cart.style.display!=='none') renderCart();
    }

    function renderWishlist(){ const list = document.getElementById('wishlistList'); list.innerHTML=''; const wl = getWishlist(); const products = getProducts(); wl.forEach(id=>{ const p = products.find(x=>x.id===id); if(!p) return; const el = document.createElement('div'); el.className='card product-card'; el.innerHTML = `<img src="${p.img}"/><div><strong>${p.name}</strong><div class='small'>₱${p.price}</div><div style='margin-top:.6rem'><button class='addBtn' data-id='${p.id}'>Add to Cart</button></div></div>`; list.appendChild(el); }); list.querySelectorAll('.addBtn').forEach(b=>b.addEventListener('click',()=>addToCart(b.dataset.id)));
    }

    // initial show
    // Only show login/register modal until authenticated
    function enforceAuthUI() {
      const user = currentUser();
      if (!user) {
        Object.values(sections).forEach(s => s.style.display = 'none');
        openAuthModal(true);
        document.querySelector('header').style.display = 'none';
        document.querySelector('footer').style.display = 'none';
      } else {
        document.querySelector('header').style.display = '';
        document.querySelector('footer').style.display = '';
        if (isAdmin()) {
          show('admin');
          document.querySelector('.search').style.display = 'none';
          document.querySelector('.nav-actions').style.display = 'none';
          document.getElementById('userSidebar').style.display = 'none';
        } else {
          show('home');
          document.querySelector('.search').style.display = '';
          document.querySelector('.nav-actions').style.display = '';
          document.querySelector('.nav-actions').innerHTML = `
            <button id="btnHome" class="ghost">Home</button>
            <button id="btnCatalog" class="ghost">Catalog</button>
          `;
          document.getElementById('btnHome').onclick = () => show('home');
          document.getElementById('btnCatalog').onclick = () => show('catalog');
          // Show user sidebar and update info
          // Update user info and attach events to buttons inside hero-right card
          const userProfileName = document.getElementById('userProfileName');
          const userAvatar = document.getElementById('userAvatar');
          const sidebarWishCount = document.getElementById('sidebarWishCount');
          const sidebarCartCount = document.getElementById('sidebarCartCount');
          const sidebarWishlistBtn = document.getElementById('sidebarWishlistBtn');
          const sidebarCartBtn = document.getElementById('sidebarCartBtn');
          const sidebarLogoutBtn = document.getElementById('sidebarLogoutBtn');
          const editUserProfileBtn = document.getElementById('editUserProfileBtn');

          if (userProfileName) userProfileName.textContent = user ? user.email : 'User';
          if (userAvatar) userAvatar.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user ? user.email : 'User')}`;
          if (sidebarWishCount) {
            const wl = getWishlist();
            const products = getProducts();
            const validWishCount = wl.filter(id => products.some(p => p.id === id)).length;
            sidebarWishCount.textContent = validWishCount;
          }
          if (sidebarCartCount) sidebarCartCount.textContent = getCart().length;
          if (sidebarWishlistBtn) sidebarWishlistBtn.onclick = () => show('wishlist');
          if (sidebarCartBtn) sidebarCartBtn.onclick = () => show('cart');
            const sidebarOrdersBtn = document.getElementById('sidebarOrdersBtn');
            if (sidebarOrdersBtn) sidebarOrdersBtn.onclick = () => {
              show('account');
              // Switch to My Orders tab if present
              const tabMyOrders = document.getElementById('tabMyOrders');
              if (tabMyOrders) tabMyOrders.click();
            };
          if (sidebarLogoutBtn) sidebarLogoutBtn.onclick = async () => { if(window.doLogout && typeof window.doLogout === 'function') await window.doLogout(); else await doLogoutLocal(); };
          if (editUserProfileBtn) editUserProfileBtn.onclick = () => openEditUserProfileModal();
        }
    // Modal for editing user profile
    function openEditUserProfileModal() {
      let modal = document.getElementById('editUserProfileModal');
      if (!modal) {
        modal = document.createElement('section');
        modal.id = 'editUserProfileModal';
        modal.className = 'modal';
        modal.innerHTML = `
          <div class="panel card" style="max-width:700px;text-align:left;padding:2.2rem 2.2rem;">
            <h2 style="margin-bottom:.2rem;font-size:2rem;font-weight:600;">My Profile</h2>
            <div style="color:#888;margin-bottom:1.2rem;font-size:1.08rem;">Manage and protect your account</div>
            <hr style="border:none;border-top:1px solid #eee;margin-bottom:2.2rem;" />
            <form id="editProfileForm" style="display:grid;grid-template-columns:2fr 1fr;gap:2.5rem;align-items:flex-start;">
              <div>
                <label style="font-weight:500;">Username</label><br>
                <input id="editUsername" type="text" style="width:100%;margin-bottom:.5rem;padding:.9rem 1rem;font-size:1.1rem;border-radius:8px;border:1px solid #e2e8f0;" disabled />
                <div class="small" style="color:#888;margin-bottom:1.2rem;">Username can only be changed once.</div>
                <label style="font-weight:500;">Name</label><br>
                <input id="editName" type="text" style="width:100%;margin-bottom:1.2rem;padding:.9rem 1rem;font-size:1.1rem;border-radius:8px;border:1px solid #e2e8f0;" />
                <label style="font-weight:500;">Email</label><br>
                <input id="editEmail" type="text" style="width:100%;margin-bottom:.2rem;padding:.9rem 1rem;font-size:1.1rem;border-radius:8px;border:1px solid #e2e8f0;" disabled />
                <a href="#" style="color:#1976d2;font-size:.98rem;text-decoration:underline;margin-bottom:1.2rem;display:inline-block;">Change</a>
                <label style="font-weight:500;">Phone Number</label><br>
                <input id="editPhone" type="text" style="width:100%;margin-bottom:.2rem;padding:.9rem 1rem;font-size:1.1rem;border-radius:8px;border:1px solid #e2e8f0;" disabled />
                <a href="#" style="color:#1976d2;font-size:.98rem;text-decoration:underline;margin-bottom:1.2rem;display:inline-block;">Change</a>
                <label style="font-weight:500;">Gender <span title="Why do we ask?" style="color:#888;cursor:help;font-size:1.1em;">&#9432;</span></label><br>
                <input type="radio" name="editGender" value="Male" id="genderMale"><label for="genderMale" style="margin-right:1.2rem;"> Male</label>
                <input type="radio" name="editGender" value="Female" id="genderFemale"><label for="genderFemale" style="margin-right:1.2rem;"> Female</label>
                <input type="radio" name="editGender" value="Other" id="genderOther"><label for="genderOther"> Other</label><br><br>
                <label style="font-weight:500;">Date of birth <span title="Why do we ask?" style="color:#888;cursor:help;font-size:1.1em;">&#9432;</span></label><br>
                <select id="dobDay" style="width:90px;padding:.6rem .7rem;border-radius:8px;border:1px solid #e2e8f0;margin-right:.7rem;"></select>
                <select id="dobMonth" style="width:120px;padding:.6rem .7rem;border-radius:8px;border:1px solid #e2e8f0;margin-right:.7rem;"></select>
                <select id="dobYear" style="width:120px;padding:.6rem .7rem;border-radius:8px;border:1px solid #e2e8f0;"></select>
                <br><br>
                <button id="saveUserProfileBtn" style="background:#f44336;color:#fff;padding:.9rem 2.2rem;margin-top:1.2rem;font-size:1.1rem;border-radius:8px;border:none;">Save</button>
                <button id="closeEditUserProfileModal" class="ghost" style="margin-left:1rem;padding:.9rem 2.2rem;font-size:1.1rem;border-radius:8px;">Cancel</button>
              </div>
              <div style="display:flex;flex-direction:column;align-items:center;">
                <img id="editProfileAvatar" src="https://ui-avatars.com/api/?name=User" style="width:130px;height:130px;border-radius:50%;margin-bottom:1.2rem;background:#f3f6fa;object-fit:cover;border:1px solid #eee;" />
                <button id="selectImageBtn" type="button" style="background:#fff;border:1px solid #e2e8f0;color:#222;padding:.7rem 1.5rem;border-radius:8px;font-size:1.05rem;margin-bottom:.7rem;cursor:pointer;">Select Image</button>
                <input type="file" id="editAvatarInput" accept="image/*" style="display:none;" />
                <span class="small" style="color:#888;margin-top:.7rem;">File size: maximum 1 MB<br>File extension: .JPEG, .PNG</span>
              </div>
            </form>
          </div>
        `;
        document.body.appendChild(modal);
        // Populate day/month/year dropdowns
        const daySel = modal.querySelector('#dobDay');
        for (let d = 1; d <= 31; d++) daySel.innerHTML += `<option value='${d}'>${d}</option>`;
        const monthSel = modal.querySelector('#dobMonth');
        ['Month','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].forEach((m,i) => { if(i) monthSel.innerHTML += `<option value='${i}'>${m}</option>`; else monthSel.innerHTML += `<option value=''>${m}</option>`; });
        const yearSel = modal.querySelector('#dobYear');
        const thisYear = new Date().getFullYear();
        yearSel.innerHTML += `<option value=''>Year</option>`;
        for (let y = thisYear; y >= 1920; y--) yearSel.innerHTML += `<option value='${y}'>${y}</option>`;
      }
      // Fill user data
      const user = currentUser();
      modal.classList.add('open');
      modal.querySelector('#editUsername').value = user ? (user.email.split('@')[0]) : '';
      modal.querySelector('#editName').value = user ? (user.name || user.email.split('@')[0]) : '';
      // Masked email
      modal.querySelector('#editEmail').value = user ? (user.email.replace(/(.{2}).+(@.+)/, '$1****$2')) : '';
      // Masked phone
      modal.querySelector('#editPhone').value = user && user.phone ? (user.phone.replace(/.(?=.{2})/g, '*')) : '*********85';
      // Gender
      if (user && user.gender) {
        modal.querySelectorAll('input[name="editGender"]').forEach(r => { r.checked = (r.value === user.gender); });
      }
      // DOB
      if (user && user.dob) {
        modal.querySelector('#dobDay').value = user.dob.day || '';
        modal.querySelector('#dobMonth').value = user.dob.month || '';
        modal.querySelector('#dobYear').value = user.dob.year || '';
      }
      // Avatar
      modal.querySelector('#editProfileAvatar').src = user && user.avatar ? user.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(user ? user.email : 'User')}`;
      // Avatar upload
      const avatarInput = modal.querySelector('#editAvatarInput');
      const selectImageBtn = modal.querySelector('#selectImageBtn');
      selectImageBtn.onclick = function() {
        avatarInput.click();
      };
      avatarInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file && file.size < 1024*1024) {
          const reader = new FileReader();
          reader.onload = function(ev) {
            modal.querySelector('#editProfileAvatar').src = ev.target.result;
          };
          reader.readAsDataURL(file);
        } else {
          alert('File too large (max 1MB)');
        }
      };
      // Save/cancel
      modal.querySelector('#closeEditUserProfileModal').onclick = () => { modal.classList.remove('open'); };
      modal.querySelector('#saveUserProfileBtn').onclick = function(e) {
        e.preventDefault();
        // Save to localStorage (mock)
        if (user) {
          user.name = modal.querySelector('#editName').value;
          user.gender = modal.querySelector('input[name="editGender"]:checked') ? modal.querySelector('input[name="editGender"]:checked').value : '';
          user.dob = {
            day: modal.querySelector('#dobDay').value,
            month: modal.querySelector('#dobMonth').value,
            year: modal.querySelector('#dobYear').value
          };
          user.avatar = modal.querySelector('#editProfileAvatar').src;
          localStorage.setItem('ms_user', JSON.stringify(user));
          document.getElementById('userProfileName').textContent = user.name;
          document.getElementById('userAvatar').src = user.avatar;
        }
        modal.classList.remove('open');
      };
    }
      }
    }

    // Call enforceAuthUI on page load and on auth state change
    enforceAuthUI();
window.addEventListener('DOMContentLoaded', () => {
  populateCategoryFilter();
  document.getElementById('categoryFilter').value = 'all';
  document.getElementById('priceRange').value = 1000;
  document.getElementById('priceLabel').textContent = '₱1000';
  renderCatalog();
});

// Note: Authentication state is handled centrally in `ecommerece.html` to avoid
// duplicate onAuthStateChanged listeners. This file defers persisting `ms_user`.

    // QuickBuy demo
    document.getElementById('quickBuyBtn').addEventListener('click',()=>{
      const p = getProducts()[0]; addToCart(p.id); show('checkout'); renderCheckout();
    });

    // simple price range filter
    document.getElementById('priceRange').addEventListener('input',(e)=>{
      document.getElementById('priceLabel').textContent = '₱'+e.target.value;
      renderCatalog(document.getElementById('searchInput').value.toLowerCase());
    });
    document.getElementById('categoryFilter').addEventListener('change',()=>{
      renderCatalog(document.getElementById('searchInput').value.toLowerCase());
    });
