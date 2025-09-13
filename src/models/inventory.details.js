const mongoose = require('mongoose');
const inventorySchema = new mongoose.Schema({
    productId: {
        type: mongoose.Types.ObjectId,
        ref: "products"
    },
    size:{
        type:String,

    },
    price: {
        type: Number
    },
    noOfItems: {
        type: Number
    },
    notifyMe: {
        type: String
    },
    timeBeforeExpiry: {
        type: String
    },
    inventoryStatus:{
        type:String,
        enum:["out of stock","available"],
        default:'available'
    },
    totalCompleteOrders:{
        type:Number,
        default:0
    },
    totalShippedOrders:{
        type:Number,
        default:0
    },
    totalConfirmedOrders:{
        type:Number,
        default:0
    },
    totalSales:{
        type:Number,
        default:0
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });


const inventoryModel = new mongoose.model('inventory', inventorySchema);
module.exports = inventoryModel;