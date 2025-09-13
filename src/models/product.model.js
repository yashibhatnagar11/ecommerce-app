const mongoose = require('mongoose');
const productSchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admins"
    },
    slNo:{
        type:Number
    },
    productNo: {
        type: String
    },
    categoryId: {
        type: mongoose.Types.ObjectId,
        ref: 'categories'
    },
    subCategoryId: {
        type: mongoose.Types.ObjectId,
        ref: "subcategories"
    },
    name: {
        type: String
    },
    nameInSwahili: {
        type: String
    },
    brandId: {
        type: mongoose.Types.ObjectId,       
        ref: "brands"
    },
    skinType: {
        type: String
    },
    hairType:{
        type:String
    },
    skinTypeInSwahili: {
        type: String
    },
    hairTypeInSwahili: {
        type: String
    },
    skinShade: {
        type: String
    },
    skinShadeInSwahili: {
        type: String
    },
    // newArrival:{
    //     type:Boolean,
    //     default:false
    // },
    // popular:{
    //     type:Boolean,
    //     default:false
    // },
    // latest:{
    //     type:Boolean,
    //     default:false
    // },
    productType: {
        type: String,
        enum: ["new arrival", "latest offer", "popular product","none"]
    },
    // addSizes: [{
    //     size: String,
    //     price: Number
    // }],
    description: {
        type: String
    },
    descriptionInSwahili: {
        type: String
    },
    ingredients: {
        type: String
    },
    ingredientsInSwahili: {
        type: String
    },
    use: {
        type: String
    },
    useInSwahili: {
        type: String
    },
    video: {
        type: String
    },
    thumbnailImage:{
        type:String
    },
    images: [String],
    inWishlist:{
        type:Boolean,
        default:false
    },
    inCart:{
        type:Boolean,
        default:false
    },
   
    rating:{
        type:Number,
        default:0
    },
    viewCount:{
        type:Number,
        default:0
    },
    rateUsers:{
        type:Number,
        default:0
    },
    totalCompleteOrders:{
        type:Number,
        default:0
    },
    totalSales:{
        type:Number,
        default:0 
    },
    price:{
        type:Number
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
},

{ timestamps: true });



const productModel = new mongoose.model('product', productSchema);
module.exports = productModel;