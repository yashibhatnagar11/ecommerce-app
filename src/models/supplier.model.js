const mongoose = require('mongoose');
const supplierSchema = new mongoose.Schema({
    productId:{
        type:mongoose.Types.ObjectId,
        ref:"products"
    },
    inventoryId:{
        type:mongoose.Types.ObjectId,
        ref:"inventories"
    },
    supplierNo:{
        type:String
    },
    name:{
        type:String
    },
    contact:{
        type:Number
    },
    address:{
        type:String
    },
    
    isDeleted:{
        type:Boolean,
        default:false
    },
    isActive:{
        type:Boolean,
        default:true
    }
    
},{timestamps:true});


const supplierModel = new mongoose.model('suppliers',supplierSchema);
module.exports = supplierModel;