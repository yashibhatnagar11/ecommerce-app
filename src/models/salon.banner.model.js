const mongoose = require('mongoose');
const salonBannerSchema = new mongoose.Schema({
    salonNo: {
        type: String
    },
    title: {
        type: String
    },
    image: {
        type: String

    },
    city:{
        type:String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });


const salonBannerModel = new mongoose.model('salonbanners', salonBannerSchema);
module.exports = salonBannerModel;