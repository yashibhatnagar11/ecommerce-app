const mongoose = require('mongoose');
const reviewSchema = new mongoose.Schema({
    userId:{
        type: mongoose.Types.ObjectId,
        ref:"users" 
    },
    salonId:{
        type: mongoose.Types.ObjectId,
        ref:"salons"
    },
    rating:{
        type: Number,
        default:0
    },
    review:{
        type: String
    }
},{timestamps:true});


const reviewModel = new mongoose.model('reviews',reviewSchema);
module.exports = reviewModel;