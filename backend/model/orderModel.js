import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    items: {
        type: Array,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    address: {
        type: Object,
        required: true
    },
    status: {
        type: String,
        required: true,
        default: 'Order Placed',
        enum: ['Order Placed', 'Processing', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled', 'Return Requested', 'Returned']
    },
    paymentMethod: {
        type: String,
        required: true
    },
    payment: {
        type: Boolean,
        required: true,
        default: false
    },
    date: {
        type: Number,
        required: true
    },

    // Cancel fields
    isCancelled: {
        type: Boolean,
        default: false
    },
    cancelReason: {
        type: String,
        default: ""
    },
    cancelledAt: {
        type: Date
    },

    // Return fields
    isReturned: {
        type: Boolean,
        default: false
    },
    returnReason: {
        type: String,
        default: ""
    },
    returnRequestedAt: {
        type: Date
    },

    // Tracking fields
    trackingNumber: {
        type: String,
        default: ""
    },
    courierName: {
        type: String,
        default: ""
    },
    estimatedDelivery: {
        type: Date
    },

    // Status history for better tracking
    statusHistory: [{
        status: String,
        timestamp: {
            type: Date,
            default: Date.now
        },
        note: String
    }]

}, { timestamps: true });

// Pre-save middleware to update tracking fields
orderSchema.pre('save', function(next) {
    if (this.isModified('status')) {
        // Add to status history
        this.statusHistory.push({
            status: this.status,
            timestamp: new Date(),
            note: this.isCancelled ? this.cancelReason : this.isReturned ? this.returnReason : ''
        });

        // Update specific date fields
        if (this.status === 'Cancelled' && !this.cancelledAt) {
            this.cancelledAt = new Date();
        }
        if (this.status === 'Return Requested' && !this.returnRequestedAt) {
            this.returnRequestedAt = new Date();
        }
    }
    next();
});

const Order = mongoose.model('Order', orderSchema);

export default Order;