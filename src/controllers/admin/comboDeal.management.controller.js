const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const comboDealModel = require('../../models/comboDeals.model');
const comboProductModel = require('../../models/comboProduct.model');
const categoryModel = require('../../models/productCategory.model');
const subCategoryModel = require('../../models/subCategory.model');
const brandModel = require('../../models/brand.model');
const productModel = require('../../models/product.model');
const inventoryModel = require('../../models/inventory.details');
const { mongoose } = require('mongoose');
const { $size } = require('sift');
const { aggregate } = require('../../models/user.model');





module.exports = {

    addComboProducts: async (req, res) => {
        try {
            const { comboDealId, categoryId, subCategoryId, brandId, productId, sizeId, price, images } = req.body;
            const comboDeal = await comboDealModel.findOne({ _id: comboDealId });
            if (!comboDeal) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "combodeal not found!")
            }

            const category = await categoryModel.findOne({ _id: categoryId });
            if (!category) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Category not found");
            }

            const subCategory = await subCategoryModel.findOne({ _id: subCategoryId });
            if (!subCategory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "SubCategory not found");
            }

            const brand = await brandModel.findOne({ _id: brandId });
            if (!brand) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Brand not found");
            }

            const product = await productModel.findOne({ _id: productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }


            const size = await inventoryModel.findOne({ _id: sizeId });
            if (!size) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Size not found");
            }



            const addingComboProduct = new comboProductModel({
                comboDealId: comboDeal._id,
                categoryId: category._id,
                subCategoryId: subCategory._id,
                brandId: brand._id,
                productId: product._id,
                sizeId: size._id,
                price,
                images
            })

            const saveComboProduct = await addingComboProduct.save();

            comboDeal.comboProducts.push(saveComboProduct._id);
            await comboDeal.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Combo products added successfully", saveComboProduct);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    



    addComboDeals: async (req, res) => {
        try {
            const { comboDealName, description, descriptionInSwahili, productType, totalPrice, price, discountType,
                discountValue, discountPrice, images } = req.body;

            // const products = await comboProductModel.find({ _id: { $in: comboProducts } });
            // console.log(products, "products>>>>>>>>>>>>>>>>>");

            // if (products.length !== comboProducts.length) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Products not available")
            // }
            // const productIds = products.map(product => product.productId);
            // console.log(productIds, "product ids>>>>>>>>>>>");


            const comboNo = await comboDealModel.find().countDocuments();
            const count = comboNo + 1;

            const addCombo = new comboDealModel({
                comboDealName,
                comboDealNo: `combo-${count}`,
                //comboProducts,
                // products: productIds,
                // noOfItems: comboProducts.length,
                productType,
                description,
                descriptionInSwahili,
                price,
                discountType,
                discountValue,
                totalPrice,
                images
            });

            const saveCombo = await addCombo.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Combo deals added successfully", saveCombo);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteComboDeals: async (req, res) => {
        try {
            const comboDeal = await comboDealModel.findOne({ _id: req.body.comboId });
            if (!comboDeal) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Combo deals not found!")
            }

            comboDeal.isDeleted = true;
            await comboDeal.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Combo deal deleted successfully", comboDeal);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    statusUpdate: async (req, res) => {
        try {
            const comboDeal = await comboDealModel.findOne({ _id: req.body.comboId });
            if (!comboDeal) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Combo deals not found!")
            }

            comboDeal.isActive = !comboDeal.isActive;
            await comboDeal.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Combo deal status updated successfully", comboDeal);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    editComboDeal: async (req, res) => {
        try {
            const comboDeal = await comboDealModel.findOne({ _id: req.body.comboId });
            if (!comboDeal) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Combo deals not found!")
            }
            const data = await comboDealModel.findOneAndUpdate(
                { _id: req.body.comboId },
                { $set: req.body },
                { new: true, runValidators: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated ", data);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    comboDealList: async (req, res) => {
        try {
            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            };

            if (req.query.search) {
                search.$or = [
                    {
                        "comboDealName": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "comboDealNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]
            }


            const list = await comboDealModel.aggregate([
                { $match: { isDeleted: false } },
                {
                    $lookup:
                    {
                        from: "productreviews",
                        localField: "_id",
                        foreignField: "productId",
                        as: "reviews"
                    }
                },
                {
                    $addFields: {
                        // rating: { $avg: '$reviews.rating' }
                        rating: { $ifNull: [{ $avg: '$reviews.rating' }, 0] }
                    }
                },
                { $addFields: { rateUsers: { $size: "$reviews" } } },
                {
                    $lookup: {
                        from: 'orders',
                        localField: '_id',
                        foreignField: 'products.productId',
                        as: 'orders'
                    }
                },
                {
                    $addFields: {
                        totalCompleteOrders: {
                            $size: {
                                $filter: {
                                    input: "$orders",
                                    as: "order",
                                    cond: { $eq: ["$$order.orderStatus", "delivered"] }
                                }
                            }
                        },
                

                totalRevenue: {
                    $sum: {
                        $map: {
                            input: {
                                $filter: {
                                    input: "$orders",
                                    as: "order",
                                    cond: { $eq: ["$$order.orderStatus", "delivered"] }
                                }
                            },
                            as: "deliveredOrder",
                            in: {
                                $sum: {
                                    $map: {
                                        input: "$$deliveredOrder.products",
                                        as: "product",
                                        in: {
                                            $cond: [
                                                { $eq: ["$$product.productId", "$_id"] },
                                                { $multiply: ["$$product.quantity", "$$product.price"] },
                                                
                                            ]
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        
    },
                {
                    $project: {
                        orders: 0,
                        reviews: 0
                    }
                },


                { $match: search },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);

            list.forEach(async (product) => {
                await comboDealModel.findByIdAndUpdate(product._id, { rating: product.rating }, { totalCompleteOrders: product.totalCompleteOrders }, { rateUsers: product.rateUsers });
            });


            const total = await comboDealModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,
                // total: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    productList: async (req, res) => {
        try {
            const { categoryId, subCategoryId, brandId } = req.params;
            const list = await productModel.aggregate([
                { $match: { categoryId: new mongoose.Types.ObjectId(categoryId) } },
                { $match: { subCategoryId: new mongoose.Types.ObjectId(subCategoryId) } },
                { $match: { brandId: new mongoose.Types.ObjectId(brandId) } },
                { $match: { isDeleted: false } }
            ]);

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Products are", list);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    },


    inventoryList: async (req, res) => {
        try {
            const { productId } = req.params;
            const list = await inventoryModel.find({ productId: productId });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Inventory are", list);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    comboProductList: async (req, res) => {
        try {
            const { comboDealId } = req.params;
            const list = await comboProductModel.aggregate([
                { $match: { comboDealId: new mongoose.Types.ObjectId(comboDealId) } },
                { $match: { isDeleted: false } },

                {
                    $lookup: {
                        from: 'categories',
                        localField: 'categoryId',
                        foreignField: '_id',
                        as: 'categoryData'
                    }
                },
                {
                    $lookup: {
                        from: 'subcategories',
                        localField: 'subCategoryId',
                        foreignField: '_id',
                        as: 'subCategoryData'
                    }
                },
                {
                    $lookup: {
                        from: 'brands',
                        localField: 'brandId',
                        foreignField: '_id',
                        as: 'brandData'
                    }
                },
                {
                    $lookup: {
                        from: 'products',
                        localField: 'productId',
                        foreignField: '_id',
                        as: 'productData'
                    }
                },
                {
                    $lookup: {
                        from: 'inventories',
                        localField: 'sizeId',
                        foreignField: '_id',
                        as: 'inventoryData'
                    }
                },

            ]

            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Products are:", list);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteComboProduct: async (req, res) => {
        try {
            const comboProduct = await comboProductModel.findOne({ _id: req.body.comboProductId });
            if (!comboProduct) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Combo Product not found!")
            }

            comboProduct.isDeleted = true;
            await comboProduct.save();
           
            await comboDealModel.updateMany(
                { comboProducts: req.body.comboProductId },
                { $pull: { comboProducts: req.body.comboProductId } }
            );
            
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Combo product deleted successfully", comboProduct);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    }



}