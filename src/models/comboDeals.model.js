const mongoose = require('mongoose');
const comboDealSchema = new mongoose.Schema({
    comboDealNo: {
        type: String
    },
    comboDealName: {
        type: String
    },
    comboProducts:[{
           type:mongoose.Types.ObjectId,
            ref:"comboproducts"
        }
    ],
    // comboProducts: [{
    //     categoryId: {
    //         type: mongoose.Types.ObjectId,
    //         ref: 'categories'
    //     },
    //     subCategoryId: {
    //         type: mongoose.Types.ObjectId,
    //         ref: 'subcategories'
    //     },
    //     brandId: {
    //         type: mongoose.Types.ObjectId,
    //         ref: 'brands'
    //     },
    //     productId: {
    //         type: mongoose.Types.ObjectId,
    //         ref: 'products'
    //     },
    //     sizeId: {
    //         type: mongoose.Types.ObjectId,
    //         ref: 'inventories'
    //     },
    //     price: {
    //         type: Number
    //     },
    //     images:String
    // }],
    // products: [{
    //     type: mongoose.Types.ObjectId,
    //     ref: 'products'
    // }],
    noOfItems: {
        type: Number
    },
    viewCount: {
        type: Number,
        default: 0
    },
    productType: {
        type: String
    },
    description: {
        type: String
    },
    descriptionInSwahili: {
        type: String
    },
    totalPrice: {
        type: Number
    },
    discountType: {
        type: String,
        enum: ['flat', '%']
    },
    discountValue: {
        type: Number
    },
    // discountPrice: {
    //     type: Number
    // },
    price: {
        type: Number
    },
    images:[String],
    totalCompleteOrders: {
        type: Number,
        default: 0
    },
    totalRevenue: {
        type: Number,
        default: 0
    },
    rating: {
        type: Number,
        default: 0
    },
    rateUsers:{
        type:Number,
        default:0
    },
    inCart: {
        type: Boolean,
        default: false
    },
    inWishlist: {
        type: Boolean,
        default: false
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



const comboDealModel = new mongoose.model('combodeals', comboDealSchema);
module.exports = comboDealModel;