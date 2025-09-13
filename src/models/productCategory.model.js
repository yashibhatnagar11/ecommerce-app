const mongoose = require('mongoose');
const categorySchema = new mongoose.Schema({
    addedId:{
        type:mongoose.Types.ObjectId,
        ref:"admins"
    },
    slNo:{
        type:Number
    },
    categoryNo:{
        type:String
    },
    name:{
        type:String
    },
    image:{
        type:String
    },
    isActive:{
        type:Boolean,
        default:true
    },
    isDeleted:{
        type:Boolean,
        default:false
    }
},
{timestamps: true});


const categoryModel = new mongoose.model('categories',categorySchema);
module.exports = categoryModel;