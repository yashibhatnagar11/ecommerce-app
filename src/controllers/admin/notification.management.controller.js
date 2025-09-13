const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const userModel = require('../../models/user.model');
const notificationModel = require('../../models/adminNotification.model');
const pushNotificationModel = require('../../models/pushNotification.model');
const { sendPushNotification } = require('../../utils/notification');
const { moment } = require('moment');




module.exports = {

    addNotification: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found")
            }

            const { title, content, userType, notificationType } = req.body;

            const count = await notificationModel.countDocuments();
            const countCust = count + 1;

            const addNotification = new notificationModel({
                addedId: admin._id,
                slNo: countCust,
                title,
                notificationType,
                content,
                userType
            });

            const saveNotification = await addNotification.save();


            let users;
            if (userType === "all") {
                users = await userModel.find({
                    // receiveNotifications:true,
                    $and: [
                        { deviceToken: { $ne: null } },
                        { deviceToken: { $ne: '' } }
                    ]
                });
            } else {
                users = await userModel.find({
                    userType: userType,
                    // receiveNotifications:true,
                    $and: [
                        { deviceToken: { $ne: null } },
                        { deviceToken: { $ne: '' } }
                    ]
                });
            }


            console.log(users, "users>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            if (users.length === 0) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "No users found for the specified user type");
            }

            const usersToSendNotification = users.filter(user => user.receiveNotifications && (notificationType === 'offer' ? user.receiveOfferNotifications : true));
            //  const usersToSendNotification = users.filter(user => user.receiveNotifications);
            const userTokens = usersToSendNotification.map(user => user.deviceToken);
            // const userTokens = users.map(user => user.deviceToken);
            console.log(userTokens, "usertokens>>>>>>>>>>>>>>>>>>>>");

            // Create and save notifications for each user
            // let notifications = users.map(user => ({

            //     slNo: countCust,
            //     userId: user._id,
            //     title,
            //     content,
            //     userType,
            //     createdAt: new Date()
            // }));

            await sendPushNotification(userTokens, { title, message: content });

            let notifications = users.map(user => ({
                slNo: countCust,
                userId: user._id,
                title,
                content,
                notificationType,
                userType,
                createdAt: new Date()
            }));

            const savedNotifications = await pushNotificationModel.insertMany(notifications);
            // const userTokens = users.map(user => user.deviceToken);
            // console.log(userTokens,"usertokens>>>>>>>>>>>>>>>>>>>>");
            // await sendPushNotification(userTokens, { title, message: content });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notifications sent and saved successfully", saveNotification);
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS,"Notification added succesfully",saveNotification);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    editNotification: async (req, res) => {
        try {
            const notification = await notificationModel.findOne({ _id: req.body.notificationId });
            if (!notification) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Notification not found");
            }
            const data = await notificationModel.findOneAndUpdate(
                { _id: req.body.notificationId },
                { $set: req.body },
                { new: true, runValidators: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification updated successfully", data);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteNotification: async (req, res) => {
        try {
            const notification = await notificationModel.findOne({ _id: req.body.notificationId });
            if (!notification) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Notification not available.");
            }
            notification.isDeleted = true;
            await notification.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Notification deleted");
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    notificationList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }


            var dateQuery = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            };

            if (!req.query.startDate == '' && !req.query.endDate == "") {
                let endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
                // console.log("endDates==>", endDate);
                dateQuery.createdAt = {
                    $gte: new Date(req.query.startDate),
                    $lte: endDate
                };
            }
            if (req.query.timeFrame === "Today") {
                let setTodayDate = new Date();
                setTodayDate.setHours(0, 0, 59, 999);
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: setTodayDate,
                    $lte: todayDate
                };
            }
            if (req.query.timeFrame == "Week") {
                let weekDate = new Date(moment().startOf('isoWeek').format());
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: weekDate,
                    $lte: todayDate
                };
            }
            if (req.query.timeFrame === "Month") {
                let monthDate = new Date(moment().clone().startOf('month').format());
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: monthDate,
                    $lte: todayDate
                };
            }

            let result = await notificationModel.aggregate([

                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: 'users',
                        localField: 'userType',
                        foreignField: 'userType',
                        as: 'users'
                    }
                },
                {
                    $addFields: {
                        noOfusers: { $size: "$users" }       // count the number of users
                    }
                },
                {
                    $project: {
                        users: 0
                    }
                },
                { $match: dateQuery },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);

            const total = await notificationModel.find({ isDeleted: false }).countDocuments();

            const data = {
                total: total,
                totalDocuments: result.length,
                result: result,
                page,
                limit
            }
            const message = result.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);


        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    resendNotification: async (req, res) => {
        try {
            const notificationId = req.query.notificationId;
            const notification = await notificationModel.findOne({ _id: notificationId });
            if (!notification) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Notification not found!");
            }

            const users = await userModel.find({ userType: notification.userType, deviceToken: { $ne: null, $ne: '' } });
            const usersToNotify = users.filter(user => user.receiveNotifications);

            const userTokens = usersToNotify.map(user => user.deviceToken);
            console.log(userTokens, "users token>>>>>>>>>>>>>>>>>>");
            if (!userTokens) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "user tokens are empty array");
            }

            await sendPushNotification(userTokens, notification);

            const notificationPromises = users.map(user => {
                const userNotification = new pushNotificationModel({
                    userId: user._id,
                    notificationId: notificationId,
                    title: notification.title,
                    content: notification.content,
                    userType: notification.userType,
                    notificationType: notification.notificationType
                    // sentAt: new Date(),
                    // status: 'sent'
                });

                return userNotification.save();
            });

            await Promise.all(notificationPromises);

            const updatedNotification = await notificationModel.findByIdAndUpdate(notificationId, { updatedAt: new Date() }, { new: true });

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification resend successfully", updatedNotification);
        }

        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }

    }

}