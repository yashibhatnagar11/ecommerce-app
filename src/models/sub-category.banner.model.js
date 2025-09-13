const mongoose = require('mongoose')
const subCategorybannerSchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admins"
    },
    bannerNo: {
        type: String
    },
    bannerId: {
        type: mongoose.Types.ObjectId,
        ref: "banners"
    },
    title: {
        type: String
    },
    bannerType: {
        type: String
    },
    // bannerType:{
    //     type:String,
    //     enum:["hero banner","product banner","new Arrival banner","combo banner"],
    //     default:"product"
    // },

    image: {
        type: String
    },
    subCategoryId: {
        type: mongoose.Types.ObjectId,
        ref: "categories"

    },
    subCategoryType:{
        type:String,
        enum:["2+ combo","4+ combo","6+ combo","8+ combo","Custom Combo"]
    },

    url: {
        type: String
    },

    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }

},
    { timestamps: true });


const subCategoryBannerModel = new mongoose.model('subcategorybanners', subCategorybannerSchema);
module.exports = subCategoryBannerModel;