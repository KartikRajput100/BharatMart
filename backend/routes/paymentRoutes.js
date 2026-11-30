
const express = require("express");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// Calculate actual cart amount from database
async function calculateOrder(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error("Cart is empty");
  }

  let totalAmount = 0;
  const orderItems = [];

  for (const item of items) {
    if (
      !item.productId ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new Error("Invalid product or quantity");
    }

    const product = await Product.findById(item.productId);

    if (!product) {
      throw new Error("Product not found");
    }

    totalAmount += product.price * item.quantity;

    orderItems.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
    });
  }

  return { totalAmount, orderItems };
}

// Create Razorpay order
router.post("/create-order", async (req, res) => {
  try {
    const { items } = req.body;
    const { totalAmount } = await calculateOrder(items);

    const order = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `bharatmart_${Date.now()}`,
    });

    res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Verify payment and save order
router.post("/verify-payment", async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      mobile,
      address,
      pincode,
      items,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !customerName ||
      !mobile ||
      !address ||
      !pincode
    ) {
      return res.status(400).json({
        success: false,
        message: "Required details are missing",
      });
    }

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number",
      });
    }

    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid PIN code",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const isAuthentic =
      expectedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature, "hex"),
        Buffer.from(razorpay_signature, "hex")
      );

    if (!isAuthentic) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.status !== "captured"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment is not captured",
      });
    }

    const { totalAmount, orderItems } =
      await calculateOrder(items);

    if (payment.amount !== Math.round(totalAmount * 100)) {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match order amount",
      });
    }

    const savedOrder = await new Order({
      customerName,
      mobile,
      address,
      pincode,
      items: orderItems,
      totalAmount,
      paymentMethod: "upi",
    }).save();

    res.status(200).json({
      success: true,
      message: "Payment successful and order placed!",
      order: savedOrder,
    });
  } catch (error) {
    console.error("Payment Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
