const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const bannerModel = require('../../models/banner.model');
const categoryModel = require('../../models/productCategory.model');
const userModel = require('../../models/user.model');
const productModel = require('../../models/product.model');
const comboDealModel = require('../../models/comboDeals.model');
const subCategoryModel = require('../../models/subCategory.model');
const { ObjectId } = require('mongodb');
const subCategoryBannerModel = require('../../models/sub-category.banner.model');
const { mongoose } = require('mongoose');



module.exports = {

    homeList: async (req, res) => {
        try {
            let userId = req.query.checkUser._id;
            let user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            let heroBanners = await bannerModel.aggregate([
                { $match: { bannerType: "hero banner" } },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category"
                    }
                },
                // {
                //     $lookup: {
                //         from: "subcategorybanners",
                //         localField: "_id",
                //         foreignField: "bannerId",
                //         as: "subcategorybanners"
                //     }
                // }

            ]);


            let productBanners = await bannerModel.aggregate([
                { $match: { bannerType: "product banner" } },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category"
                    }
                },
                // {
                //     $lookup: {
                //         from: "subcategorybanners",
                //         localField: "_id",
                //         foreignField: "bannerId",
                //         as: "subcategorybanners"
                //     }
                // }

            ]);
            // let productBanners = await bannerModel.find({ bannerType: "product banner", isDeleted: false });

            let newArrivalBanners = await bannerModel.aggregate([
                { $match: { bannerType: "new Arrival banner" } },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category"
                    }
                },
                // {
                //     $lookup: {
                //       from: 'subcategorybanners',
                //       localField: '_id',
                //       foreignField: 'bannerId',
                //       as: 'subcategorybanners'
                //     }
                //   }
            ]);

            //let newArrivalBanners = await bannerModel.find({ bannerType: "new Arrival banner", isDeleted: false });

            let comboBanners = await bannerModel.aggregate([
                { $match: { bannerType: "combo banner" } },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "category"
                    }
                },

                // {
                //     $lookup: {
                //         from: "subcategorybanners",
                //         localField: "_id",
                //         foreignField: "bannerId",
                //         as: "subcategorybanners"
                //     }
                // }
            ]);

            // let comboBanners = await bannerModel.find({ bannerType: "combo banner", isDeleted: false });





            let category = await categoryModel.find({ isDeleted: false });

            // let latestProduct = await productModel.find({ productType: "latest offer", isDeleted: false });
            let latestProduct = await productModel.aggregate([
                { $match: { productType: "latest offer" } },
                {
                    $lookup: {
                        from: "inventories",
                        localField: "_id",
                        foreignField: "productId",
                        as: "inventory"
                    }
                },

                {
                    $addFields: {
                        firstInventory: { $arrayElemAt: ["$inventory", 0] }
                    }
                },
                {
                    $addFields: { price: "$firstInventory.price" } // Add the price field from the first inventory document
                },
                {
                    $project: {
                        firstInventory: 0
                    }
                },
            ]);

            // let newArrivalProduct = await productModel.find({ productType: "new arrival", isDeleted: false });
            let newArrivalProduct = await productModel.aggregate([
                { $match: { productType: "new arrival" } },
                {
                    $lookup: {
                        from: "inventories",
                        localField: "_id",
                        foreignField: "productId",
                        as: "inventory"
                    }
                },
                {
                    $addFields: {
                        firstInventory: { $arrayElemAt: ["$inventory", 0] }
                    }
                },
                {
                    $addFields: { price: "$firstInventory.price" } // Add the price field from the first inventory document
                },
                {
                    $project: {
                        firstInventory: 0
                    }
                },
            ]);

            //let popularProduct = await productModel.find({ productType: "popular product", isDeleted: false });
            let popularProduct = await productModel.aggregate([
                { $match: { productType: "popular product" } },
                {
                    $lookup: {
                        from: "inventories",
                        localField: "_id",
                        foreignField: "productId",
                        as: "inventory"
                    }
                },
                {
                    $addFields: {
                        firstInventory: { $arrayElemAt: ["$inventory", 0] }
                    }
                },
                {
                    $addFields: { price: "$firstInventory.price" } // Add the price field from the first inventory document
                },
                {
                    $project: {
                        firstInventory: 0
                    }
                },
            ]);


            let combodealProduct = await comboDealModel.find({ isDeleted: false });
            // let combodealProduct = await comboDealModel.aggregate([

            // ])


            comboBanners = comboBanners || [];
            heroBanners = heroBanners || [];
            newArrivalBanners = newArrivalBanners || [];
            productBanners = productBanners || [];
            category = category || [];
            latestProduct = latestProduct || [];
            newArrivalProduct = newArrivalProduct || [];
            popularProduct = popularProduct || [];
            combodealProduct = combodealProduct || [];


            const data = {
                heroBanners: heroBanners,
                productBanners: productBanners,
                newArrivalBanners: newArrivalBanners,
                comboBanners: comboBanners,
                categories: category,
                latestOfferProduct: latestProduct,
                newArrivalProduct: newArrivalProduct,
                popularProduct: popularProduct,
                comboDeal: combodealProduct
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    subCategoryList: async (req, res) => {
        try {
            const data = await subCategoryModel.aggregate([
                { $match: { categoryId: new ObjectId(req.query.categoryId) } },
                { $match: { isDeleted: false } }
            ]);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub categories are:", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    subCategoryBannerList: async (req, res) => {
        try {

            var search = {};

            const { categoryId, bannerType, subCategoryId, subCategoryType,bannerId } = req.query;

            if (categoryId) {
                search['banners.categoryId'] = new mongoose.Types.ObjectId(categoryId);;
            }


            if (bannerType) {
                search['banners.bannerType'] = { $regex: new RegExp(bannerType, 'i') };
            }


            if (subCategoryId) {
                search.subCategoryId = new mongoose.Types.ObjectId(subCategoryId);
            }


            if (subCategoryType) {
                search.subCategoryType = { $regex: new RegExp(subCategoryType, 'i') };;
            }


            if (bannerId) {
                search.bannerId = new mongoose.Types.ObjectId(bannerId);
            }


            const data = await subCategoryBannerModel.aggregate([
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "banners",
                        localField: "bannerId",
                        foreignField: "_id",
                        as: "banners",
                        pipeline:[
                            {$match:{isDeleted:false}}
                        ]
                    }
                },
                { $match: search },
                {
                    $project: {
                        banners: 0
                    }
                }
            ]);

            //console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }


}