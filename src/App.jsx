import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Auth from "./Auth";



// PRODUCT CATEGORIES
const categories = [
  { name: "All", emoji: "✨" },
  { name: "Electronics", emoji: "📱" },
  { name: "Fashion", emoji: "👗" },
  { name: "Home", emoji: "🏠" },
  { name: "Beauty", emoji: "💄" }
];

// INDIAN RUPEE FORMAT
const money = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);

function App() {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [detailQuantity, setDetailQuantity] = useState(1);

  const [products, setProducts] = useState([]);
const [productsLoading, setProductsLoading] = useState(true);

useEffect(() => {
  fetch("https://bharatmart-mbtu.onrender.com/api/products")
    .then((response) => {

      if (!response.ok) {
        throw new Error("Products load nahi ho paye");
      }
      return response.json();
    })
    .then((data) => {

      console.log("API RESPONSE:", data);
      const formattedProducts = data.map((product) => ({
        ...product,
        id: product._id,
        productId: product._id,
      }));

      setProducts(formattedProducts);
    })
    .catch((error) => {
      console.error("Products Error:", error);
    })
    .finally(() => {
      setProductsLoading(false);
    });
}, []);

  // SEARCH AND CATEGORY FILTER
 const filteredProducts = products.filter((product) => {
  const matchesCategory =
    category === "All" ||
    product.category?.toLowerCase() === category.toLowerCase();

  const matchesSearch =
    product.name?.toLowerCase().includes(search.toLowerCase());

  return matchesCategory && matchesSearch;
});

  // CART CALCULATIONS
  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  // ADD PRODUCT TO CART
  function addToCart(product) {
    setCart((current) => {
      const existing = current.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  }

  // OPEN PRODUCT DETAILS
  function openProductDetails(product) {
    setSelectedProduct(product);
    setDetailQuantity(1);
  }

  // ADD TO CART AND GO DIRECTLY TO CHECKOUT
  function buyNow(product, quantity) {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...current, { ...product, quantity }];
    });

    setSelectedProduct(null);
    setShowCheckout(true);
  }

  // UPDATE PRODUCT QUANTITY
  function updateQuantity(id, change) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // PLACE DEMO ORDER
  

async function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
}

async function placeOrder(event) {
  event.preventDefault();

  if (cart.length === 0) return;

  const formData = new FormData(event.currentTarget);

  const orderData = {
    customerName: formData.get("customerName"),
    mobile: formData.get("mobile"),
    address: formData.get("address"),
    pincode: formData.get("pincode"),
    paymentMethod: formData.get("paymentMethod"),
    items: cart.map((item) => ({
      productId: item._id,
      quantity: item.quantity,
    })),
  };

  try {
    // COD PAYMENT
    if (orderData.paymentMethod === "cod") {
      const response = await fetch(
        "https://bharatmart-mbtu.onrender.com/api/orders",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(orderData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Order place nahi hua");
      }

      alert("Order successfully placed! Order ID: " + result.order._id);

      setCart([]);
      setShowCheckout(false);
      setShowCart(false);
      setOrderPlaced(true);
      return;
    }

    // UPI PAYMENT
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error("Razorpay checkout load nahi hua. Internet check karo.");
    }

    // Create Razorpay order
    const createResponse = await fetch(
      "https://bharatmart-mbtu.onrender.com/api/payments/create-order",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: orderData.items,
        }),
      }
    );

    const razorpayOrder = await createResponse.json();

    if (!createResponse.ok) {
      throw new Error(razorpayOrder.message || "Payment order create nahi hua");
    }

    const options = {
      key: razorpayOrder.keyId,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "BharatMart",
      description: "BharatMart Shopping Payment",
      order_id: razorpayOrder.orderId,

      prefill: {
        name: orderData.customerName,
        contact: orderData.mobile,
      },

      theme: {
        color: "#2874f0",
      },

      handler: async function (paymentResponse) {
        try {
          // Verify payment and save order
          const verifyResponse = await fetch(
            "https://bharatmart-mbtu.onrender.com/api/payments/verify-payment",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                ...paymentResponse,
                customerName: orderData.customerName,
                mobile: orderData.mobile,
                address: orderData.address,
                pincode: orderData.pincode,
                items: orderData.items,
              }),
            }
          );

          const verifyResult = await verifyResponse.json();

          if (!verifyResponse.ok || !verifyResult.success) {
            throw new Error(
              verifyResult.message || "Payment verification failed"
            );
          }

          alert(
            "Payment successful! Order ID: " +
            verifyResult.order._id
          );

          setCart([]);
          setShowCheckout(false);
          setShowCart(false);
          setOrderPlaced(true);

        } catch (error) {
          console.error("Payment Verification Error:", error);
          alert(error.message || "Payment verification failed");
        }
      },
    };

    const paymentWindow = new window.Razorpay(options);

    paymentWindow.on("payment.failed", function (response) {
      alert(
        response.error.description || "Payment failed. Please try again."
      );
    });

    paymentWindow.open();

  } catch (error) {
    console.error("Order Error:", error);
    alert(error.message || "Something went wrong!");
  }
}

