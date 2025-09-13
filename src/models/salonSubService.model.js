const mongoose = require('mongoose');
const serviceSchema = new mongoose.Schema({
    serviceId:{
        type: mongoose.Types.ObjectId,
        ref:'salonService'
    },
   subServices:{
     name:{
        type:String
    },
    price:{
        type:Number
    }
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


const serviceModel = new mongoose.model('subServices',serviceSchema);
module.exports = serviceModel;
