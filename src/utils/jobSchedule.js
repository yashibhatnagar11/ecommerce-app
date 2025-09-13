const schedule = require('node-schedule');
const cartModel = require('../models/cart.model');
const userModel = require('../models/user.model');
const { sendPushNotification1 } = require('../utils/notification');
const responseMessage = require('../utils/responseMessage');
const statusCode = require('../utils/httpResponseCode');
const pushNotificationModel = require('../models/pushNotification.model');






const sendCartNotifications = async () => {
    try {
        const carts = await cartModel.find({ isActve: true, isDeleted: false }).populate('userId');

        const notifications = carts.map(cart => {
            const user = cart.userId;
            const tokens = [user.deviceToken];
            const notification = {
                body: `You have items waiting in your cart. Complete your purchase before they run out!`,
            };

            return sendPushNotification1(tokens, notification);
        });

        const usersToNotify = await userModel.find({ receiveNotifications: true, deviceToken: { $ne: null, $ne: '' } });

        // Prepare tokens for users who should receive notifications
        const userTokens = usersToNotify.map(user => user.deviceToken);

        // Handle case where no users are found to notify
        if (!userTokens || userTokens.length === 0) {
            console.log("No users to notify");
            return;
        }

        // Save notifications to pushNotificationModel for each user
        const notificationPromises = usersToNotify.map(user => {
            const userNotification = new pushNotificationModel({
                userId: user._id,
                content: `You have items waiting in your cart. Complete your purchase before they run out!`,
                userType: user.userType,
                notificationType: "others"
            });
            return userNotification.save();
        });

        // Execute all notifications and saving asynchronously
        await Promise.all([...notifications, ...notificationPromises]);
        console.log('All cart notifications sent and saved successfully.');
    }
    catch (error) {
        console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
    }
}




const job = schedule.scheduleJob('0 9 * * *', function () {
    console.log('Running daily cart notification job');
    sendCartNotifications();
});