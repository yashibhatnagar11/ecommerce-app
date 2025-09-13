const mongoose = require('mongoose');
const addressSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Types.ObjectId,
        ref:'users'
    },
    addressType:{
        type:String,
        // enum:["office","home","others"],
        // default:"home"
    },
    name:{
        type:String
    },
    houseNo:{
        type:String
    },
    areaName:{
        type:String
    },
    country:{
        type:String
    },
    region:{
        type:String
    },
    city:{
        type:String
    },
    pinCode:{
        type:Number
    },
    contact:{
        type:Number
    },
    setAsDefault:{
        type:Boolean,
        default:false
    }
},{timestamps:true});



const addressModel = new mongoose.model('address',addressSchema);
module.exports = addressModel;