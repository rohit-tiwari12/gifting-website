const crypto = require("crypto");
const { Prisma } = require("@prisma/client");
const Razorpay = require("razorpay");
const prisma = require("../prisma");
const { orderOut } = require("../utils/serialize");

const razorpay =
  process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
      })
    : null;

const createOrder = async (req, res, next) => {
  try {
    const { items, totalPrice, paymentMethod, address } = req.body;
    if (!items?.length || totalPrice == null || !paymentMethod || !address) {
      return res.status(400).json({ message: "items, totalPrice, paymentMethod, address required" });
    }

    const method = paymentMethod === "cod" ? "COD" : "RAZORPAY";

    const order = await prisma.order.create({
      data: {
        userId: req.user.id,
        totalPrice: new Prisma.Decimal(String(totalPrice)),
        paymentMethod: method,
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        address: typeof address === "object" ? address : JSON.parse(address),
        items: {
          create: items.map((i) => ({
            productId: Number(i.productId),
            quantity: Number(i.quantity),
            price: new Prisma.Decimal(String(i.price)),
            name: i.name || null,
            imageUrl: i.imageUrl || null,
          })),
        },
      },
      include: { items: { include: { product: true } } },
    });

    if (method === "RAZORPAY") {
      if (!razorpay) {
        return res.status(500).json({ message: "Razorpay not configured" });
      }
      const paymentOrder = await razorpay.orders.create({
        amount: Math.round(Number(totalPrice) * 100),
        currency: "INR",
        receipt: `order_${order.id}`,
      });
      await prisma.order.update({
        where: { id: order.id },
        data: { razorpayOrderId: paymentOrder.id },
      });
      return res.status(201).json({
        order: orderOut(order),
        razorpayOrder: paymentOrder,
      });
    }

    res.status(201).json({ order: orderOut(order) });
  } catch (e) {
    next(e);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment fields" });
    }
    const generated = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    if (generated !== razorpay_signature) {
      return res.status(400).json({ message: "Payment verification failed" });
    }
    const order = await prisma.order.update({
      where: { id: Number(orderId) },
      data: {
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayPaymentId: razorpay_payment_id,
      },
      include: { items: true },
    });
    res.json({ message: "Payment verified", order: orderOut(order) });
  } catch (e) {
    next(e);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      include: { items: { include: { product: true } } },
    });
    res.json(orders.map(orderOut));
  } catch (e) {
    next(e);
  }
};

const getAllOrders = async (_req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { id: true, name: true, email: true } },
        items: true,
      },
    });
    res.json(orders.map(orderOut));
  } catch (e) {
    next(e);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body;
    const allowed = ["PENDING", "CONFIRMED", "OUT_FOR_DELIVERY", "DELIVERED"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await prisma.order.update({
      where: { id },
      data: { orderStatus: status },
    });
    res.json(orderOut(order));
  } catch (e) {
    next(e);
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
};
