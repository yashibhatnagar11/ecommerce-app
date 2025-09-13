const mongoose = require('mongoose');
const comboProductSchema = new mongoose.Schema({
    comboDealId:{
        type:mongoose.Types.ObjectId,
        ref:'combodeals'
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: 'categories'
    },
    subCategoryId: {
        type: mongoose.Types.ObjectId,
        ref: 'subcategories'
    },
    brandId: {
        type: mongoose.Types.ObjectId,
        ref: 'brands'
    },
    productId: {
        type: mongoose.Types.ObjectId,
        ref: 'products'
    },
    sizeId: {
        type: mongoose.Types.ObjectId,
        ref: 'inventories'
    },
    price: {
        type: Number
    },
    isDeleted:{
        type: Boolean,
        default:false
    },
    isActive:{
        type: Boolean,
        default:true
    },
    images: [String]
}, { timestamps: true });



const comboProductModel = new mongoose.model('comboproducts', comboProductSchema);
module.exports = comboProductModel;