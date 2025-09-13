const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const cartModel = require('../../models/cart.model');
const userModel = require('../../models/user.model');
const productModel = require('../../models/product.model');
const couponModel = require('../../models/coupon.model');
const deliveryChargeModel = require('../../models/deliveryCharge.model');
const mongoose = require('mongoose');
const inventoryModel = require('../../models/inventory.details');
const comboDealModel = require('../../models/comboDeals.model');



module.exports = {
    addToCart: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "user not found");
            }

            const { productId, size } = req.body;
            const product = await productModel.findOne({ _id: productId });
            console.log(product, "products>>>>>>>>>>>>>>>>")
            const comboDeal = await comboDealModel.findOne({ _id: productId });
            console.log(comboDeal, "combos>>>>>>>>>>>>>>>>")
            const item = product || comboDeal;

            if (!item) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product or Combo Deal not found");
            }

            // const inventory = await inventoryModel.findOne({ productId: productId, size: size });
            // console.log(inventory, "inventory>>>>>>>>>>>>>>>>>>>>>>>>");

            // if (!inventory) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, 'Invalid product size');
            // }
            let price;
            if (product) {
                // Check if size is provided and find inventory if it is
                if (size) {
                    const inventory = await inventoryModel.findOne({ productId: productId, size: size });
                    console.log(inventory, "inventory>>>>>>>>>>>>>>>>>>>>>>>>");

                    if (!inventory) {
                        return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, 'Invalid product size');
                    }

                    price = inventory.price;

                } else {
                    // Handle case where size is not provided
                    return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, 'Product size is required');
                }

            }
            else if (comboDeal) {

                price = comboDeal.price;

            }


            let cartItemQuery = { userId: userId, productId: productId };
            if (product) {
                cartItemQuery.size = size;
            }
            let cartItem = await cartModel.findOne(cartItemQuery);


            if (cartItem) {
                cartItem.quantity += 1;
                await cartItem.save();
                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Product added to cart successfully', cartItem);
            }
            else {
                const addProduct = new cartModel({
                    userId: userId,
                    productId,
                    size: product ? size : null,
                    quantity: 1,
                    name: item.name,
                    images: item.images,
                    itemType: product ? 'product' : 'combo',
                    price: price

                });



                const saveProduct = await addProduct.save();
                // product.inCart = true;
                // await product.save();
                if (product) {
                    product.inCart = true;
                    await product.save();
                } else if (comboDeal) {
                    comboDeal.inCart = true;
                    await comboDeal.save();
                }
                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Product added to cart successfully', saveProduct);
            }



        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    removeFromCart: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const { productId, size, quantity } = req.body;
            // const product = await productModel.findOne({ _id: productId});
            // if (!product) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, 'Product not found');
            // }
            const data = await cartModel.deleteOne({ _id: productId });
            console.log(data, "data>>>>>>>>>>>>>>>>>>>");
            if (data.deletedCount === 0) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, 'Product not found in cart');
            }
            // product.inCart = false;
            // await product.save();

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Product removed from cart successfully', data);



            // if (existingProduct.quantity <= quantity) {
            //     // await existingProduct.delete();
            //     await cartModel.deleteOne({ productId: productId });
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, 'Product removed from cart successfully');
            // } else {
            //     existingProduct.quantity -= quantity;
            //     await existingProduct.save();
            //     return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Product quantity updated in cart successfully', existingProduct);
            // }
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    cartHistory: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const list = await cartModel.aggregate([
                { $match: { userId: userId } },
                {
                    $lookup: {
                        from: "products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "product"
                    }
                },
                {
                    $lookup: {
                        from: "combodeals",
                        localField: "productId",
                        foreignField: "_id",
                        as: "combodeals"
                    }
                },

            ]);

            const deliveryCharges = await deliveryChargeModel.findOne();
            const formattedResponse = {
                data: list,
                deliveryCharges
            };


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", formattedResponse);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    couponList: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });

            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }


            const { userType } = req.query;

            // Determine the filter for coupons based on user type
            const couponFilter = {};
            if (userType === 'new user') {
                couponFilter.userType = 'new user';
            }

            // Fetch coupons based on the filter
            const coupons = await couponModel.find({ ...couponFilter, isActive: true, isDeleted: false }).lean().exec();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Coupons are:", coupons);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    updateQuantity: async (req, res) => {
        try {
            const { cartId, action } = req.body;
            let cartItem = await cartModel.findById(cartId);
            if (!cartItem) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Cart item not found");
            }


            if (action === 1) {
                cartItem.quantity += 1;
            } else if (action === 0) {
                if (cartItem.quantity === 1) {
                    await cartItem.deleteOne({ _id: cartId });
                    return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Cart item  removed successfully")

                } else {
                    cartItem.quantity -= 1;
                }
            }

            await cartItem.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Cart item quantity updated successfully")
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }



}