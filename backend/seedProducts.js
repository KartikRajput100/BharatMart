
const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

const products = [
  {
    name: "Wireless Bluetooth Headphones",
    category: "Electronics",
    price: 1299,
    oldPrice: 1999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
  },
  {
    name: "Premium Smart Watch",
    category: "Electronics",
    price: 1799,
    oldPrice: 2499,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600",
  },
  {
    name: "Wireless Earbuds",
    category: "Electronics",
    price: 999,
    oldPrice: 1499,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600",
  },
  {
    name: "Digital Camera",
    category: "Electronics",
    price: 4999,
    oldPrice: 5999,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600",
  },
  {
    name: "Men's Casual T-Shirt",
    category: "Fashion",
    price: 499,
    oldPrice: 799,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
  },
  {
    name: "Women's Handbag",
    category: "Fashion",
    price: 899,
    oldPrice: 1299,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
  },
  {
    name: "Stylish Sneakers",
    category: "Fashion",
    price: 1499,
    oldPrice: 1999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
  },
  {
    name: "Classic Sunglasses",
    category: "Fashion",
    price: 399,
    oldPrice: 699,
    rating: 4.0,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600",
  },
  {
    name: "Modern Table Lamp",
    category: "Home",
    price: 699,
    oldPrice: 999,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600",
  },
  {
    name: "Decorative Plant Pot",
    category: "Home",
    price: 299,
    oldPrice: 499,
    rating: 4.1,
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600",
  },
  {
    name: "Comfortable Sofa Cushion",
    category: "Home",
    price: 499,
    oldPrice: 799,
    rating: 4.3,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600",
  },
  {
    name: "Wall Decoration",
    category: "Home",
    price: 599,
    oldPrice: 899,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600",
  },
  {
    name: "Skincare Product Set",
    category: "Beauty",
    price: 599,
    oldPrice: 899,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600",
  },
  {
    name: "Beauty Makeup Kit",
    category: "Beauty",
    price: 799,
    oldPrice: 1199,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600",
  },
  {
    name: "Perfume Collection",
    category: "Beauty",
    price: 999,
    oldPrice: 1499,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600",
  },
  {
    name: "Daily Face Care",
    category: "Beauty",
    price: 449,
    oldPrice: 699,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600",
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany({});
    await Product.insertMany(products);

    console.log("16 BharatMart products added successfully!");

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
