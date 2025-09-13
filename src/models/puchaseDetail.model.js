const mongoose = require('mongoose');
const purchaseSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "products"
    },

    inventoryId: {
        type: mongoose.Types.ObjectId,
        ref: "inventories"
    },
    supplierId: {
        type: mongoose.Types.ObjectId,
        ref: "suppliers"
    },
   
    dateOfPurchase: {
        type: String
    },
    price: {
        type: Number
    },
    quantity: {
        type: Number
    },
    discount: {
        type: Number
    },
    expiryDate: {
        from: String,
        to: String
    },

    isActive: {
        type: Boolean,
        deafult: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });


const purchaseModel = new mongoose.model('purchase', purchaseSchema);
module.exports = purchaseModel;