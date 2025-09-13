const mongoose = require('mongoose');
const transactionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Types.ObjectId,
        ref: "users"
    },
    orderId: {
        type: mongoose.Types.ObjectId,
        ref: "orders"
    },

    transactionNo: {
        type: String
    },

    amount: {
        type: Number
    },
    paymentStatus: {
        type: String,

    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },

}, { timestamps: true });



const transactionModel = new mongoose.model('transactions', transactionSchema);
module.exports = transactionModel;