const mongoose = require('mongoose');
const { boolean } = require('webidl-conversions');
const brandSchema = new mongoose.Schema({
    addedId:{
        type: mongoose.Types.ObjectId,
        ref:'admins'

    },
    slNo:{
        type:Number
    },
    brandNo:{
        type:String
    },
    brandName:{
        type:String
    },
    isActive:{
        type:Boolean,
        default: true
    },
    isDeleted: {
        type:Boolean,
        default: false

    }
},{timestamps:true});


const brandModel = new mongoose.model('brands',brandSchema);
module.exports = brandModel;