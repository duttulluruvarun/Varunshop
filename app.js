/* E-Commerce Portal - frontend-only SPA
   Features:
   - Navigation (Home, Products, Orders, Wishlist, Reviews, Customer Care, About, Contact)
   - Registration & Login with client-side validation and localStorage storage
   - Manage Orders, Wishlist, Reviews, Customer Care messages
   - Reports export (CSV)
*/

/* ======= Storage keys and utilities ======= */
const STORAGE = {
  USERS: 'ec_users_v1',
  SESSION: 'ec_session_v1',
  PRODUCTS: 'ec_products_v1',
  ORDERS: 'ec_orders_v1',
  WISHLIST: 'ec_wishlist_v1',
  REVIEWS: 'ec_reviews_v1',
  MESSAGES: 'ec_messages_v1'
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const create = (t, c) => { const e = document.createElement(t); if(c) e.className = c; return e; };

function safeParse(v){ try { return JSON.parse(v||'null') } catch(e){ return null } }

/* ======= Seed some sample products if none exist ======= */
function seedProducts(){
  if(!localStorage.getItem(STORAGE.PRODUCTS)){
    const sample = [
      {id:'p1', title:'Wireless Headphones', price:1999, desc:'Comfortable over-ear with long battery'},
      {id:'p2', title:'Smart Watch', price:3499, desc:'Heart-rate monitor and notifications'},
      {id:'p3', title:'Coffee Mug', price:399, desc:'Ceramic mug 350ml'},
      {id:'p4', title:'Laptop Sleeve', price:799, desc:'13-15 inch protective sleeve'},
      {id:'p5', title:'Bluetooth Speaker', price:1299, desc:'Portable speaker with big sound'}
    ];
    localStorage.setItem(STORAGE.PRODUCTS, JSON.stringify(sample));
  }
}

/* ======= Auth helpers ======= */
function getUsers(){ return safeParse(localStorage.getItem(STORAGE.USERS)) || []; }
function saveUsers(u){ localStorage.setItem(STORAGE.USERS, JSON.stringify(u)); }
function getSession(){ return safeParse(localStorage.getItem(STORAGE.SESSION)); }
function setSession(sess){ localStorage.setItem(STORAGE.SESSION, JSON.stringify(sess)); }
function clearSession(){ localStorage.removeItem(STORAGE.SESSION); }

/* ======= Other storage helpers ======= */
function getProducts(){ return safeParse(localStorage.getItem(STORAGE.PRODUCTS)) || []; }
function getOrders(){ return safeParse(localStorage.getItem(STORAGE.ORDERS)) || []; }
function saveOrders(o){ localStorage.setItem(STORAGE.ORDERS, JSON.stringify(o)); }
function getWishlist(){ return safeParse(localStorage.getItem(STORAGE.WISHLIST)) || []; }
function saveWishlist(w){ localStorage.setItem(STORAGE.WISHLIST, JSON.stringify(w)); }
function getReviews(){ return safeParse(localStorage.getItem(STORAGE.REVIEWS)) || []; }
function saveReviews(r){ localStorage.setItem(STORAGE.REVIEWS, JSON.stringify(r)); }
function getMessages(){ return safeParse(localStorage.getItem(STORAGE.MESSAGES)) || []; }
function saveMessages(m){ localStorage.setItem(STORAGE.MESSAGES, JSON.stringify(m)); }

/* ======= UI Rendering / Router ======= */
const app = $('#app');
const welcomeText = $('#welcomeText');
const btnLogin = $('#btnLogin');
const btnRegister = $('#btnRegister');
const btnLogout = $('#btnLogout');
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');

menuToggle.addEventListener('click', ()=>{
  mainNav.style.display = mainNav.style.display === 'flex' ? 'none' : 'flex';
});

btnLogin.addEventListener('click', ()=> location.hash = '#login');
btnRegister.addEventListener('click', ()=> location.hash = '#register');
btnLogout.addEventListener('click', ()=> {
  clearSession();
  updateAuthUI();
  location.hash = '#home';
});

function updateAuthUI(){
  const sess = getSession();
  if(sess && sess.email){
    welcomeText.textContent = `Hello, ${sess.name || sess.email}`;
    btnLogin.classList.add('hidden');
    btnRegister.classList.add('hidden');
    btnLogout.classList.remove('hidden');
  } else {
    welcomeText.textContent = '';
    btnLogin.classList.remove('hidden');
    btnRegister.classList.remove('hidden');
    btnLogout.classList.add('hidden');
  }
}

/* Simple router */
function router(){
  const hash = (location.hash || '#home').replace('#','');
  const route = hash.split('?')[0];
  if(route === 'home') renderHome();
  else if(route === 'products') renderProducts();
  else if(route === 'orders') renderOrders();
  else if(route === 'wishlist') renderWishlist();
  else if(route === 'reviews') renderReviews();
  else if(route === 'customer-care') renderCustomerCare();
  else if(route === 'about') renderAbout();
  else if(route === 'contact') renderContact();
  else if(route === 'login') renderLogin();
  else if(route === 'register') renderRegister();
  else renderHome();
  updateNavActive();
  updateAuthUI();
}

function updateNavActive(){
  $$('#mainNav a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#home' && !location.hash));
  });
}

