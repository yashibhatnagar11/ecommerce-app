const mongoose = require('mongoose')
const bannerSchema = new mongoose.Schema({
    addedId:{
        type:mongoose.Types.ObjectId,
        ref:"admins"
    },
    bannerNo:{
        type: String
    },
    
    title:{
        type:String,
        
    },
    bannerType:{
        type:String,
        enum:["hero banner","product banner","new Arrival banner","combo banner"],
        default:"product"
    },

    image:{
        type:String
    },

    // bannerImages:[String],

    categoryId:{
        type:mongoose.Types.ObjectId,
        ref:"categories"

    },

    categoryType:{
        type:String,
        enum:["2+ combo","4+ combo","6+ combo","8+ combo","Custom Combo"]
    },
    url:{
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

},
{timestamps:true});


const bannerModel = new mongoose.model('banners',bannerSchema);
module.exports = bannerModel;