console.log("REACT PRODUCTS:", products.length, products);

console.log(
  "FILTERED PRODUCTS:",
  filteredProducts.length,
  "SEARCH:",
  search,
  "CATEGORY:",
  category
);

console.log("PRODUCTS:", products.length);
console.log("FILTERED:", filteredProducts.length);
console.log("LOADING:", productsLoading);

  return (
    <div className="app">

      {/* TOP BAR */}
      <div className="top-strip">
        🇮🇳 Made for India | Free delivery on orders above ₹999
      </div>



      {/* HEADER */}
      <header className="navbar">

        <a href="#home" className="logo">
          Bharat<span>Mart</span>
        </a>

        <div className="search-box">
          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCategory("All");
            }}
          />
          <span>🔍</span>
        </div>

        <a href="/admin" className="admin-nav-link">
  Admin
</a>
        
        <button
  className="cart-button"
  onClick={() => setShowAuth(true)}
>
  {currentUser ? `Hi, ${currentUser.name}` : "👤 Login"}
</button>

{currentUser && (
  <button
    className="cart-button"
    onClick={() => setCurrentUser(null)}
  >
    Logout
  </button>
)}

        <button
          className="cart-button"
          onClick={() => setShowCart(true)}
        >
          🛒 Cart
          <span className="cart-count">{cartCount}</span>
        </button>

      </header>

      {/* NAVIGATION */}
      <nav className="nav-links">
        <a href="#home">Home</a>
        <a href="#products">Products</a>
        <a href="#categories">Categories</a>
        <a href="#about">About Us</a>
        <a href="#contact">Contact</a>
      </nav>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">

          <div className="hero-content">

            <span className="hero-label">
              THE BIG INDIAN SHOPPING STORE
            </span>

            <h1>
              Shop Smart.
              <br />
              Live Better.
            </h1>

            <p>
              Discover amazing products at affordable prices.
              Your favourite shopping destination is here!
            </p>

            <a href="#products" className="shop-button">
              Shop Now →
            </a>

          </div>

          <div className="hero-art">🛍️</div>

        </section>

        {/* FEATURES */}
        <section className="features">

          <div>
            🚚
            <strong>Free Delivery</strong>
            <small>On orders above ₹999</small>
          </div>

          <div>
            🔒
            <strong>Secure Shopping</strong>
            <small>Safe checkout experience</small>
          </div>

          <div>
            💰
            <strong>Best Prices</strong>
            <small>Affordable products</small>
          </div>

          <div>
            📞
            <strong>Customer Support</strong>
            <small>We're here to help</small>
          </div>

        </section>

        {/* CATEGORIES */}
        <section
          className="categories-section"
          id="categories"
        >

          <div className="section-heading">
            <div>
              <span className="eyebrow">
                EXPLORE COLLECTIONS
              </span>

              <h2>Shop by Category</h2>
            </div>
          </div>

          <div className="category-list">

            {categories.map((item) => (
              <button
                key={item.name}
                className={`category-item ${
                  category === item.name ? "active" : ""
                }`}
                onClick={() => setCategory(item.name)}
              >
                <span>{item.emoji}</span>
                {item.name}
              </button>
            ))}

          </div>

        </section>

        {/* PRODUCTS */}
        <section
          className="products-section"
          id="products"
        >

          <div className="section-heading">

            <div>
              <span className="eyebrow">
                OUR COLLECTION
              </span>

              <h2>Popular Products</h2>
            </div>

            <span className="product-total">
              {filteredProducts.length} products
            </span>

          </div>

          <div className="product-grid">

            {filteredProducts.map((product) => (

              <article
                className="product-card"
                key={product.id}
              >

                <div
                  className="product-image product-image-clickable"
                  onClick={() => openProductDetails(product)}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${product.name}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openProductDetails(product);
                    }
                  }}
                >

                  <span className="discount">
                    {Math.round(
                      (1 - product.price / product.oldPrice) * 100
                    )}% OFF
                  </span>

                  <span className="product-emoji">
                    🛍️
                  </span>

                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      zIndex: 1
                    }}
                  />

                </div>

                <div className="product-details">

                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3
                    className="product-title-clickable"
                    onClick={() => openProductDetails(product)}
                  >
                    {product.name}
                  </h3>

                  <p className="rating">
                    ⭐ {product.rating} / 5
                  </p>

                  <div className="price-row">

                    <strong>{money(product.price)}</strong>

                    <del>{money(product.oldPrice)}</del>

                  </div>

                  <div className="product-card-actions">
                    <button
                      className="details-button"
                      onClick={() => openProductDetails(product)}
                    >
                      View Details
                    </button>
                    <button
                      className="add-button"
                      onClick={() => addToCart(product)}
                    >
                      + Add to Cart
                    </button>
                  </div>

                </div>

              </article>

            ))}

          </div>

          {/* NO PRODUCTS MESSAGE */}
          {filteredProducts.length === 0 && (
            <p className="empty-message">
              No products found. Try another search.
            </p>
          )}

        </section>

        {/* ABOUT */}
        <section className="about-section" id="about">

          <h2>Welcome to BharatMart 🇮🇳</h2>

          <p>
            BharatMart is an Indian online shopping platform
            offering electronics, fashion, home decor and
            beauty products at affordable prices.
            Enjoy a simple and convenient shopping experience.
          </p>

        </section>

      </main>

      {/* FOOTER */}
      <footer id="contact">

        <div>
          <h2>Bharat<span>Mart</span></h2>
          <p>Your shopping destination, made for India.</p>
        </div>

        <div>
          <h3>Contact Us</h3>
          <p>Email: support@bharatmart.example</p>
          <p>Customer support: Mon–Sat</p>
        </div>

        <p className="copyright">
          © 2026 BharatMart. College project demo.
        </p>

      </footer>

      {/* PRODUCT DETAILS */}
      {selectedProduct && (
        <div
          className="overlay product-details-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="product-details-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="product-details-close"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close product details"
            >
              ✕
            </button>

            <div className="product-details-layout">
              <div className="product-details-image-wrap">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
                <span className="product-details-discount">
                  {Math.round(
                    (1 - selectedProduct.price / selectedProduct.oldPrice) * 100
                  )}% OFF
                </span>
              </div>

              <div className="product-details-content">
                <span className="product-category">
                  {selectedProduct.category}
                </span>
                <h2>{selectedProduct.name}</h2>
                <p className="product-details-rating">
                  ⭐ {selectedProduct.rating} / 5 <span>Customer rating</span>
                </p>

                <div className="product-details-price">
                  <strong>{money(selectedProduct.price)}</strong>
                  <del>{money(selectedProduct.oldPrice)}</del>
                </div>

                <p className="product-description">
                  Explore the {selectedProduct.name.toLowerCase()} from BharatMart.
                  A great choice from our {selectedProduct.category.toLowerCase()} collection.
                  Enjoy quality products at affordable prices with a convenient shopping experience.
                </p>

                <div className="product-details-benefits">
                  <p>✓ Quality product</p>
                  <p>✓ Easy shopping experience</p>
                  <p>✓ Customer support available</p>
                </div>

                <div className="product-details-quantity">
                  <span>Quantity</span>
                  <div className="quantity">
                    <button
                      onClick={() => setDetailQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{detailQuantity}</span>
                    <button
                      onClick={() => setDetailQuantity((q) => q + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="product-details-actions">
                  <button
                    className="add-button"
                    onClick={() => {
                      for (let i = 0; i < detailQuantity; i += 1) {
                        addToCart(selectedProduct);
                      }
                      setSelectedProduct(null);
                    }}
                  >
                    + Add to Cart
                  </button>
                  <button
                    className="checkout-button"
                    onClick={() => buyNow(selectedProduct, detailQuantity)}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHOPPING CART */}
      {showCart && (

        <div
          className="overlay"
          onClick={() => setShowCart(false)}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">

              <h2>Your Shopping Cart</h2>

              <button onClick={() => setShowCart(false)}>
                ✕
              </button>

            </div>

            {cart.length === 0 ? (

              <p className="empty-message">
                Your cart is empty. Start shopping!
              </p>

            ) : (

              <>

                {cart.map((item) => (

                  <div className="cart-item" key={item.id}>

                    <span className="cart-emoji">
                      🛍️
                    </span>

                    <div className="cart-info">

                      <strong>{item.name}</strong>

                      <p>{money(item.price)}</p>

                    </div>

                    <div className="quantity">

                      <button
                        onClick={() =>
                          updateQuantity(item.id, -1)
                        }
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, 1)
                        }
                      >
                        +
                      </button>

                    </div>

                  </div>

                ))}

                <div className="cart-total">

                  <strong>Total</strong>

                  <strong>{money(total)}</strong>

                </div>

                <button
                  className="checkout-button"
                  onClick={() => {
                    setShowCart(false);
                    setShowCheckout(true);
                  }}
                >
                  Proceed to Checkout
                </button>

              </>

            )}

          </div>

        </div>

      )}

      {/* CHECKOUT */}
      {showCheckout && (

        <div
          className="overlay"
          onClick={() => setShowCheckout(false)}
        >

          <div
            className="modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="modal-heading">

              <h2>Checkout</h2>

              <button onClick={() => setShowCheckout(false)}>
                ✕
              </button>

            </div>

            <p className="checkout-total">
              Order total: <strong>{money(total)}</strong>
            </p>

            
<form
  className="checkout-form"
  onSubmit={placeOrder}
>
  <label>Full Name</label>
  <input
    name="customerName"
    required
    placeholder="Enter your full name"
  />

  <label>Mobile Number</label>
  <input
    name="mobile"
    required
    type="tel"
    pattern="[6-9][0-9]{9}"
    maxLength="10"
    placeholder="10-digit Indian mobile number"
  />

  <label>Delivery Address</label>
  <textarea
    name="address"
    required
    placeholder="House number, street, city"
  />

  <label>PIN Code</label>
  <input
    name="pincode"
    required
    inputMode="numeric"
    pattern="[0-9]{6}"
    maxLength="6"
    placeholder="6-digit PIN code"
  />

  <label>Payment Method</label>
  <select name="paymentMethod" required>
    <option value="">Select payment method</option>
    <option value="cod">
      Cash on Delivery (Demo)
    </option>
    <option value="upi">
      UPI (Demo only - no real payment)
    </option>
  </select>

  <button
    className="checkout-button"
    type="submit"
  >
    Place Demo Order
  </button>
</form>


          </div>

        </div>

      )}

      {/* ORDER SUCCESS */}
      {orderPlaced && (

        <div
          className="overlay"
          onClick={() => setOrderPlaced(false)}
        >

          <div className="modal success-modal">

            <div className="success-icon">✅</div>

            <h2>Order Placed Successfully!</h2>

            <p>
              Thank you for shopping with BharatMart.
            </p>

            <p className="demo-note">
              Thanks for ordering.
          
            </p>

            <button
              className="checkout-button"
              onClick={() => setOrderPlaced(false)}
            >
              Continue Shopping
            </button>

          </div>

        </div>

      )}
      {showAuth && (
  <Auth
    onClose={() => setShowAuth(false)}
    onLogin={(user) => setCurrentUser(user)}
  />
)}

    </div>
  );
}

export default App;
