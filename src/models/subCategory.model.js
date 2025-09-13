const mongoose = require('mongoose');
const subCategorySchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admins"
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: "categories"
    },
    slNo: {
        type: Number
    },
    categoryNo: {
        type: String
    },
    name: {
        type: String
    },
    image: {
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

}, { timestamps: true });



const subCategoryModel = new mongoose.model('subcategories', subCategorySchema);
module.exports = subCategoryModel;