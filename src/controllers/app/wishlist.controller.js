const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
//const cartModel = require('../../models/cart.model');
const userModel = require('../../models/user.model');
const productModel = require('../../models/product.model');
const wishlistModel = require('../../models/wishlist.model');
const cartModel = require('../../models/cart.model');
const comboDealModel = require('../../models/comboDeals.model');



module.exports = {

    addToWishlist: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const { productId } = req.body;
            console.log(productId,"productId>>>>>>>>>>>>>>>>");
            const product = await productModel.findOne({ _id: productId });
            const comboDeal = await comboDealModel.findOne({_id:productId});
            const item = product || comboDeal;
            if (!item ) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }

            const existingProduct = await wishlistModel.findOne({ userId: userId, productId: productId });
            if (existingProduct) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.BADREQUEST, 'Product already in wishlist');
            }


            const newWishlistItem = new wishlistModel({
                userId: userId,
                productId: productId,
                itemType: product ? 'product' : 'combo',
                // size

            });

            await newWishlistItem.save();
            // product.inWishlist = true;
            // await product.save();
            // await product.save();
            if (product) {
                product.inWishlist = true;
                await product.save();
            } else if (comboDeal) {
                comboDeal.inWishlist = true;
                await comboDeal.save();
            }
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Product added to wishlist successfully', newWishlistItem);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    removeFromWishlist: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found.")
            }

            const { productId, size } = req.body;
            const product = await productModel.findOne({ _id: productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }
            // const selectedSize = product.addSizes.find(s => s.size.toString() === size);
            // console.log(selectedSize, "size>>>>>>>>>>>>>>>>");

            // if (!selectedSize) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDINPUT, 'Invalid product size');
            // }

            //const existingProduct = await wishlistModel.findOne({ userId: userId, productId: productId });
            const data = await wishlistModel.deleteOne({ productId: productId });
            product.inWishlist = false;
            await product.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Product deleted from wishlist succesfully")

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    wishlist: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const list = await wishlistModel.aggregate([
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
                //{ $unwind: "$product" }
            ]);
            
           // console.log(list,"list>>>>>>>>>>>>>>>>>>")
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", list);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    },



    wishlistToCart: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found.");
            }

            const { productId, size, quantity } = req.body;
            const product = await productModel.findOne({ _id: productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }
            // const selectedSize = product.addSizes.find(s => s.size.toString() === size);
            // console.log(selectedSize, "size>>>>>>>>>>>>>>>>>>>>>>>>>>>");

            // if (!selectedSize) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDINPUT, 'Invalid product size');
            // }

            const existingProduct = await wishlistModel.findOne({ userId: userId, productId: productId, size: size });
            if (existingProduct) {
                const { userId, productId, size } = existingProduct;
                const newCartItem = new cartModel({
                    userId: userId,
                    productId: productId,
                    size: size,
                    //quantity: quantity
                });

                await newCartItem.save();
                await wishlistModel.deleteOne({ userId: userId, productId: productId, size: size });
                return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, 'Product moved to cart successfully.');
            }
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    }

}