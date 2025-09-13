const mongoose = require("mongoose");
const orderSupplierSchema = new mongoose.Schema({
    orderId:{
        type:mongoose.Types.ObjectId,
        ref:"orders"
    },
    productId:{
        type:mongoose.Types.ObjectId,
        ref:"orders"
    },
    inventoryId:{
        type:mongoose.Types.ObjectId,
        ref:"orders"
    },
    supplierDetails: {
        name: String,
        contact: Number,
        address: String
    },
    
}, {
    
    timestamps: true,
});


const orderSupplierModel=mongoose.model("orderSupplier", orderSupplierSchema);
module.exports = orderSupplierModel;