/* ======= Pages ======= */

function renderHome(){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `
    <h2>Welcome to Varun's Shop</h2>
    <p class="small">This is a frontend-only demo assignment built with HTML, CSS and JavaScript. Use the navigation to explore products, place orders, add to wishlist, and write reviews. All data is stored locally in your browser (localStorage).</p>
  `;
  app.appendChild(card);

  // show featured products
  const products = getProducts();
  const grid = create('div','products-grid card');
  products.forEach(p => {
    const item = create('div','product');
    item.innerHTML = `<div class="title">${p.title}</div><div class="small">${p.desc}</div><div class="price">₹ ${p.price}</div>`;
    const actions = create('div','flex');
    const btnAdd = create('button'); btnAdd.textContent = 'Add to Cart (Order)'; btnAdd.className='btn-primary';
    btnAdd.addEventListener('click', ()=> quickOrder(p));
    const btnWish = create('button'); btnWish.textContent = 'Wishlist'; btnWish.addEventListener('click', ()=> addToWishlist(p));
    actions.appendChild(btnAdd); actions.appendChild(btnWish);
    item.appendChild(actions);
    grid.appendChild(item);
  });
  app.appendChild(grid);
}

function renderProducts(){
  app.innerHTML = '';
  const header = create('div','card');
  header.innerHTML = `<h2>Products</h2><p class="small">Browse items and add to wishlist or place an order.</p>`;
  app.appendChild(header);

  const products = getProducts();
  const grid = create('div','products-grid');
  products.forEach(p => {
    const item = create('div','product card');
    item.innerHTML = `<div class="title">${p.title}</div><div class="small">${p.desc}</div><div class="price">₹ ${p.price}</div>`;
    const actions = create('div','flex');
    const btnAdd = create('button','btn-primary'); btnAdd.textContent = 'Place Order';
    btnAdd.addEventListener('click', ()=> placeOrderForm(p));
    const btnWish = create('button'); btnWish.textContent = 'Add to Wishlist'; btnWish.addEventListener('click', ()=> addToWishlist(p));
    const btnReview = create('button'); btnReview.textContent = 'Write Review'; btnReview.addEventListener('click', ()=> writeReviewForm(p));
    actions.appendChild(btnAdd); actions.appendChild(btnWish); actions.appendChild(btnReview);
    item.appendChild(actions);
    grid.appendChild(item);
  });
  app.appendChild(grid);
}

