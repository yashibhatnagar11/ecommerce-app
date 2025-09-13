const mongoose = require('mongoose');
const wishSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Types.ObjectId,
        ref:'users'
    },
    productId:{
        type:mongoose.Types.ObjectId,
        ref:"products"
    },
    itemType:{
        type:String,
        enum:['product','combo']
    },
    // size:{
    //     type:String
    // },
    // isExist:{
    //     type:Boolean,
    //     default:false
    // },
    isActive:{
        type:Boolean,
        default:true
    },
    isDeleted:{
        type:Boolean,
        default:false
    }

},{timestamps:true});



const wishlistModel = new mongoose.model('wishlist',wishSchema);
module.exports = wishlistModel;


