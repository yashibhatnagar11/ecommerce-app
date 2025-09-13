const mongoose = require('mongoose');
const couponSchema  = new mongoose.Schema({
    addedId:{
        type:mongoose.Types.ObjectId,
        ref:"admin"
    },
    slNo:{
        type:Number
    },
    promoCode:{
        type:String
    },
    color:{
        type:String
    },
    productCategory:{
        type: mongoose.Types.ObjectId,
        ref:'categories'
    },
    discountType:{
        type:String,
        enum:["%","flat"],
        default:"flat"
    },
    discountValue:{
        type:Number
    },
    validFrom:{
        type:Date
    },
    validTill:{
        type:Date
    },
    userType:{
        type:String,
        enum:['all',"new user"],
        default:'all'
    },
    minPurchase:{
        type:Number
    },
    couponUsedTime:{
        type:Number
    },
    termsConditions:{
        type:String
    },
    couponStatus:{
            type:String,
            enum:["available","expired"],
            default:"available"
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



const couponModel = new mongoose.model('coupons',couponSchema);
module.exports = couponModel;