function renderOrders(){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Your Orders</h2><p class="small">List of orders placed (localStorage).</p>`;
  app.appendChild(card);

  const orders = getOrders();
  if(orders.length === 0){
    const empty = create('div','card center'); empty.textContent = 'No orders yet. Place some from Products or Home.';
    app.appendChild(empty); return;
  }
  const table = create('table');
  table.innerHTML = `<thead><tr><th>Order ID</th><th>Item</th><th>Price</th><th>Date</th><th>Customer</th><th>Action</th></tr></thead>`;
  const tbody = create('tbody');
  orders.forEach(o => {
    const tr = create('tr');
    tr.innerHTML = `<td>${o.id}</td><td>${o.title}</td><td>₹ ${o.price}</td><td>${new Date(o.date).toLocaleString()}</td><td>${o.customerName||o.email||'Guest'}</td>`;
    const tdAction = create('td');
    const btnCancel = create('button','btn-danger'); btnCancel.textContent = 'Cancel';
    btnCancel.addEventListener('click', ()=> {
      if(confirm('Cancel this order?')){
        const remaining = orders.filter(x=>x.id !== o.id);
        saveOrders(remaining);
        renderOrders();
      }
    });
    tdAction.appendChild(btnCancel);
    tr.appendChild(tdAction);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  app.appendChild(table);
  // export report
  const rep = create('div','card small');
  const btnExport = create('button','btn-primary'); btnExport.textContent = 'Export Orders (CSV)';
  btnExport.addEventListener('click', ()=> exportCSV(orders, 'orders_report.csv'));
  rep.appendChild(btnExport);
  app.appendChild(rep);
}

function renderWishlist(){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Wishlist</h2><p class="small">Items you saved to wishlist.</p>`;
  app.appendChild(card);
  const wishlist = getWishlist();
  if(wishlist.length===0){ app.appendChild(create('div','card center')).textContent='No wishlist items yet.'; return; }
  const table = create('table');
  table.innerHTML = `<thead><tr><th>Item</th><th>Price</th><th>Action</th></tr></thead>`;
  const tbody = create('tbody');
  wishlist.forEach(w => {
    const tr = create('tr');
    tr.innerHTML = `<td>${w.title}</td><td>₹ ${w.price}</td>`;
    const td = create('td');
    const btnOrder = create('button','btn-primary'); btnOrder.textContent='Place Order';
    btnOrder.addEventListener('click', ()=> placeOrderForm(w));
    const btnRemove = create('button'); btnRemove.textContent='Remove'; btnRemove.addEventListener('click', ()=> {
      const remaining = wishlist.filter(x=>x.id !== w.id);
      saveWishlist(remaining);
      renderWishlist();
    });
    td.appendChild(btnOrder); td.appendChild(btnRemove);
    tr.appendChild(td);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  app.appendChild(table);
}

function renderReviews(){
  app.innerHTML='';
  const card = create('div','card');
  card.innerHTML = `<h2>Comments & Reviews</h2><p class="small">All reviews by users.</p>`;
  app.appendChild(card);
  const reviews = getReviews();
  if(reviews.length===0){ app.appendChild(create('div','card center')).textContent='No reviews yet.'; return; }
  reviews.forEach(r => {
    const rc = create('div','card');
    rc.innerHTML = `<strong>${r.title}</strong><div class="small">${r.body}</div><div class="kv">By ${r.name || r.email} • ${new Date(r.date).toLocaleString()}</div>`;
    app.appendChild(rc);
  });
}

function renderCustomerCare(){
  app.innerHTML='';
  const card = create('div','card');
  card.innerHTML = `<h2>Customer Care</h2><p class="small">Send a message to customer support. Stored locally.</p>`;
  app.appendChild(card);
  const form = create('form','card');
  form.innerHTML = `
    <label>Name<input type="text" name="name" required></label>
    <label>Email<input type="email" name="email" required></label>
    <label>Message<textarea name="message" rows="4" required></textarea></label>
    <div><button type="submit" class="btn-primary">Send Message</button></div>
    <small class="small">Messages are stored in localStorage for demo purposes.</small>
  `;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const f = new FormData(form);
    const msg = { id: 'm_'+Date.now(), name:f.get('name'), email:f.get('email'), message:f.get('message'), date: Date.now() };
    const messages = getMessages();
    messages.push(msg);
    saveMessages(messages);
    form.reset();
    alert('Message sent. Our team will respond (demo).');
  });
  app.appendChild(form);

  const messages = getMessages();
  if(messages.length){
    const table = create('table');
    table.innerHTML = `<thead><tr><th>Name</th><th>Email</th><th>Message</th><th>Date</th></tr></thead>`;
    const tbody = create('tbody');
    messages.forEach(m => {
      const tr = create('tr');
      tr.innerHTML = `<td>${m.name}</td><td>${m.email}</td><td>${m.message}</td><td>${new Date(m.date).toLocaleString()}</td>`;
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    app.appendChild(table);
  }
}

function renderAbout(){
  app.innerHTML='';
  const card = create('div','card');
  card.innerHTML = `<h2>About Us</h2><p class="small">Varun's MyShop — a demo e-commerce portal built for Assignment 3.</p>`;
  app.appendChild(card);
}

function renderContact(){
  app.innerHTML='';
  const card = create('div','card');
  card.innerHTML = `<h2>Contact Us</h2><p class="small">Email: support@myshop.example (demo)</p>`;
  app.appendChild(card);
}

/* ======= Forms: Register / Login ======= */

function renderRegister(){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Register</h2><p class="small">Create an account (stored in localStorage). Passwords are stored in plain text here only for demo — do not do this in production.</p>`;
  app.appendChild(card);

  const form = create('form','card');
  form.innerHTML = `
    <label>Full name<input type="text" name="name" required></label>
    <label>Email<input type="email" name="email" required></label>
    <label>Password<input type="password" name="password" required></label>
    <label>Confirm Password<input type="password" name="password2" required></label>
    <div><button type="submit" class="btn-primary">Register</button></div>
    <small class="small">Password must be 6+ characters, include letters and numbers.</small>
  `;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(form);
    const name = fd.get('name').trim();
    const email = fd.get('email').trim().toLowerCase();
    const pass = fd.get('password');
    const pass2 = fd.get('password2');

    // validation
    const err = validateRegistration({name,email,password:pass, password2:pass2});
    if(err){ alert('Error: '+err); return; }

    const users = getUsers();
    if(users.find(u=>u.email===email)){ alert('Email already registered. Please login.'); return; }

    users.push({id:'u_'+Date.now(), name, email, password:pass, created:Date.now()});
    saveUsers(users);
    alert('Registration successful. You can now login.');
    location.hash = '#login';
  });
  app.appendChild(form);
}

function validateRegistration({name,email,password,password2}){
  if(!name || name.length < 2) return 'Enter full name (2+ chars)';
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email';
  if(!password || password.length < 6) return 'Password must be at least 6 characters';
  if(!/[0-9]/.test(password) || !/[A-Za-z]/.test(password)) return 'Password should include letters and numbers';
  if(password !== password2) return 'Passwords do not match';
  return null;
}

function renderLogin(){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Login</h2><p class="small">Login with registered email and password.</p>`;
  app.appendChild(card);

  const form = create('form','card');
  form.innerHTML = `
    <label>Email<input type="email" name="email" required></label>
    <label>Password<input type="password" name="password" required></label>
    <div class="flex"><button type="submit" class="btn-primary">Login</button><button type="button" id="guestBtn">Continue as Guest</button></div>
    <small class="small">If you don't have an account, register first.</small>
  `;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(form);
    const email = fd.get('email').trim().toLowerCase();
    const pass = fd.get('password');
    const users = getUsers();
    const user = users.find(u=>u.email===email && u.password===pass);
    if(!user){ alert('Invalid credentials'); return; }
    setSession({email:user.email, name:user.name, id:user.id});
    updateAuthUI();
    location.hash = '#home';
  });
  form.querySelector('#guestBtn').addEventListener('click', ()=>{
    setSession({email: 'guest', name: 'Guest'});
    updateAuthUI();
    location.hash = '#home';
  });
  app.appendChild(form);
}

