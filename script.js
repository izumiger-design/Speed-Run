// 1. Import Firebase tools (Version 12.11.0)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getFirestore, collection, addDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// 2. Your actual Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDB-2V9kkY53S_bLgQCob0P6DiEV2cEmrE",
  authDomain: "shoestore-bfc47.firebaseapp.com",
  projectId: "shoestore-bfc47",
  storageBucket: "shoestore-bfc47.firebasestorage.app",
  messagingSenderId: "1033185837855",
  appId: "1:1033185837855:web:ce3b410add1859c6c9262a",
  measurementId: "G-EPTF46BXCM"
};

// 3. Initialize Firebase, Auth, and Database
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// --- STORE & CART LOGIC ---

const products = [
    {
        id: 1,
        name: "Aero Glide Pro",
        price: 130.00,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80",
        description: "Lightweight and built for speed."
    },
    {
        id: 2,
        name: "Trail Blazer X",
        price: 150.00,
        image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=400&q=80",
        description: "Maximum grip for off-road trails."
    },
    {
        id: 3,
        name: "Cloud Cushion 5",
        price: 165.00,
        image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=400&q=80",
        description: "Ultimate comfort for marathons."
    }
];

let cart = []; 

// Display Products
function renderProducts() {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = ''; 

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-info">
                <h2>${product.name}</h2>
                <p>${product.description}</p>
                <div class="price">$${product.price.toFixed(2)}</div>
                <button onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Add Item to Cart
window.addToCart = function(productId) {
    const productToAdd = products.find(p => p.id === productId);
    cart.push(productToAdd);
    updateCartUI();
    alert(productToAdd.name + " added to your cart!");
};

// Update Cart Display
function updateCartUI() {
    document.getElementById('cart-count').innerText = cart.length;
    const cartItemsContainer = document.getElementById('cart-items');
    let total = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        cartItemsContainer.innerHTML = ''; 
        cart.forEach((item) => {
            total += item.price;
            cartItemsContainer.innerHTML += `
                <div class="cart-item">
                    <span>${item.name}</span>
                    <span>$${item.price.toFixed(2)}</span>
                </div>
            `;
        });
    }
    document.getElementById('total-price').innerText = total.toFixed(2);
}

// Open/Close Cart
window.toggleCart = function() {
    const modal = document.getElementById('cart-modal');
    if (modal.style.display === "block") {
        modal.style.display = "none";
    } else {
        modal.style.display = "block";
    }
};

// Checkout & Save to Database
window.processCheckout = async function() {
    if (cart.length === 0) {
        alert("Add some shoes to your cart first!");
        return;
    }

    // 1. Verify User is Logged In
    const user = auth.currentUser;
    if (!user) {
        alert("Please Log In or Sign Up to complete your purchase!");
        toggleCart(); 
        return;
    }

    // 2. Grab total price
    const orderTotal = document.getElementById('total-price').innerText;
    alert("Saving order securely...");

    try {
        // 3. Save order to Firebase Firestore
        const docRef = await addDoc(collection(db, "orders"), {
            buyerEmail: user.email,
            itemsBought: cart,
            totalAmount: orderTotal,
            orderDate: new Date().toISOString(),
            status: "Pending Payment"
        });

        // 4. Save total to phone memory for the receipt page
        localStorage.setItem("recentOrderTotal", orderTotal);
        
        // 5. Clear the cart
        cart = [];
        
        // 6. Teleport user to the Confirmation Page
        window.location.href = "https://buy.stripe.com/test_4gMdR9ckgbDd91177s33W00";

    } catch (error) {
        alert("Database Error: " + error.message);
    }
};


// --- AUTHENTICATION LOGIC ---

window.registerNewUser = function() {
    const email = document.getElementById('email-input').value;
    const password = document.getElementById('password-input').value;

    if (email === "" || password === "") {
        alert("Please enter both an email and a password!");
        return;
    }

    createUserWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            alert("Account created! You are now logged in.");
        })
        .catch((error) => {
            alert("Error: " + error.message);
        });
};

window.loginUser = function() {
    const email = document.getElementById('email-input').value;
    const password = document.getElementById('password-input').value;

    if (email === "" || password === "") {
        alert("Please enter both an email and a password!");
        return;
    }

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            alert("Welcome back!");
        })
        .catch((error) => {
            alert("Login Failed: " + error.message);
        });
};

window.logoutUser = function() {
    signOut(auth).then(() => {
        alert("You have been securely logged out.");
    }).catch((error) => {
        alert("Error logging out.");
    });
};

// The Auth Listener (Controls what UI shows)
onAuthStateChanged(auth, (user) => {
    const loginForms = document.getElementById('login-register-forms');
    const loggedInView = document.getElementById('logged-in-view');
    const userGreeting = document.getElementById('user-greeting');

    if (user) {
        // User IS logged in
        loginForms.style.display = 'none';
        loggedInView.style.display = 'block';
        userGreeting.innerText = "Logged in as: " + user.email;
        
        document.getElementById('email-input').value = "";
        document.getElementById('password-input').value = "";
    } else {
        // User is NOT logged in
        loginForms.style.display = 'block';
        loggedInView.style.display = 'none';
    }
});

// Load the store
renderProducts();