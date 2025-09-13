const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Types.ObjectId,
        ref:"users" 
    },
    productId:{
        type: mongoose.Types.ObjectId,
        ref:"products"
    },
    rating:{
        type: Number
    },
    review:{
        type: String
    },
    productType:{
        type:String,
        enum:['product','combo']
    }
},{timestamps:true});



const productReviewModel = new mongoose.model('productReviews',reviewSchema);
module.exports = productReviewModel;