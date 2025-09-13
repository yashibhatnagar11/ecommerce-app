const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const userNotificationModel = require('../../models/pushNotification.model');
const userModel = require('../../models/user.model');
const {sendPushNotification} = require('../../utils/notification');






module.exports = {

    notificationList: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            console.log(userId, "userId")
            const list = await userNotificationModel.aggregate([
                { $match: { userId: userId } },
               
            {
                $group: {
                    _id: userId,  // Group all documents on a particular user id
                    notifications: { $push: "$$ROOT" }  // Push all documents into an array called 'notifications'
                }
            },
            {
                $addFields: {
                    notificationCount: { $size:'$notifications'      //count number of notifications on that user
                        // $size: {
                        //     $filter: {
                        //         input: "$notifications",
                        //         as: "notification",
                        //         // cond: { $eq: ["$$notification.isRead", false] }
                        //     }
                        // }
                    }
                }
            },
            {
                $project: {
                    notifications: 1,  // Include the notifications array
                    notificationCount: 1  // Include the notificationCount field
                }
            }
            ]);

           // console.log(list, "list");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", list);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    updateNotificationPreference: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const { receiveNotifications,receiveOfferNotifications } = req.body;
            const user = await userModel.findByIdAndUpdate(userId, 
                { $set:req.body }, 
                { new: true });

            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification preference updated.", user);
        }
        catch (error) {
            console.error('error', error);
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Failed to update notification preference");
        }
    },



    readNotification: async (req, res) => {
        try {
            const notificationId = req.query.notificationId;
            console.log(notificationId,"notificationId>>>>>>>>>>>>>>>>>>");
            const notification = await userNotificationModel.findByIdAndUpdate(notificationId, { isRead: true }, { new: true });
            console.log(notification,"notification>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Notification read successfully", notification);
        }

        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    notificationTest: async(req,res) => {
        try{
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "user not found");
            }

            const title = 'Notification Test';
            const content = 'Notification test content';
            const tokens = [user.deviceToken];

            await sendPushNotification(tokens, { title, message: content });

            console.log(`Test notification sent to user: ${user._id}`);
            return responseMessage.responseHandlerWithData(res, 200, 'Notification sent successfully!', user);
        }
        catch(error){
            console.log(error,"error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!")
        }
    }



}
