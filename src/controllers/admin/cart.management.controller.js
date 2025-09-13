const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const cartModel = require('../../models/cart.model');
const { ObjectId } = require('mongodb');
const userModel = require('../../models/user.model');
const { cartNotification, sendPushNotification } = require('../../utils/notification');
const pushNotificationModel = require('../../models/pushNotification.model');


module.exports = {
    userList: async (req, res) => {
        try {

            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }


            if (req.query.name) {
                search["users.name"] = { $regex: new RegExp(req.query.name, 'i') };
            }



            const list = await cartModel.aggregate([
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                { $match: search },
                { $skip: skip },
                { $sort: sort },
                { $limit: limit }
            ]);


            const data = {
                totalDocuments: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data)
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    viewCart: async (req, res) => {
        try {

            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            const list = await cartModel.aggregate([
                { $match: { userId: new ObjectId(req.query.userId) } },
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                {
                    $lookup: {
                        from: "products",
                        localField: "productId",
                        foreignField: "_id",
                        as: "products"
                    }
                },
                { $unwind: "$products" },

                // {$match:{
                //     "products.addSizes.size": "Small",

                // }} ,
                {
                    $addFields: {
                        matchingSize: {
                            $filter: {
                                input: "$products.addSizes",
                                as: "size",
                                cond: {
                                    $eq: ["$$size.size", "$size"]
                                }
                            }
                        }
                    }
                },
                {
                    $match: {
                        "matchingSize": { $ne: [] }
                    }
                },
                {
                    $project:
                    {
                        quantity: 1,
                        "products.images": 1,
                        "products.name": 1,
                        "matchingSize.size": 1,
                        "matchingSize.price": 1,
                        createdAt: 1,
                    }
                },
                { $skip: skip },
                { $sort: sort },
                { $limit: limit }
            ]);


            const data = {
                totalDocuments: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    notifyAboutCart: async (req, res) => {
        try {
            const { userId } = req.body;
            const user = await userModel.findOne({
                _id: userId,
                $and: [
                    { deviceToken: { $ne: null } },
                    { deviceToken: { $ne: '' } }
                ]
            });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found!");
            }


            const token = user.deviceToken;
            //console.log(token, "token>>>>>>>>>>>>>>>>>>>>>>>");

            const title = 'Ready to Checkout?';
            const pushMessage = "Your favorite items are still in your cart. Finish your purchase today!";


            if (user.receiveNotifications) {
                await cartNotification(token, title, pushMessage);
            }

            //await cartNotification(token, title, pushMessage);

            const notificationData = {
                userId: user._id,
                title: title,
                userType: user.userType,
                notificationType:"others",
                content: pushMessage,
                createdAt: new Date()
            };

            // Save the notification data to your usernotifications collection

            const newNotification = new pushNotificationModel(notificationData);
            await newNotification.save();

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification send to user successfully", newNotification);


        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    },




    notifyAll: async (req, res) => {
        try {
            const users = await cartModel.distinct('userId');
            console.log(users, "users>>>>>>>>>>>>>");
            const userExist = await userModel.find({
                _id: users,
                $and: [
                    { deviceToken: { $ne: null } },
                    { deviceToken: { $ne: '' } }
                ]
            })

            //console.log(userExist,"user are:>>>>>>>>>>>>>>>>>>>>>>>>>>>>")
            const userTokens = userExist.map(user => user.deviceToken);
            // console.log(userTokens,"usertokens>>>>>>>>>>>>>>>");
            const title = "Ready to Checkout?";
            const pushMessage = "Your favorite items are still in your cart. Finish your purchase today!"

            // await sendPushNotification(userTokens, { title: title, body: pushMessage });

            if (userExist.receiveNotifications) {
                await sendPushNotification(userTokens, { title: title, body: pushMessage });
            }

            let notifications = userExist.map(user => ({
                userId: user._id,
                title: title,
                content: pushMessage,
                notificationType:"others",
                userType: user.userType,
                createdAt: new Date()
            }));

            const savedNotifications = await pushNotificationModel.insertMany(notifications);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification sent to all cart users successfully", savedNotifications);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }


}