/* ======= Actions: Orders, Wishlist, Reviews ======= */

function quickOrder(product){
  const sess = getSession();
  const email = sess && sess.email ? sess.email : 'guest';
  const order = { id: 'o_'+Date.now(), productId: product.id, title: product.title, price: product.price, date: Date.now(), email, customerName: sess && sess.name };
  const orders = getOrders();
  orders.push(order);
  saveOrders(orders);
  alert('Order placed: '+product.title);
}

function placeOrderForm(product){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Place Order: ${product.title}</h2>`;
  app.appendChild(card);

  const form = create('form','card');
  form.innerHTML = `
    <label>Full name<input type="text" name="name" required></label>
    <label>Email<input type="email" name="email" required></label>
    <label>Address<textarea name="address" rows="3" required></textarea></label>
    <label>Quantity<select name="qty"><option>1</option><option>2</option><option>3</option></select></label>
    <div><button type="submit" class="btn-primary">Confirm Order</button></div>
  `;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(form);
    const name = fd.get('name').trim();
    const email = fd.get('email').trim().toLowerCase();
    const qty = parseInt(fd.get('qty') || '1', 10);
    if(!name || !email) { alert('Please enter name & email'); return; }
    const order = { id:'o_'+Date.now(), productId: product.id, title: product.title, price: product.price * qty, date: Date.now(), email, customerName: name, qty };
    const orders = getOrders();
    orders.push(order);
    saveOrders(orders);
    alert('Order confirmed. Thank you!');
    location.hash = '#orders';
  });
  app.appendChild(form);
}

function addToWishlist(product){
  const wishlist = getWishlist();
  if(wishlist.find(w=>w.id===product.id)){ alert('Already in wishlist'); return; }
  wishlist.push(product);
  saveWishlist(wishlist);
  alert('Added to wishlist');
}

function writeReviewForm(product){
  app.innerHTML = '';
  const card = create('div','card');
  card.innerHTML = `<h2>Write Review: ${product.title}</h2>`;
  app.appendChild(card);

  const form = create('form','card');
  form.innerHTML = `
    <label>Your name<input type="text" name="name" required></label>
    <label>Title<input type="text" name="title" required></label>
    <label>Review<textarea name="body" rows="4" required></textarea></label>
    <div><button class="btn-primary" type="submit">Submit Review</button></div>
  `;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(form);
    const review = { id:'r_'+Date.now(), productId: product.id, title: fd.get('title'), body: fd.get('body'), name: fd.get('name'), date: Date.now() };
    const reviews = getReviews();
    reviews.push(review);
    saveReviews(reviews);
    alert('Thanks for your review!');
    location.hash = '#reviews';
  });
  app.appendChild(form);
}

/* ======= CSV Export helper ======= */
function exportCSV(data, filename='report.csv'){
  if(!data || !data.length) { alert('No data to export'); return; }
  const keys = Object.keys(data[0]);
  const rows = [keys.join(',')].concat(data.map(r => keys.map(k => `"${String(r[k]||'').replace(/"/g,'""')}"`).join(',')));
  const blob = new Blob([rows.join('\n')], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  a.remove(); URL.revokeObjectURL(url);
}

/* ======= Initialization ======= */
function init(){
  seedProducts();
  updateAuthUI();
  window.addEventListener('hashchange', router);
  router();
  // quick debug: expose some helpers on window
  window.__ec = {getUsers, getProducts, getOrders, getWishlist, getReviews, getMessages, exportCSV};
}

/* run */
init();
