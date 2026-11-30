
const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// POST: Create new order
router.post("/", async (req, res) => {
  try {
    const {
      customerName,
      mobile,
      address,
      pincode,
      items,
      paymentMethod,
    } = req.body;

    // Basic validation
    if (
      !customerName ||
      !mobile ||
      !address ||
      !pincode ||
      !items ||
      items.length === 0 ||
      !paymentMethod
    ) {
      return res.status(400).json({
        message: "Please provide all required order details.",
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        message: "Invalid mobile number.",
      });
    }

    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        message: "Invalid PIN code.",
      });
    }

 if (paymentMethod !== "cod") {
      return res.status(400).json({
        message: "Invalid payment method.",
      });
    }

    // Verify products and calculate price on server
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      if (!item.productId || !Number.isInteger(item.quantity) || item.quantity < 1) {
        return res.status(400).json({
          message: "Invalid product or quantity.",
        });
      }

      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          message: "A product in your cart was not found.",
        });
      }

      totalAmount += product.price * item.quantity;

      orderItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
      });
    }

    // Save order in MongoDB
    const newOrder = new Order({
      customerName,
      mobile,
      address,
      pincode,
      items: orderItems,
      totalAmount,
      paymentMethod,
    });

    const savedOrder = await newOrder.save();

    res.status(201).json({
      message: "Order placed successfully!",
      order: savedOrder,
    });
  } catch (error) {
    console.error("Order Error:", error);

    res.status(500).json({
      message: "Unable to place order.",
    });
  }
});

// GET: All orders
router.get("/", authMiddleware, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;
