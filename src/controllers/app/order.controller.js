const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const userModel = require('../../models/user.model');
const orderModel = require('../../models/order.model');
const couponModel = require('../../models/coupon.model');
const productModel = require('../../models/product.model');
const inventoryModel = require('../../models/inventory.details');
const mongoose = require('mongoose');
const { ObjectId } = require('mongodb');
const deliveryChargeModel = require('../../models/deliveryCharge.model');
const addressModel = require('../../models/address.model');
const { Country, State, City } = require('country-state-city');
const returnOrderModel = require('../../models/returnOrder.model');
const cartModel = require('../../models/cart.model');
const { listGetNode } = require('side-channel');
const returnDaysModel = require('../../models/returnDays.model');
const comboDealModel = require('../../models/comboDeals.model');
const comboProductModel = require('../../models/comboProduct.model');
const transactionModel = require('../../models/transaction.model');
const productReviewModel = require('../../models/productReview.model');
const { signupNotification } = require('../../utils/notification');
const userNotificationModel = require('../../models/pushNotification.model');




module.exports = {
    placeOrder: async (req, res) => {
        try {
            // const userId = req.query.checkUser._id;
            // const user = await userModel.findOne({ _id: userId });
            // if (!user) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            // }

            // const { product, comboId, promoCodeId, deliveryCharges, costForCod, totalItems, shippingAddress, totalPrice, discount, paymentMethod, paymentDetails } = req.body;
            // const addressDetails = await addressModel.findById(shippingAddress);

            // if (!addressDetails) {
            //     return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Shipping address not found");
            // }

            // for (const orderedProduct of product) {
            //     const existingProduct = await productModel.findById(orderedProduct.productId);

            //     if (!existingProduct) {
            //         return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, `Product ${orderedProduct.productId} not available`);
            //     }

            //     const inventoryItem = await inventoryModel.findOne({ productId: existingProduct._id, size: orderedProduct.size });
            //     if (inventoryItem) {
            //         if (inventoryItem.noOfItems < orderedProduct.quantity) {
            //             return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Insufficient inventory for the selected size");
            //         }

            //         // Reduce inventory count
            //         inventoryItem.noOfItems -= orderedProduct.quantity;
            //         await inventoryItem.save();
            //         if (inventoryItem.noOfItems === 0) {
            //             inventoryItem.inventoryStatus = 'out of stock';
            //             await inventoryItem.save();
            //         }
            //     } else {
            //         return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Inventory not found for the selected product and size");
            //     }

            //     await cartModel.deleteOne({ userId: userId, productId: orderedProduct.productId, size: orderedProduct.size });
            //     await productModel.findOneAndUpdate(
            //         { _id: orderedProduct.productId },
            //         { $set: { inCart: false } },
            //         { new: true }
            //     );
            // }





            // let promoCodeApplied = null;
            // let promoDiscount = 0;

            // if (promoCodeId) {
            //     const promo = await couponModel.findOne({ _id: new mongoose.Types.ObjectId(promoCodeId) });
            //     console.log(promo, "coupons>>>>>>>>>>>>>>>>>>>>>>>>>")
            //     if (promo) {
            //         promoCodeApplied = promo._id;
            //         // promoDiscount = promo.discount;
            //     }
            // }
            // const currentDate = new Date();
            // const documents = await orderModel.find().countDocuments();
            // const count = documents + 1;

            // const addOrder = new orderModel({
            //     userId: userId,
            //     orderNo: `order${count}`,
            //     product,
            //     promoCodeId: promoCodeApplied,
            //     totalItems,
            //     totalPrice,
            //     discount,
            //     deliveryCharges,
            //     costForCod,
            //     orderDate: currentDate,
            //     shippingAddress: addressDetails.toObject(),
            //     paymentMethod,
            //     paymentDetails
            // });

            // const saveOrder = await addOrder.save();
            // console.log(saveOrder, "order>>>>>>>>>>>>>>>>>>>>>>>>>");

            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Order confirmed", saveOrder);


            //updated code is like>>>>>>>>>>>>>>>>>>>>>>>>>

            // Route for adding an order

            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const orderId = `OD-${new Date().getTime()}`;

            const { products, promoCodeId, totalItems, totalPrice, discount, deliveryCharges, shippingAddress, paymentMethod, costForCod, paymentDetails, deliveryPartner, supplierDetails, orderStatus, orderDate, shippedDate, deliveredDate, maxReturnDate } = req.body;
            const addressDetails = await addressModel.findById(shippingAddress);
            console.log(products);
            if (!addressDetails) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Shipping address not found");
            }


            //const productOrders = [];
            for (const product of products) {
                let productExist;
                let inventory;
                console.log(product, "product>>>>>>>>>>>>>")
                if (product.itemType === 'product') {
                    // For regular products
                    console.log(product.itemType, "itemtype>>>>>>>>>>>>>>>>>");
                    productExist = await productModel.findById(product.productId);
                    inventory = await inventoryModel.findOne({ productId: product.productId, size: product.size });

                    if (!inventory || inventory.noOfItems < product.quantity) {
                        return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Insufficient inventory for product  ");
                    }

                    await cartModel.deleteOne({ userId: userId, productId: product.productId, size: product.size });
                    await productModel.findOneAndUpdate(
                        { _id: product.productId },
                        { $set: { inCart: false } },
                        { new: true }
                    );
                }
                else if (product.itemType === 'combo') {
                    // For combo deals
                    // try {
                    const comboDeal = await comboDealModel.findById(product.productId);
                    console.log(comboDeal, "combo deals>>>>>>>>>>>");
                    //console.log(comboDeal.comboProducts, "combo sdfghj>>>>>>>>>>>>");


                    for (const comboProduct of comboDeal.comboProducts) {
                        console.log(comboProduct, "combo product");
                        const comboProduct1 = await comboProductModel.findById(comboProduct);
                        console.log(comboProduct1, "casdfgh>>>>>>>>");
                        const { sizeId } = comboProduct1;
                        console.log(sizeId, "sizeID>>>>>>>>>>>>>>>");


                        if (!sizeId) {
                            return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid product data")
                        }

                        const inventory = await inventoryModel.findById(sizeId);
                        console.log(inventory, "inventory>>>>>>>>>>>>>>>");
                        if (!inventory || inventory.noOfItems < product.quantity) {
                            return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Insufficient inventory for product  ");
                        }


                        inventory.noOfItems -= product.quantity;
                        await inventory.save();
                    }

                    await cartModel.deleteOne({ userId: userId, productId: product.productId });
                    await comboDealModel.findOneAndUpdate(
                        { _id: product.productId },
                        { $set: { inCart: false } },
                        { new: true }
                    );


                }

                // Decrease inventory for regular products
                if (inventory) {
                    inventory.noOfItems -= product.quantity;
                    await inventory.save();
                }
            }


            let promoCodeApplied = null;
            let promoDiscount = 0;

            if (promoCodeId) {
                const promo = await couponModel.findOne({ _id: new mongoose.Types.ObjectId(promoCodeId) });
                console.log(promo, "coupons>>>>>>>>>>>>>>>>>>>>>>>>>")
                if (promo) {
                    promoCodeApplied = promo._id;
                    // promoDiscount = promo.discount;
                }
            }



            const currentDate = new Date();
            const documents = await orderModel.find().countDocuments();
            const count = documents + 1;


            // Create order for the product
            const order = new orderModel({
                userId,
                orderId: orderId,
                orderNo: `order-${count}`,
                products,
                promoCodeId: promoCodeApplied,
                totalItems,
                totalPrice,
                discount,
                deliveryCharges,
                shippingAddress: addressDetails.toObject(),
                paymentMethod,
                paymentDetails,
                costForCod,
                orderDate: currentDate
            });

            // Save the order to the database
            const savedOrder = await order.save();
            user.userType = "others";
            await user.save();
            // productOrders.push(savedOrder);
            responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Order placed successfully", savedOrder);



            const deviceToken = user.deviceToken;
            const orderNo = order.orderId; // Assuming device token is sent in the request body
            // const title = 'Registration Successful';
            const pushMessage = `Thank you for your order! Your order #${orderNo} has been confirmed.`;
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
             
            const randomNo = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000);
            const newTransaction = new transactionModel({
                userId: user._id,
                orderId: order._id,
                transactionNo: `VNU-${randomNo}`, 
                amount: totalPrice,
                paymentStatus: "completed", 
                isActive: true,
                isDeleted: false
            });
        
            await newTransaction.save();
        

            // Respond with the created orders
            // responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Order placed successfully", savedOrder);

        }


        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    addAddress: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const { name, houseNo, areaName, country, region, city, pinCode, contact } = req.body;
            const addAddress = new addressModel({
                userId: user._id,
                name,
                houseNo,
                areaName,
                country,
                region,
                city,
                pinCode,
                contact
            });

            const saveAddress = await addAddress.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Address added successfully", saveAddress);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    getAddress: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const list = await addressModel.find({ userId: userId });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", list);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    getAllCountries: async (req, res) => {
        try {
            const countries = Country.getAllCountries();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Data found', countries);
        } catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Opss something went wrong!");
        }
    },


    getAllState: async (req, res) => {
        try {
            const { isoCode } = req.params;
            const states = State.getStatesOfCountry(isoCode);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Data found', states);
        } catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Opss something went wrong!");
        }
    },



    getcities: async (req, res) => {
        try {
            const { countryCode, isoCode } = req.params;
            //here we are sending iso code of state in params
            const cities = City.getCitiesOfState(countryCode, isoCode);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Data found', cities);
        } catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Opss something went wrong!");

        }

    },



    getOrderList: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }



            const list = await orderModel.aggregate([
                { $match: { userId: userId } },
                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                },
            ]);


            const data = {
                total: list.length,
                result: list,
                page,
                limit
            }

            const message = data.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);

        }
        catch (error) {
            console.log(error)
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }


    },



    editAddress: async (req, res) => {
        try {
            const address = await addressModel.findOne({ _id: req.body.addressId });
            console.log(address, "address>>>>>>>>>>>>>>>>>>>>>");
            if (!address) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Address not found");
            }

            const data = await addressModel.findOneAndUpdate(
                { _id: req.body.addressId },
                { $set: req.body },
                { new: true, runValidators: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Address updated successfully", data);
        }
        catch (error) {
            console.log(error)
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteAddress: async (req, res) => {
        try {
            const address = await addressModel.findOne({ _id: req.body.addressId });
            console.log(address, "coupon>>>>>>>>>>>>>>>>>>>>>");
            if (!address) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Address not found");
            }

            const data = await addressModel.deleteOne(
                { _id: req.body.addressId },
            );

            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Address deleted.");

        }
        catch (error) {
            console.log(error)
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    orderHistory: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const list = await orderModel.aggregate([
                { $match: { _id: new mongoose.Types.ObjectId(req.query.orderId) } },
                {
                    $lookup:
                    {
                        from: "products",
                        localField: "products.productId",
                        foreignField: "_id",
                        as: "productData"
                    }
                },
                {
                    $lookup: {
                        from: "combodeals",
                        localField: "products.productId",
                        foreignField: "_id",
                        as: "combo",
                        pipeline: [
                            {
                                $lookup: {
                                    from: "products",
                                    localField: "products",
                                    foreignField: "_id",
                                    as: "product",
                                }
                            }]
                    }
                }
            ]);

            const returnDays = await returnDaysModel.findOne();
            const formattedResponse = {
                data: list,
                returnDays
            };

            console.log(list, "list>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", formattedResponse);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    returnOrder: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const { orderId, reason, comment } = req.body;
            const order = await orderModel.findOne({ _id: orderId });
            if (!order) {

            }
            console.log(order, "order>>>>>>>>>>>>>>>>>>");
            console.log(order.totalPrice, "amount>>>>>>>>>>>>>>>>>>>>");
            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found");
            }

            const returnOrder = new returnOrderModel({
                userId: userId,
                orderId: orderId,
                reason,
                comment,
                refundAmount: order.totalPrice,
                confirmedDate: new Date()
            });

            const saveReturnOrder = await returnOrder.save();
            order.orderStatus = 'returned';
            await order.save();

            const deviceToken = user.deviceToken;
            const orderNo = order.orderId; // Assuming device token is sent in the request body
            // const title = 'Registration Successful';
            const pushMessage = `Your return for order #${orderNo} has been processed and your refund is on its way.`;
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
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Return order request submitted successfully", saveReturnOrder)


            // const deviceToken = user.deviceToken;
            // const orderNo = order.orderNo; // Assuming device token is sent in the request body
            // // const title = 'Registration Successful';
            // const pushMessage = "Your return for order #${orderNo} has been processed and your refund is on its way.";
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
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Return order request submitted successfully", saveReturnOrder)

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    returnOrderHistory: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const data = await returnOrderModel.aggregate([
                { $match: { orderId: new mongoose.Types.ObjectId(req.query.orderId) } },
                {
                    $lookup: {
                        from: "orders",
                        localField: "orderId",
                        foreignField: "_id",
                        as: "orders",
                        pipeline: [
                            {
                                $lookup: {
                                    from: "products",
                                    localField: "product.productId",
                                    foreignField: "_id",
                                    as: "products",
                                }
                            },
                            {
                                $lookup: {
                                    from: "combodeals",
                                    localField: "product.productId",
                                    foreignField: "_id",
                                    as: "combodeals",
                                }
                            }
                        ]
                    }
                }
            ]);


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Return Order details', data);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, 'Oops something went wrong!')
        }
    }








}