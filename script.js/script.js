javascript:script.js:script.js
document.addEventListener('DOMContentLoaded', () => {

    // --- DATABASE (SIMULATED) ---
    // In a real project, this data would come from a server (Java, MySQL).
    const DB = {
        products: [
            { id: 1, name: 'Fresh Apples', price: 150.00, image: 'https://placehold.co/300x300/F87171/FFFFFF?text=Apples', description: 'Crisp and juicy red apples.' },
            { id: 2, name: 'Organic Carrots', price: 80.00, image: 'https://placehold.co/300x300/FB923C/FFFFFF?text=Carrots', description: 'Sweet and crunchy organic carrots.' },
            { id: 3, name: 'Ripe Tomatoes', price: 60.00, image: 'https://placehold.co/300x300/DC2626/FFFFFF?text=Tomatoes', description: 'Plump and juicy tomatoes.' },
            { id 4, name: 'Green Broccoli', price: 120.00, image: 'https://placehold.co/300x300/34D399/FFFFFF?text=Broccoli', description: 'Fresh broccoli florets.' },
            { id: 5, name: 'Farm Eggs (12)', price: 100.00, image: 'https://placehold.co/300x300/FBBF24/FFFFFF?text=Eggs', description: 'A dozen fresh, free-range farm eggs.' },
            { id: 6, name: 'Fresh Spinach', price: 50.00, image: 'https://placehold.co/300x300/10B981/FFFFFF?text=Spinach', description: 'Tender baby spinach leaves.' },
        ],
        users: [
             { name: 'Admin', email: 'admin@agri.com', password: 'password123' }
        ],
        orders: [],
        cart: [],
        currentUser: null
    };

    // --- UI ELEMENTS (Getting references to HTML elements) ---
    const pages = document.querySelectorAll('.page');
    const storePageElements = {
        productList: document.getElementById('product-list'),
        cartButton: document.getElementById('cart-button'),
        cartModal: document.getElementById('cart-modal'),
        closeCartButton: document.getElementById('close-cart-button'),
        cartItemsContainer: document.getElementById('cart-items'),
        cartCount: document.getElementById('cart-count'),
        cartTotal: document.getElementById('cart-total'),
        checkoutButton: document.getElementById('checkout-button'),
        adminLoginLink: document.getElementById('admin-login-link'),
    };
    const authPageElements = {
        loginForm: document.getElementById('login-form'),
        registerForm: document.getElementById('register-form'),
        loginTab: document.getElementById('login-tab'),
        registerTab: document.getElementById('register-tab'),
        guestLink: document.getElementById('guest-link'),
        loginError: document.getElementById('login-error'),
        registerError: document.getElementById('register-error'),
    };
    const adminPageElements = {
        logoutButton: document.getElementById('logout-button'),
        adminNavLinks: document.querySelectorAll('.admin-nav-link'),
        adminViews: document.querySelectorAll('.admin-view'),
        adminViewTitle: document.getElementById('admin-view-title'),
        stats: {
            revenue: document.getElementById('stats-revenue'),
            orders: document.getElementById('stats-orders'),
            agents: document.getElementById('stats-agents'),
            products: document.getElementById('stats-products'),
        },
        recentOrdersList: document.getElementById('recent-orders-list'),
        adminProductList: document.getElementById('admin-product-list'),
        allOrdersList: document.getElementById('all-orders-list'),
    };
    const successMessage = document.getElementById('success-message');

    // --- PAGE ROUTING (Function to switch between pages) ---
    const showPage = (pageId) => {
        pages.forEach(page => {
            page.classList.toggle('active', page.id === pageId);
        });
    };

    // --- NOTIFICATION (Function to show success/error messages) ---
    const showNotification = (message, isError = false) => {
        successMessage.textContent = message;
        successMessage.classList.remove('bg-green-500', 'bg-red-500');
        successMessage.classList.add(isError ? 'bg-red-500' : 'bg-green-500');
        successMessage.classList.remove('opacity-0', '-translate-y-20');
        setTimeout(() => {
            successMessage.classList.add('opacity-0', '-translate-y-20');
        }, 3000);
    };

    // --- AUTHENTICATION LOGIC (Login, Register, Logout) ---
    const handleLogin = (e) => {
        e.preventDefault();
        const email = authPageElements.loginForm['login-email'].value;
        const password = authPageElements.loginForm['login-password'].value;
        const user = DB.users.find(u => u.email === email && u.password === password);
        if (user) {
            DB.currentUser = user;
            authPageElements.loginError.textContent = '';
            authPageElements.loginForm.reset();
            renderAdminDashboard();
            showPage('admin-page');
        } else {
            authPageElements.loginError.textContent = 'Invalid email or password.';
        }
    };
    
    const handleRegister = (e) => {
        e.preventDefault();
        const name = authPageElements.registerForm['register-name'].value;
        const email = authPageElements.registerForm['register-email'].value;
        const password = authPageElements.registerForm['register-password'].value;
        if (DB.users.some(u => u.email === email)) {
            authPageElements.registerError.textContent = 'User with this email already exists.';
            return;
        }
        const newUser = { name, email, password };
        DB.users.push(newUser);
        DB.currentUser = newUser;
        authPageElements.registerError.textContent = '';
        authPageElements.registerForm.reset();
        showNotification('Registration successful!');
        renderAdminDashboard();
        showPage('admin-page');
    };

    const handleLogout = () => {
        DB.currentUser = null;
        showPage('auth-page');
    };

    // --- STORE PAGE LOGIC (Displaying products, cart functions) ---
    const renderProducts = () => {
        storePageElements.productList.innerHTML = '';
        DB.products.forEach(product => {
            const productCard = `
                <div class="bg-white rounded-lg shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                    <img src="${product.image}" alt="${product.name}" class="w-full h-56 object-cover">
                    <div class="p-6">
                        <h3 class="text-xl font-bold text-gray-800 mb-2">${product.name}</h3>
                        <p class="text-gray-600 text-sm mb-4">${product.description}</p>
                        <div class="flex justify-between items-center">
                            <span class="text-2xl font-bold text-green-700">₹${product.price.toFixed(2)}</span>
                            <button class="add-to-cart-btn bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-full transition duration-300" data-id="${product.id}">
                                <i class="fas fa-cart-plus mr-2"></i>Add
                            </button>
                        </div>
                    </div>
                </div>`;
            storePageElements.productList.insertAdjacentHTML('beforeend', productCard);
        });
    };

    const renderCart = () => {
        storePageElements.cartItemsContainer.innerHTML = '';
        if (DB.cart.length === 0) {
            storePageElements.cartItemsContainer.innerHTML = '<p class="text-center text-gray-500">Your cart is empty.</p>';
            storePageElements.checkoutButton.disabled = true;
        } else {
            storePageElements.checkoutButton.disabled = false;
            DB.cart.forEach(item => {
                const cartItemHTML = `
                    <div class="flex items-center justify-between mb-4 pb-4 border-b">
                        <div class="flex items-center flex-grow">
                            <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-md object-cover mr-4">
                            <div>
                                <h4 class="font-bold">${item.name}</h4>
                                <p class="text-gray-500 text-sm">₹${item.price.toFixed(2)} x ${item.quantity}</p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="font-bold">₹${(item.price * item.quantity).toFixed(2)}</p>
                            <button class="remove-from-cart text-red-500 hover:text-red-700 text-sm" data-id="${item.id}">Remove</button>
                        </div>
                    </div>`;
                storePageElements.cartItemsContainer.insertAdjacentHTML('beforeend', cartItemHTML);
            });
        }
        const total = DB.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        storePageElements.cartTotal.textContent = `₹${total.toFixed(2)}`;
        storePageElements.cartCount.textContent = DB.cart.reduce((sum, item) => sum + item.quantity, 0);
    };

    const addToCart = (productId) => {
        const product = DB.products.find(p => p.id === productId);
        const cartItem = DB.cart.find(item => item.id === productId);
        if (cartItem) cartItem.quantity++;
        else DB.cart.push({ ...product, quantity: 1 });
        showNotification(`${product.name} added to cart.`);
        renderCart();
    };

    const removeFromCart = (productId) => {
         DB.cart = DB.cart.filter(item => item.id !== productId);
         renderCart();
    };
    
    const handleCheckout = () => {
        if (DB.cart.length === 0) return;
        const orderTotal = DB.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const newOrder = {
            id: Date.now(),
            date: new Date().toLocaleDateString(),
            items: [...DB.cart],
            total: orderTotal,
            status: 'Processing'
        };
        DB.orders.push(newOrder);
        DB.cart = [];
        renderCart();
        storePageElements.cartModal.classList.add('hidden');
        showNotification('Order placed successfully!');
    };

    // --- ADMIN DASHBOARD LOGIC (Displaying stats, products, orders) ---
    const renderAdminDashboard = () => {
        const totalRevenue = DB.orders.reduce((sum, order) => sum + order.total, 0);
        adminPageElements.stats.revenue.textContent = `₹${totalRevenue.toFixed(2)}`;
        adminPageElements.stats.orders.textContent = DB.orders.length;
        adminPageElements.stats.agents.textContent = DB.users.length;
        adminPageElements.stats.products.textContent = DB.products.length;

        adminPageElements.recentOrdersList.innerHTML = '';
        if(DB.orders.length > 0) {
            DB.orders.slice(-5).reverse().forEach(order => {
                const orderHTML = `
                    <div class="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                            <p class="font-bold">Order #${order.id}</p>
                            <p class="text-sm text-gray-500">${order.items.length} items - ${order.date}</p>
                        </div>
                        <div class="text-right">
                            <p class="font-bold">₹${order.total.toFixed(2)}</p>
                            <span class="text-sm px-2 py-1 bg-yellow-200 text-yellow-800 rounded-full">${order.status}</span>
                        </div>
                    </div>`;
                adminPageElements.recentOrdersList.insertAdjacentHTML('beforeend', orderHTML);
            });
        } else {
             adminPageElements.recentOrdersList.innerHTML = '<p class="text-gray-500">No recent orders.</p>';
        }
    };

    const renderAdminProducts = () => {
        adminPageElements.adminProductList.innerHTML = '';
        DB.products.forEach(p => {
            const row = `
                <tr class="border-b hover:bg-gray-50">
                    <td class="p-3 font-semibold">${p.name}</td>
                    <td class="p-3">
                        <input type="number" value="${p.price.toFixed(2)}" class="price-input w-24 p-1 border rounded" data-id="${p.id}">
                    </td>
                    <td class="p-3">
                        <button class="update-price-btn text-blue-500 hover:underline" data-id="${p.id}">Update</button>
                    </td>
                </tr>`;
            adminPageElements.adminProductList.insertAdjacentHTML('beforeend', row);
        });
    };
    
    const renderAdminOrders = () => {
        adminPageElements.allOrdersList.innerHTML = '';
        if(DB.orders.length > 0) {
             DB.orders.slice().reverse().forEach(order => {
                const orderHTML = `
                    <div class="p-4 bg-gray-50 rounded-lg border mb-3">
                       <div class="flex justify-between items-center mb-2">
                           <p class="font-bold text-lg">Order #${order.id}</p>
                           <span class="font-bold">₹${order.total.toFixed(2)}</span>
                       </div>
                       <p class="text-sm text-gray-500 mb-3">${order.date} - Status: ${order.status}</p>
                       <div>${order.items.map(i => `<p class="text-sm">${i.name} x ${i.quantity}</p>`).join('')}</div>
                    </div>
                `;
                adminPageElements.allOrdersList.insertAdjacentHTML('beforeend', orderHTML);
            });
        } else {
            adminPageElements.allOrdersList.innerHTML = '<p class="text-gray-500">No orders found.</p>';
        }
    };
    
    const handleUpdatePrice = (productId, newPrice) => {
        const product = DB.products.find(p => p.id === productId);
        if(product && !isNaN(newPrice) && newPrice > 0) {
            product.price = newPrice;
            renderAdminProducts();
            renderProducts(); // Update store page as well
            showNotification(`${product.name} price updated.`);
        } else {
            showNotification('Invalid price.', true);
        }
    };

    // --- EVENT LISTENERS (Attaching functions to button clicks, etc.) ---
    // Auth Page
    authPageElements.loginTab.addEventListener('click', () => {
        authPageElements.loginTab.classList.add('active');
        authPageElements.registerTab.classList.remove('active');
        authPageElements.loginForm.classList.remove('hidden');
        authPageElements.registerForm.classList.add('hidden');
    });
    authPageElements.registerTab.addEventListener('click', () => {
        authPageElements.registerTab.classList.add('active');
        authPageElements.loginTab.classList.remove('active');
        authPageElements.registerForm.classList.remove('hidden');
        authPageElements.loginForm.classList.add('hidden');
    });
    authPageElements.loginForm.addEventListener('submit', handleLogin);
    authPageElements.registerForm.addEventListener('submit', handleRegister);
    authPageElements.guestLink.addEventListener('click', () => showPage('store-page'));

    // Store Page
    storePageElements.adminLoginLink.addEventListener('click', () => showPage('auth-page'));
    storePageElements.productList.addEventListener('click', e => {
        const btn = e.target.closest('.add-to-cart-btn');
        if (btn) addToCart(parseInt(btn.dataset.id));
    });
    storePageElements.cartItemsContainer.addEventListener('click', e => {
         const btn = e.target.closest('.remove-from-cart');
         if (btn) removeFromCart(parseInt(btn.dataset.id));
    });
    storePageElements.cartButton.addEventListener('click', () => storePageElements.cartModal.classList.remove('hidden'));
    storePageElements.closeCartButton.addEventListener('click', ()_ => storePageElements.cartModal.classList.add('hidden'));
    storePageElements.checkoutButton.addEventListener('click', handleCheckout);

    // Admin Page
    adminPageElements.logoutButton.addEventListener('click', handleLogout);
    adminPageElements.adminNavLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            adminPageElements.adminNavLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            const targetId = link.dataset.target;
            adminPageElements.adminViews.forEach(view => view.classList.toggle('hidden', view.id !== targetId));
            adminPageElements.adminViewTitle.textContent = link.textContent;
            
            if(targetId === 'dashboard-view') renderAdminDashboard();
            if(targetId === 'products-view') renderAdminProducts();
            if(targetId === 'orders-view') renderAdminOrders();
        });
    });
    adminPageElements.adminProductList.addEventListener('click', e => {
        const btn = e.target.closest('.update-price-btn');
        if (btn) {
            const id = parseInt(btn.dataset.id);
            const input = adminPageElements.adminProductList.querySelector(`.price-input[data-id="${id}"]`);
            const newPrice = parseFloat(input.value);
            handleUpdatePrice(id, newPrice);
        }
    });


    // --- INITIALIZATION (Code that runs when the page first loads) ---
    renderProducts();
    renderCart();
    showPage('auth-page'); // Start on the auth page
});
```eof