// Classic Webstore - app.js (modular, readable)
(function () {
  'use strict';

  /* ---------- Mock Product Data ---------- */
  const PRODUCTS = [
    {
      id: 1,
      name: 'Classic Leather Wallet',
      price: 29.99,
      image: 'Classic Leather Wallet.webp',
      description: 'Handcrafted leather wallet with multiple card slots and coin pouch.',
      category: 'accessories',
    },
    {
      id: 2,
      name: 'Canvas Backpack',
      price: 59.5,
      image: 'Canvas Backpack.webp',
      description: 'Durable canvas backpack with roomy compartments for everyday use.',
      category: 'bags',
    },
    {
      id: 3,
      name: 'Everyday Sneakers',
      price: 79.0,
      image: 'Everyday Sneakers.webp',
      description: 'Comfortable and stylish sneakers for daily wear.',
      category: 'footwear',
    },
    {
      id: 4,
      name: 'Minimal T-Shirt',
      price: 19.99,
      image: 'Minimal T-Shirt.jpg',
      description: 'Soft cotton tee with a clean, minimal design.',
      category: 'apparel',
    },
    {
      id: 5,
      name: 'Ceramic Mug',
      price: 12.0,
      image: 'Ceramic Mug.jpg',
      description: 'Microwave-safe ceramic mug for your morning brew.',
      category: 'home',
    },
    {
      id: 6,
      name: 'Polarized Sunglasses',
      price: 49.99,
      image: 'Polarized Sunglasses.webp',
      description: 'UV-protective polarized sunglasses with a lightweight frame.',
      category: 'accessories',
    },
    {
      id: 7,
      name: 'Leather Belt',
      price: 34.5,
      image: 'Leather Belt.webp',
      description: 'Genuine leather belt with stainless steel buckle.',
      category: 'accessories',
    },
    {
      id: 8,
      name: 'Insulated Water Bottle',
      price: 22.0,
      image: 'Insulated Water Bottle.webp',
      description: 'Stainless steel insulated bottle keeps drinks cold for 24h.',
      category: 'home',
    },
  ];

  /* ---------- Local storage helpers ---------- */
  const CART_KEY = 'cw_cart_v1';
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }

  /* ---------- Cart operations ---------- */
  function addToCart(productId, qty = 1) {
    const cart = loadCart();
    const key = String(productId);
    cart[key] = (cart[key] || 0) + qty;
    saveCart(cart);
    showCartCount();
  }
  function setQuantity(productId, quantity) {
    const cart = loadCart();
    const key = String(productId);
    if (quantity <= 0) {
      delete cart[key];
    } else {
      cart[key] = quantity;
    }
    saveCart(cart);
    showCartCount();
  }
  function removeFromCart(productId) {
    const cart = loadCart();
    delete cart[String(productId)];
    saveCart(cart);
    showCartCount();
  }

  function getCartItems() {
    const cart = loadCart();
    return Object.keys(cart).map((id) => {
      const product = PRODUCTS.find((p) => p.id === Number(id));
      return {
        product,
        quantity: cart[id],
      };
    });
  }

  /* ---------- Utility ---------- */
  function money(n) {
    return '$' + n.toFixed(2);
  }

  /* ---------- Rendering for Products Page ---------- */
  function renderProductsGrid(root) {
    root.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'grid';

    PRODUCTS.forEach((p) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <a class="product-link" href="product.html?id=${p.id}">
          <div class="product-image" style="background-image: url('${encodeURI(p.image)}')" aria-hidden="true"></div>
        </a>
        <div class="product-body">
          <h3 class="product-title">${p.name}</h3>
          <p class="product-price">${money(p.price)}</p>
          <p class="product-desc">${p.description}</p>
          <div class="product-actions">
            <button class="btn-outline add-to-cart" data-id="${p.id}">Add to Cart</button>
            <a class="btn-link" href="product.html?id=${p.id}">View</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
    });

    root.appendChild(grid);

    // Attach event listeners for add to cart
    root.querySelectorAll('.add-to-cart').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = Number(btn.dataset.id);
        addToCart(id, 1);
        animateAdd(btn);
      });
    });
  }

  function animateAdd(btn) {
    btn.textContent = 'Added ✓';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.disabled = false;
    }, 800);
  }

  /* ---------- Product Detail Page ---------- */
  function renderProductDetail(root, id) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) {
      root.innerHTML = '<p>Product not found.</p>';
      return;
    }
    root.innerHTML = `
      <div class="detail-grid">
        <div class="detail-image" style="background-image: url('${encodeURI(product.image)}')"></div>
        <div class="detail-info">
          <h2>${product.name}</h2>
          <p class="product-price">${money(product.price)}</p>
          <p>${product.description}</p>
          <div class="detail-actions">
            <label class="qty">
              Qty
              <input type="number" min="1" value="1" id="qty-input">
            </label>
            <button id="add-detail" class="btn-primary">Add to Cart</button>
          </div>
        </div>
      </div>
    `;

    root.querySelector('#add-detail').addEventListener('click', () => {
      const qty = Math.max(1, Number(root.querySelector('#qty-input').value) || 1);
      addToCart(product.id, qty);
      root.querySelector('#add-detail').textContent = 'Added ✓';
      setTimeout(() => (root.querySelector('#add-detail').textContent = 'Add to Cart'), 800);
    });
  }

  /* ---------- Cart Page ---------- */
  function renderCart(root) {
    const items = getCartItems();
    root.innerHTML = '';
    if (!items.length) {
      root.innerHTML = '<p>Your cart is empty.</p>';
      const summary = document.getElementById('cart-summary');
      if (summary) summary.innerHTML = '';
      return;
    }

    const list = document.createElement('div');
    list.className = 'cart-list';

    let total = 0;
    items.forEach(({ product, quantity }) => {
      const row = document.createElement('div');
      row.className = 'cart-row';
      const subtotal = product.price * quantity;
      total += subtotal;
      row.innerHTML = `
        <div class="cart-thumb" style="background-image: url('${encodeURI(product.image)}')"></div>
        <div class="cart-info">
          <h4>${product.name}</h4>
          <p class="muted">${money(product.price)} each</p>
        </div>
        <div class="cart-qty">
          <button class="qty-btn" data-id="${product.id}" data-op="-">−</button>
          <input class="qty-input" data-id="${product.id}" value="${quantity}" type="number" min="1">
          <button class="qty-btn" data-id="${product.id}" data-op="+">+</button>
        </div>
        <div class="cart-sub">${money(subtotal)}</div>
        <div class="cart-remove">
          <button class="btn-link remove" data-id="${product.id}">Remove</button>
        </div>
      `;
      list.appendChild(row);
    });

    root.appendChild(list);

    const summary = document.getElementById('cart-summary');
    if (summary) {
      summary.innerHTML = `
        <p><strong>Total:</strong> ${money(total)}</p>
        <a href="checkout.html" class="btn-primary">Proceed to Checkout</a>
      `;
    }

    // Event handlers
    root.querySelectorAll('.qty-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const id = Number(b.dataset.id);
        const op = b.dataset.op;
        const curr = loadCart()[String(id)] || 0;
        const next = op === '+' ? curr + 1 : curr - 1;
        setQuantity(id, next);
        renderCart(document.getElementById('cart-list'));
      });
    });

    root.querySelectorAll('.qty-input').forEach((input) => {
      input.addEventListener('change', () => {
        const id = Number(input.dataset.id);
        const val = Math.max(1, Number(input.value) || 1);
        setQuantity(id, val);
        renderCart(document.getElementById('cart-list'));
      });
    });

    root.querySelectorAll('.remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        removeFromCart(id);
        renderCart(document.getElementById('cart-list'));
      });
    });
  }

  /* ---------- Checkout ---------- */
  function handleCheckoutForm(form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').trim();
      const email = (data.get('email') || '').trim();
      const address = (data.get('address') || '').trim();

      if (!name || !email || !address) {
        showOrderMessage('Please fill all fields.', 'error');
        return;
      }

      // Simulate order placement
      setTimeout(() => {
        localStorage.removeItem(CART_KEY);
        showCartCount();
        showOrderMessage('Order placed successfully! Thank you.');
        form.reset();
      }, 400);
    });
  }

  function showOrderMessage(msg, type = 'success') {
    const el = document.getElementById('order-message');
    if (!el) return;
    el.textContent = msg;
    el.className = 'order-message ' + type;
  }

  /* ---------- Header Cart Count ---------- */
  function showCartCount() {
    const cart = loadCart();
    const count = Object.values(cart).reduce((s, n) => s + Number(n), 0);
    // find or create badge
    document.querySelectorAll('.cart-count').forEach((el) => (el.textContent = count));
  }

  /* ---------- Init on page types ---------- */
  function init() {
    showCartCount();

    // Products page
    const productsGrid = document.getElementById('products-grid');
    if (productsGrid) {
      renderProductsGrid(productsGrid);
    }

    // Product detail page
    const detail = document.getElementById('product-detail');
    if (detail) {
      const params = new URLSearchParams(location.search);
      const id = Number(params.get('id')) || 0;
      renderProductDetail(detail, id);
    }

    // Cart page
    const cartList = document.getElementById('cart-list');
    if (cartList) {
      renderCart(cartList);
    }

    // Checkout
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) handleCheckoutForm(checkoutForm);

    // Add small cart-count badge in header
    const nav = document.querySelector('.h-container nav');
    if (nav && !nav.querySelector('.cart-count')) {
      const span = document.createElement('span');
      span.className = 'cart-count-badge';
      span.innerHTML = 'Cart <span class="cart-count">0</span>';
      span.style.marginLeft = '12px';
      nav.querySelector('.right-end')?.appendChild(span);
      showCartCount();
    }

    // Add delegated handler for add-to-cart buttons inserted after load (safety)
    document.body.addEventListener('click', (e) => {
      const t = e.target;
      if (t.matches && t.matches('.add-to-cart')) {
        const id = Number(t.dataset.id);
        addToCart(id, 1);
        animateAdd(t);
      }
    });
  }

  // Run init on DOMContentLoaded
  document.addEventListener('DOMContentLoaded', init);
})();