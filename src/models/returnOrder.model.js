const mongoose = require('mongoose');
const returnSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Types.ObjectId,
        ref:'users'
    },
    orderId:{
        type:mongoose.Types.ObjectId,
        ref:'orders'
    },
    reason:{
        type:String
    },
    comment:{
        type:String
    },
    returnStatus:{
        type:String,
        enum:['return confirmed','return pickup','refund received'],
        default:'return confirmed'
    },
    refundStatus:{
        type:String,
        enum:['pending','refunded'],
        default:'pending'
    },
    refundAmount:{
        type:Number
    },
    confirmedDate:{
        type:Date
    },
    shippedDate:{
        type:Date
    },
    refundDate:{
        type:Date
    }

    
},{timestamps:true});


const returnOrderModel = new mongoose.model('returnorder',returnSchema);
module.exports = returnOrderModel;