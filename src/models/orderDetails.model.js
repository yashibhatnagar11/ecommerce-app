const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Types.ObjectId,
        ref: 'users'
    },
    orderId: {
        type: mongoose.Types.ObjectId,
        ref:'orders'
    },
    promoCodeId: {
        type: mongoose.Types.ObjectId,
        ref: 'coupons'
    },
    totalItems: {
        type: Number
    },
    totalPrice: {
        type: Number,
    },
    discount: {
        type: Number
    },
    deliveryCharges: {
        type: Number
    },
    shippingAddress: {
        type: Object,
    },
    paymentMethod: {
        type: String,
        enum: ['cod', 'online']
    },
    costForCod: {
        type: Number
    },

    paymentDetails: {
        status: String,
        transactionId: String,
        amount: Number
    },
    deliveryPartner: {
        name: String,
        contact: Number,
        trackingId: String
    },
    supplierDetails: {
        name: String,
        contact: Number,
        address: String
    },

    // supplierDetails: {
    //     type: mongoose.Types.ObjectId,
    //     ref: "suppliers"
    // },
    orderStatus: {
        type: String,
        enum: ['confirmed', 'shipped', 'delivered', 'returned'],
        default: 'confirmed'
    },

    orderDate: {
        type: Date
    },
    shippedDate: {
        type: Date
    },
    deliveredDate: {
        type: Date
    },
    // expectedDeliveryDate:{
           
    // },
    maxReturnDate:{
        type:Date
    }

}, { timestamps: true });



const orderModel = new mongoose.model('orders', orderSchema);
module.exports = orderModel; 