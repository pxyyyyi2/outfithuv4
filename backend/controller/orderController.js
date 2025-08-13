import Order from "../model/orderModel.js";
import User from "../model/userModel.js";
import razorpay from "razorpay";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

const currency = "inr";
const razorpayInstance = new razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ---------------- COD Order ----------------
export const placeOrder = async (req, res) => {
    try {
        const { items, amount, address } = req.body;
        const userId = req.userId;

        const orderData = {
            items,
            amount,
            userId,
            address,
            paymentMethod: "COD",
            payment: false,
            date: Date.now()
        };

        const newOrder = new Order(orderData);
        await newOrder.save();

        await User.findByIdAndUpdate(userId, { cartData: {} });

        return res.status(201).json({ message: "Order Placed" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: "Order Place error" });
    }
};

// ---------------- Razorpay Order (Step 1: Create) ----------------
export const placeOrderRazorpay = async (req, res) => {
    try {
        const { items, amount, address } = req.body;
        const userId = req.userId;

        const options = {
            amount: amount * 100, // amount in paise
            currency: currency.toUpperCase(),
            receipt: `${userId}-${Date.now()}`
        };

        razorpayInstance.orders.create(options, (error, order) => {
            if (error) {
                console.log(error);
                return res.status(500).json({ message: "Error creating Razorpay order" });
            }

            // Send order data to frontend so we can verify later
            res.status(200).json({
                razorpayOrder: order,
                items,
                amount,
                address
            });
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// ---------------- Razorpay Order (Step 2: Verify & Save) ----------------
export const verifyRazorpay = async (req, res) => {
    try {
        const userId = req.userId;
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            items,
            amount,
            address
        } = req.body;

        // Verify payment signature
        const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
        hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
        const generatedSignature = hmac.digest("hex");

        if (generatedSignature !== razorpay_signature) {
            return res.status(400).json({ message: "Invalid payment signature" });
        }

        // ✅ Payment is verified → Save order in DB
        const orderData = {
            items,
            amount,
            userId,
            address,
            paymentMethod: "Razorpay",
            payment: true,
            date: Date.now()
        };

        const newOrder = new Order(orderData);
        await newOrder.save();

        await User.findByIdAndUpdate(userId, { cartData: {} });

        res.status(200).json({ message: "Payment Successful & Order Placed" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// ---------------- Cancel Order ----------------
export const cancelOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { orderId, reason } = req.body;

        const order = await Order.findOne({ _id: orderId, userId });

        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.status !== "Order Placed" && order.status !== "Processing") {
            return res.status(400).json({ message: "Order cannot be cancelled now" });
        }

        order.status = "Cancelled";
        order.isCancelled = true;
        order.cancelReason = reason || "No reason provided";
        await order.save();

        res.status(200).json({ message: "Order cancelled successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// ---------------- Return Order ----------------
export const returnOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { orderId, reason } = req.body;

        const order = await Order.findOne({ _id: orderId, userId });

        if (!order) return res.status(404).json({ message: "Order not found" });
        if (order.status !== "Delivered") {
            return res.status(400).json({ message: "Only delivered orders can be returned" });
        }

        order.status = "Return Requested";
        order.isReturned = true;
        order.returnReason = reason || "No reason provided";
        await order.save();

        res.status(200).json({ message: "Return request submitted successfully" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// ---------------- Track Order ----------------
export const trackOrder = async (req, res) => {
    try {
        const userId = req.userId;
        const { orderId } = req.body;

        const order = await Order.findOne({ _id: orderId, userId });

        if (!order) return res.status(404).json({ message: "Order not found" });

        let trackingInfo = {
            orderId: order._id,
            currentStatus: order.status,
            orderDate: order.date,
            timeline: []
        };

        const statusFlow = [
            { status: "Order Placed", description: "Your order has been placed successfully" },
            { status: "Processing", description: "Your order is being prepared" },
            { status: "Shipped", description: "Your order has been shipped" },
            { status: "Out for Delivery", description: "Your order is out for delivery" },
            { status: "Delivered", description: "Your order has been delivered" }
        ];

        if (order.status === "Cancelled") {
            trackingInfo.timeline = [
                { status: "Order Placed", completed: true, date: order.date },
                { status: "Cancelled", completed: true, date: order.updatedAt, reason: order.cancelReason }
            ];
        } else if (order.status === "Return Requested") {
            trackingInfo.timeline = statusFlow.map(item => ({
                ...item,
                completed: true,
                date: item.status === "Order Placed" ? order.date : order.updatedAt
            }));
            trackingInfo.timeline.push({
                status: "Return Requested",
                completed: true,
                date: order.updatedAt,
                reason: order.returnReason
            });
        } else {
            let currentStatusFound = false;
            trackingInfo.timeline = statusFlow.map(item => {
                if (item.status === order.status) {
                    currentStatusFound = true;
                    return { ...item, completed: true, current: true, date: order.updatedAt || order.date };
                } else if (!currentStatusFound) {
                    return { ...item, completed: true, date: order.date };
                } else {
                    return { ...item, completed: false };
                }
            });
        }

        if (!["Delivered", "Cancelled", "Return Requested"].includes(order.status)) {
            const estimatedDelivery = new Date(order.date);
            estimatedDelivery.setDate(estimatedDelivery.getDate() + 7);
            trackingInfo.estimatedDelivery = estimatedDelivery;
        }

        res.status(200).json(trackingInfo);
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.message });
    }
};

// ---------------- User Orders ----------------
export const userOrders = async (req, res) => {
    try {
        const userId = req.userId;
        const orders = await Order.find({ userId }).sort({ date: -1 });
        return res.status(200).json(orders);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "userOrders error" });
    }
};

// ---------------- Admin All Orders ----------------
export const allOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).sort({ date: -1 });
        res.status(200).json(orders);
    } catch (error) {
        console.log(error);
        return res.status(500).json({ message: "adminAllOrders error" });
    }
};

// ---------------- Update Order Status ----------------
export const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        await Order.findByIdAndUpdate(orderId, { status });
        return res.status(201).json({ message: "Status Updated" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
