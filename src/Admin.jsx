
import { useEffect, useState } from "react";
import "./Admin.css";

const API_URL = "https://bharatmart-mbtu.onrender.com/api/products";
const ORDER_URL = "https://bharatmart-mbtu.onrender.com/api/orders";

function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const token = localStorage.getItem("adminToken");

  const emptyForm = {
    name: "",
    description: "",
    price: "",
    oldPrice: "",
    category: "",
    image: "",
    stock: "",
    rating: "4.5",
  };

  const [form, setForm] = useState(emptyForm);

  function getAuthHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  // Fetch products
  async function fetchProducts() {
    try {
      setLoading(true);

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Products load nahi hue");
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Fetch orders
 
async function fetchOrders() {
  try {
    setOrdersLoading(true);

    const token = localStorage.getItem("adminToken");

    const response = await fetch(ORDER_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error("Orders load nahi hue. Please login again.");
    }

    const data = await response.json();
    setOrders(data);

  } catch (error) {
    console.error("Orders Error:", error);
  } finally {
    setOrdersLoading(false);
  }
}


  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Add or Update product
  async function handleSubmit(event) {
    event.preventDefault();

    const productData = {
      ...form,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice),
      stock: Number(form.stock),
      rating: Number(form.rating),
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify(productData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Product save nahi hua");
      }

      alert(editingId ? "Product updated!" : "Product added!");

      setForm(emptyForm);
      setEditingId(null);

      fetchProducts();
    } catch (error) {
      alert(error.message);
    }
  }

  // Edit product
  function editProduct(product) {
    setEditingId(product._id);

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      oldPrice: product.oldPrice ?? "",
      category: product.category || "",
      image: product.image || "",
      stock: product.stock ?? "",
      rating: product.rating ?? "4.5",
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Delete product
  async function deleteProduct(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Product delete nahi hua");
      }

      alert("Product deleted successfully!");

      fetchProducts();
    } catch (error) {
      alert(error.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  function handleLogout() {
    localStorage.removeItem("adminToken");
    window.location.href = "/admin";
  }

  function money(amount) {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  }

  return (
    <div className="admin-page">

      <header className="admin-header">
        <div>
          <h1>BharatMart Admin</h1>
          <p>Manage your store products and orders</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span className="admin-badge">ADMIN PANEL</span>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {/* Dashboard Stats */}
      <div className="admin-stats">

        <div className="admin-stat">
          <span>Total Products</span>
          <h2>{products.length}</h2>
        </div>

        <div className="admin-stat">
          <span>Total Stock</span>
          <h2>
            {products.reduce(
              (total, product) => total + Number(product.stock || 0),
              0
            )}
          </h2>
        </div>

        <div className="admin-stat">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
        </div>

        <div className="admin-stat">
          <span>Total Sales</span>
          <h2>
            {money(
              orders.reduce(
                (total, order) => total + Number(order.totalAmount || 0),
                0
              )
            )}
          </h2>
        </div>

      </div>

      {/* Product Form */}
      <section className="admin-form-section">

        <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit} className="admin-form">

          <input
            name="name"
            placeholder="Product Name"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleChange}
            required
          />

          <input
            name="price"
            type="number"
            min="0"
            placeholder="Selling Price"
            value={form.price}
            onChange={handleChange}
            required
          />

          <input
            name="oldPrice"
            type="number"
            min="0"
            placeholder="Original Price"
            value={form.oldPrice}
            onChange={handleChange}
            required
          />

          <input
            name="stock"
            type="number"
            min="0"
            placeholder="Stock Quantity"
            value={form.stock}
            onChange={handleChange}
            required
          />

          <input
            name="rating"
            type="number"
            min="0"
            max="5"
            step="0.1"
            placeholder="Rating"
            value={form.rating}
            onChange={handleChange}
            required
          />

          <input
            name="image"
            type="url"
            placeholder="Product Image URL"
            value={form.image}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Product Description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <div className="admin-form-actions">

            <button type="submit">
              {editingId ? "Update Product" : "Add Product"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}

          </div>

        </form>
      </section>

      {/* Products Table */}
      <section className="admin-products-section">

        <h2>Manage Products ({products.length})</h2>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>{money(product.price)}</td>
                    <td>{product.stock}</td>

                    <td>
                      <button onClick={() => editProduct(product)}>
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteProduct(product._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* Orders Section */}
      <section className="admin-products-section">

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap"
        }}>
          <h2>Customer Orders ({orders.length})</h2>

          <button type="button" onClick={fetchOrders}>
            Refresh Orders
          </button>
        </div>

        {ordersLoading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found yet.</p>
        ) : (

          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Mobile</th>
                  <th>Products</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>

                    <td>{order._id}</td>

                    <td>
                      {order.customerName}
                      <br />
                      <small>{order.address}, {order.pincode}</small>
                    </td>

                    <td>{order.mobile}</td>

                    <td>
                      {order.items?.map((item, index) => (
                        <div key={index}>
                          {item.name} × {item.quantity}
                        </div>
                      ))}
                    </td>

                    <td>{money(order.totalAmount)}</td>

                    <td>
                      <strong>
                        {order.paymentMethod?.toUpperCase()}
                      </strong>
                    </td>

                    <td>
                      {order.createdAt
                        ? new Date(order.createdAt).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  );
}

export default Admin;
