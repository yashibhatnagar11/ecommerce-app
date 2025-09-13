const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const productModel = require('../../models/product.model');
const userModel = require('../../models/user.model');
const subCategoryModel = require('../../models/subCategory.model');
const categoryModel = require('../../models/productCategory.model');
const { ObjectId } = require('mongodb');
const productReviewModel = require('../../models/productReview.model');
const mongoose = require('mongoose');
const inventoryModel = require('../../models/inventory.details');
const comboDealModel = require('../../models/comboDeals.model');
const { signupNotification } = require('../../utils/notification');





async function handleProductView(productId) {
    try {
        let product = await productModel.findById(productId);
        if (!product) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found!");
        }

        product.viewCount += 1; // Increment the view count
        await product.save(); // Save the updated product
    } catch (error) {
        console.error("Error handling product view:", error);
        throw error;
    }
}



module.exports = {

    productList: async (req, res) => {
        try {
            let userId = req.query.checkUser._id;
            let user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }
            const { skinType, hairType, skinShade, price } = req.query;

            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            // var sort = {
            //     createdAt: -1
            // };
            var sort = {};

            if (req.query.categoryName) {
                search['category.name'] = { $regex: new RegExp(req.query.categoryName, 'i') };
            }

            if (req.query.subcategoryName) {
                search['subcategories.name'] = { $regex: new RegExp(req.query.subcategoryName, 'i') };
            }

            if (req.query.name) {
                search.name = { $regex: new RegExp(req.query.name, 'i') };

            }

            if (price) {
                const priceValues = req.query.price.split(',').map(price => parseFloat(price.trim()));
                search['inventory.price'] = { $in: priceValues };
            }

            if (skinType) {
                const types = skinType.split(',').map(type => type.trim());
                const typeRegexPatterns = types.map(type => new RegExp(`^${type}$`, 'i'));
                search.skinType = { $in: typeRegexPatterns };
            }

            if (hairType) {
                const types = hairType.split(',').map(type => type.trim());
                const typeRegexPatterns = types.map(type => new RegExp(`^${type}$`, 'i'));
                search.hairType = { $in: typeRegexPatterns };
            }

            if (skinShade) {
                const types = skinShade.split(',').map(type => type.trim());
                const typeRegexPatterns = types.map(type => new RegExp(`^${type}$`, 'i'));
                search.skinShade = { $in: typeRegexPatterns };
            }

            if (req.query.categoryId) {
                search.categoryId = new mongoose.Types.ObjectId(req.query.categoryId);
            }

            if (req.query.subCategoryId) {
                search.subCategoryId = new mongoose.Types.ObjectId(req.query.subCategoryId);
            }
            

            if (req.query.productType) {
                search.productType =  { $regex: new RegExp(req.query.productType, 'i') }
            }




            if (req.query.sort === 'lowToHigh') {
                sort['inventory.price'] = 1;
            } else if (req.query.sort === 'highToLow') {
                sort['inventory.price'] = -1;
            } else if (req.query.sort === "new arrivals") {
                sort['createdAt'] = -1;
            } else if (req.query.sort === "top rated") {
                sort['rating'] = -1;
            } else if (req.query.sort === "popularity") {
                sort['viewCount'] = -1;
            } else {
                sort['createdAt'] = -1;
            }



            const list = await productModel.aggregate([

                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'categoryId',
                        foreignField: '_id',
                        as: 'category'
                    }
                },
                {
                    $lookup: {
                        from: 'subcategories',
                        localField: 'subCategoryId',
                        foreignField: '_id',
                        as: 'subcategories'
                    }
                },
                {
                    $lookup: {
                        from: 'brands',
                        localField: 'brandId',
                        foreignField: '_id',
                        as: 'brands'
                    }
                },
                {
                    $lookup: {
                        from: 'inventories',
                        localField: '_id', // Assuming productId in productModel matches _id in inventoryModel
                        foreignField: 'productId',
                        as: 'inventory'
                    }
                },
                {
                    $lookup: {
                        from: "combodeals",
                        localField: "_id",
                        foreignField: "products",
                        as: "combos"

                    }
                },
                // { $unwind: "$inventory" }, // Unwind the inventory array to get individual inventory documents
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
                { $match: search },
                { $sort: sort },
                //     {
                //         $group: {
                //             _id: "$_id",
                //             document: { $first: "$$ROOT" },
                //             inventory: { $push: "$inventory" }
                //         }
                //     },
                //     { $replaceRoot: { newRoot: { $mergeObjects: ["$document", { inventory: "$inventory" }] } } },
                { $skip: skip },
                { $limit: limit }
            ])


            //console.log(list, "product list>>>>>>>>>>>>>>>>");

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", list);


        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    productFilters: async (req, res) => {
        try {
            const skinType = await productModel.distinct('skinType', { skinType: { $ne: '' } });
            console.log(skinType)
            const hairType = await productModel.distinct('hairType', { hairType: { $ne: '' } });
            console.log(hairType);
            const skinShades = await productModel.distinct('skinShade', { skinShade: { $ne: '' } });
            console.log(skinShades)
            const prices = await inventoryModel.distinct('price', { price: { $ne: '' } });
            console.log(prices);

            const data = {
                price: prices,
                skinType: skinType,
                hairType: hairType,
                skinShade: skinShades,
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }

        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    categoryList: async (req, res) => {
        try {
            const categories = await categoryModel.find({ isDeleted: false });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", categories);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>");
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
            console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    viewDescripton: async (req, res) => {
        try {
            const productId = req.query.productId;
            const data = await productModel.aggregate([
                { $match: { _id: new ObjectId(productId) } },
                {
                    $project: {
                        description: 1,
                        descriptionInSwahili: 1
                    }
                }
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    viewIngredients: async (req, res) => {
        try {
            const productId = req.query.productId;
            const data = await productModel.aggregate([
                { $match: { _id: new ObjectId(productId) } },
                {
                    $project: {
                        ingredients: 1,
                        ingredientsInSwahili: 1
                    }
                }
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    viewUse: async (req, res) => {
        try {
            const productId = req.query.productId;
            const data = await productModel.aggregate([
                { $match: { _id: new ObjectId(productId) } },
                {
                    $project: {
                        use: 1,
                        useInSwahili: 1,
                        video: 1,
                        thumbnailImage: 1
                    }
                }
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    addReview: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }
            const { productId } = req.body;
            const product = await productModel.findOne({ _id: productId });
            console.log(product, "product>>>>>>>>>>>>>>>>>");
            const comboDeal = await comboDealModel.findOne({ _id: productId });
            console.log(comboDeal, "combodeal>>>>>>>>>>>>>>>>>>")
            // if (!product || !comboDeal) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product or combodeal not found");
            // }


            if (product) {
                productType = "product"
            }

            if (comboDeal) {
                productType = "combo"
            }


            const { rating, review } = req.body;
            const addReview = new productReviewModel({
                userId: userId,
                productId,
                review,
                rating,
                productType
            });

            const saveReview = await addReview.save();

            const deviceToken = user.deviceToken;
            const pushMessage = "Thank you for leaving a review! We appreciate your feedback.";
            await signupNotification(deviceToken, pushMessage);


            const notificationData = {
                userId: user._id,
                userType: user.userType,
                content: pushMessage,
                notificationType:"others",
                createdAt: new Date()
            };

            // Save the notification data to your notifications collection
            const newNotification = new userNotificationModel(notificationData);
            await newNotification.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Review added", saveReview);

            // const deviceToken = user.deviceToken;
            // const pushMessage = "Thank you for leaving a review! We appreciate your feedback.";
            // await signupNotification(deviceToken, pushMessage);


            // const notificationData = {
            //     userId: insertedData._id,
            //     userType: user.userType,
            //     content: pushMessage,
            //     createdAt: new Date()
            // };

            // // Save the notification data to your notifications collection
            // const newNotification = new userNotificationModel(notificationData);
            // await newNotification.save();
            
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Review added", saveReview);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    reviewList: async (req, res) => {
        try {
            const productId = req.query.productId;
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            const data = await productReviewModel.aggregate([
                { $match: { productId: new mongoose.Types.ObjectId(productId) } },

                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                {
                    $project: {
                        'review': 1,
                        'rating': 1,
                        'createdAt': 1,
                        'users.name': 1,
                        'users.image': 1
                    }
                },
                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    productView: async (req, res) => {
        try {
            const productId = req.params.productId;
            const view = await handleProductView(productId);
            const product = await productModel.findById(productId);
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found")
            }
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Product is", product);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong");
        }
    },




    comboProductFilters: async (req, res) => {
        try {


            const prices = await comboDealModel.distinct('discountPrice', { price: { $ne: '' } });
            console.log(prices);
            const productTypes = await comboDealModel.distinct('productType', { price: { $ne: '' } });
            console.log(productTypes);
            const ratings = await comboDealModel.distinct('rating', { rating: { $ne: '' } });


            const data = {
                price: prices,
                productType: productTypes,
                ratings:ratings
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },





    comboDealList: async (req, res) => {
        try {
            let userId = req.query.checkUser._id;
            let user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }


            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            // var sort = {
            //     createdAt: -1
            // };

            var sort = {};

            const { price, productType } = req.query;
            let rating = parseFloat(req.query.rating);
        
            if (req.query.comboDealName) {
                search['comboDealName'] = { $regex: new RegExp(req.query.comboDealName, 'i') };
            }

            if (price) {
                const priceValues = req.query.price.split(',').map(price => parseFloat(price.trim()));
                search.price = { $in: priceValues };
            }

            if (productType) {
                const productValues = req.query.productType.split(',').map(productType => parseFloat(productType.trim()));
                search.productType = { $in: productValues };
            }
            
            if (rating) {
                const minRating = parseFloat(rating);
                search.rating = { $gte: minRating, $lt: minRating + 0.5 };
            }
            

            if (req.query.sort === 'lowToHigh') {
                sort['discountPrice'] = 1;
            } else if (req.query.sort === 'highToLow') {
                sort['discountPrice'] = -1;
            } else if (req.query.sort === "new arrivals") {
                sort['createdAt'] = -1;
            } else if (req.query.sort === "top rated") {
                sort['rating'] = -1;
            } else {
                sort['createdAt'] = -1;
            }


            const list = await comboDealModel.aggregate([

                { $match: { isDeleted: false } },
                { $match: search },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ])


            // console.log(list, "product list>>>>>>>>>>>>>>>>");
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", list);


            const data = {
                total: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }

}