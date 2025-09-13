const mongoose = require('mongoose');
const cartSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Types.ObjectId,
        ref:"users"
    },
    productId:{
        type:mongoose.Types.ObjectId,
       // ref:"products"
    },
    size:{
        type:String,
        
    },
    price:{
        type:Number
    },
    quantity:{
        type:Number,
        default:0
    },
    name:{
        type:String
    },
    itemType:{
        type:String,
        enum:['product','combo']
    },
    images:{
        type:[String]
    },
    isActive:{
        type:Boolean,
        default:true
    },
    isDeleted:{
        type:Boolean,
        default:false
    }
},{timestamps:true});


const cartModel = new mongoose.model('cart',cartSchema);
module.exports = cartModel;