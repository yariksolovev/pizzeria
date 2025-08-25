// Переменные для хранения состояния
let pizzas = [];
let cart = JSON.parse(localStorage.getItem('pizzaCart')) || [];
let currentPage = 'home';

// Элементы DOM
const homePage = document.getElementById('home-page');
const cartPage = document.getElementById('cart-page');
const cartButton = document.getElementById('cart-button');
const pizzasContainer = document.getElementById('pizzas-container');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const searchInput = document.getElementById('search-input');
const orderSum = document.getElementById('order-sum');
const orderTotal = document.getElementById('order-total');
const checkoutBtn = document.getElementById('checkout-btn');
const deliveryCost = document.getElementById('delivery-cost');

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', init);

function init() {
    // Загрузка пицц с сервера
    loadPizzas();
    
    // Обновление счетчика корзины
    updateCartCount();
    
    // Настройка обработчиков событий
    setupEventListeners();
    
    // Если в корзине есть товары, обновляем отображение
    if (cart.length > 0) {
        updateOrderSummary();
    }
}

// Настройка обработчиков событий
function setupEventListeners() {
    // Переключение между страницами
    cartButton.addEventListener('click', showCartPage);
    
    // Поиск пицц
    searchInput.addEventListener('input', handleSearch);
    
    // Оформление заказа
    checkoutBtn.addEventListener('click', handleCheckout);
    
    // Обработка кликов по документу (для делегирования событий)
    document.addEventListener('click', handleDocumentClick);
}

// Загрузка пицц с сервера
async function loadPizzas() {
    try {
        // В реальном приложении замените на ваш URL
        const response = await fetch('https://6751b3dbd1983b9597b3eeb7.mockapi.io/pizza/test');
        
        if (!response.ok) {
            throw new Error('Ошибка загрузки данных');
        }
        
        pizzas = await response.json();
        renderPizzas(pizzas);
    } catch (error) {
        console.error('Ошибка:', error);
        pizzasContainer.innerHTML = `
            <div class="loading">
                Ошибка загрузки меню. Пожалуйста, попробуйте позже.
            </div>
        `;
    }
}
// Отображение пицц
function renderPizzas(pizzasToRender) {
    if (pizzasToRender.length === 0) {
        pizzasContainer.innerHTML = '<div class="loading">Пиццы не найдены</div>';
        return;
    }
    
    pizzasContainer.innerHTML = '';
    pizzasToRender.forEach(pizza => {
        const pizzaElement = createPizzaElement(pizza);
        pizzasContainer.appendChild(pizzaElement);
    });
}

// Создание элемента пиццы
function createPizzaElement(pizza) {
    const pizzaCard = document.createElement('div');
    pizzaCard.className = 'pizza-card';
    
    pizzaCard.innerHTML = `
        <div class="pizza-image">
            <img src="${pizza.image}" alt="${pizza.name}">
        </div>
        <div class="pizza-info">
            <h3 class="pizza-title">${pizza.name}</h3>
            <p class="pizza-description">${pizza.description}</p>
            <p class="pizza-price">${pizza.price} ₽</p>
            <button class="add-to-cart" data-id="${pizza.id}">В корзину</button>
        </div>
    `;
    
    return pizzaCard;
}

// Отображение корзины
function renderCart() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">Корзина пуста</div>';
        updateOrderSummary();
        return;
    }
    
    cartItemsContainer.innerHTML = '';
    cart.forEach(item => {
        const pizza = pizzas.find(p => p.id === item.id);
        if (pizza) {
            const cartItem = createCartItemElement(pizza, item.quantity);
            cartItemsContainer.appendChild(cartItem);
        }
    });
    
    updateOrderSummary();
}

// Создание элемента корзины
function createCartItemElement(pizza, quantity) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.dataset.id = pizza.id;
    console.log(pizza.image)
    cartItem.innerHTML = `
        <div class="cart-item-image">
            <img src="${pizza.image}">
        </div>
        <div class="cart-item-info">
            <div class="cart-item-title">${pizza.name}</div>
            <div class="cart-item-price">${pizza.price} ₽</div>
        </div>
        <div class="cart-item-quantity">
            <button class="quantity-btn decrease" data-id="${pizza.id}">-</button>
            <input type="number" class="quantity-input" value="${quantity}" min="1" data-id="${pizza.id}">
            <button class="quantity-btn increase" data-id="${pizza.id}">+</button>
        </div>
        <button class="remove-item" data-id="${pizza.id}">×</button>
    `;
    
    return cartItem;
}
// Обновление суммы заказа
function updateOrderSummary() {
    const sum = cart.reduce((total, item) => {
        const pizza = pizzas.find(p => p.id === item.id);
        return total + (pizza ? pizza.price * item.quantity : 0);
    }, 0);
    
    const delivery = sum > 0 ? 300 : 0;
    const total = sum + delivery;
    
    orderSum.textContent = `${sum} ₽`;
    deliveryCost.textContent = `${delivery} ₽`;
    orderTotal.textContent = `${total} ₽`;
}

