const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Types.ObjectId,
        ref: 'users'
    },
    orderNo: {
        type: String
    },
    orderId:{
         type:String
    },
   
    products: [{
        productId: {
            type: mongoose.Types.ObjectId,
            ref:'products' 
        },
        name: String,
        images: [String],
        price: Number,
        size: String,
        priceAfterDiscount:Number,
        quantity: Number,
        itemType: {
            type: String,
            enum: ['product', 'combo']
        },
        supplierDetails: {
            name: String,
            contact: Number,
            address: String
        }
    }],
    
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
    paymentStatus: {
        type: String,
        enum: ["failed", "confirmed"],
        default: "failed"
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