// Обновление счетчика корзины
function updateCartCount() {
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Добавление пиццы в корзину
function addToCart(pizzaId) {
    const existingItem = cart.find(item => item.id === pizzaId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: pizzaId,
            quantity: 1
        });
    }
    
    // Сохраняем корзину в localStorage
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
    
    updateCartCount();
    showNotification('Пицца добавлена в корзину!');
    
    // Если мы на странице корзины, обновляем её
    if (currentPage === 'cart') {
        renderCart();
    }
}

// Удаление пиццы из корзины
function removeFromCart(pizzaId) {
    cart = cart.filter(item => item.id !== pizzaId);
    localStorage.setItem('pizzaCart', JSON.stringify(cart));
    
    updateCartCount();
    renderCart();
}

// Изменение количества пиццы в корзине
function updateCartItemQuantity(pizzaId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(pizzaId);
        return;
    }
    
    const item = cart.find(item => item.id === pizzaId);
    if (item) {
        item.quantity = newQuantity;
        localStorage.setItem('pizzaCart', JSON.stringify(cart));
        updateCartCount();
        updateOrderSummary();
    }
}

// Показать страницу корзины
function showCartPage() {
    homePage.classList.remove('active');
    cartPage.classList.add('active');
    currentPage = 'cart';
    renderCart();
    window.scrollTo(0, 0);
}

// Показать главную страницу
function showHomePage() {
    cartPage.classList.remove('active');
    homePage.classList.add('active');
    currentPage = 'home';
    window.scrollTo(0, 0);
}

// Обработка поиска
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    
    if (searchTerm === '') {
        renderPizzas(pizzas);
        return;
    }
    
    const filteredPizzas = pizzas.filter(pizza => 
        pizza.name.toLowerCase().includes(searchTerm)
    );
    
    renderPizzas(filteredPizzas);
}
// Обработка оформления заказа
function handleCheckout() {
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;
    
    
    if (cart.length === 0) {
        alert('Ваша корзина пуста');
        return;
    }
    
    // В реальном приложении здесь будет отправка данных на сервер
    const orderData = {
        customer: { name, phone, address },
        items: cart,
        total: parseInt(orderTotal.textContent)
    };
    
    console.log('Заказ оформлен:', orderData);
    
    // Очистка корзины после заказа
    cart = [];
    localStorage.removeItem('pizzaCart');
    updateCartCount();
    
    // Показать сообщение об успешном заказе
    alert('Ваш заказ успешно оформлен! Ожидайте доставку.');
    
    // Вернуться на главную страницу
    showHomePage();
}

// Обработка кликов по документу
function handleDocumentClick(e) {
    const target = e.target;
    
    // Добавление в корзину
    if (target.classList.contains('add-to-cart')) {
        const pizzaId = parseInt(target.dataset.id);
        addToCart(pizzaId);
    }
    
    // Увеличение количества
    if (target.classList.contains('increase')) {
        const pizzaId = parseInt(target.dataset.id);
        const item = cart.find(item => item.id === pizzaId);
        if (item) {
            updateCartItemQuantity(pizzaId, item.quantity + 1);
            
            // Обновляем значение в поле ввода
            const input = document.querySelector(`.quantity-input[data-id="${pizzaId}"]`);
            if (input) {
                input.value = item.quantity + 1;
            }
        }
    }
    
    // Уменьшение количества
    if (target.classList.contains('decrease')) {
        const pizzaId = parseInt(target.dataset.id);
        const item = cart.find(item => item.id === pizzaId);
        if (item) {
            updateCartItemQuantity(pizzaId, item.quantity - 1);
            
            // Обновляем значение в поле ввода
            const input = document.querySelector(`.quantity-input[data-id="${pizzaId}"]`);
            if (input) {
                input.value = item.quantity - 1;
            }
        }
    }
    
    // Удаление из корзины
    if (target.classList.contains('remove-item')) {
        const pizzaId = parseInt(target.dataset.id);
        removeFromCart(pizzaId);
    }
    
    // Ручное изменение количества
    if (target.classList.contains('quantity-input')) {
        const pizzaId = parseInt(target.dataset.id);
        const newQuantity = parseInt(target.value) || 1;
        updateCartItemQuantity(pizzaId, newQuantity);
    }
    
    // Логотип - переход на главную
    if (target.closest('.logo')) {
        showHomePage();
    }
}

// Показать уведомление
function showNotification(message) {
    // Создаем элемент уведомления, если его нет
    let notification = document.querySelector('.notification');
    if (!notification) {
        notification = document.createElement('div');
        notification.className = 'notification';
        document.body.appendChild(notification);
    }
    
    // Устанавливаем сообщение и показываем уведомление
    notification.textContent = message;
    notification.classList.add('show');
    
    // Скрываем уведомление через 3 секунды
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}
