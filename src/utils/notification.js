

var admin = require("firebase-admin");
var serviceAccount = require("../configuration/firebase.config.json");

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});
const mongoose = require('mongoose');




const sendPushNotification = async (tokens, notification) => {
    const message = {
        notification: {
            title: notification.title,
            body: notification.content
        },
        // data: {
        //     title: notification.title,
        //     body: notification.content
        // },
        // android: {
        //     notification: {
        //         icon: 'stock_ticker_update',
        //         color: '#7e55c3'
        //     }
        // },
        tokens: tokens 
    };

   try {
         const response = await admin.messaging().sendMulticast(message);
        console.log('Successfully sent message:', response);
        if (response.failureCount > 0) {
            console.log('Failed to send message to some recipients:');
            response.responses.forEach((resp, idx) => {
                if (!resp.success) {
                    console.error(`Error sending message to token ${tokens[idx]}:`, resp.error);
                }
            });
        }
    } catch (error) {
        console.error('Error sending message:', error);
    }
};



const signupNotification = async (tokens,body) => {
    // if (!token) {
    //     console.error('Error: Device token is not provided');
    //     return;
    // }
    // const message = {
    //   notification: {
    //      body:body
    //   },
    //   token: token
    if (!tokens || tokens.length === 0) {
        console.error('Error: Device tokens are not provided');
        return;
    }
    
    const message = {
        notification: {
            body: body
        },
        tokens: tokens  // 'tokens' should be an array of strings
    }


    admin.messaging().sendMulticast(message)
        .then((response) => {
            if (response.failureCount > 0) {
                console.log(`Failed to send notifications to ${response.failureCount} tokens.`);
                response.responses.forEach((resp, idx) => {
                    if (!resp.success) {
                        console.error(`Error sending to token ${tokens[idx]}: ${resp.error}`);
                    }
                });
            } else {
                console.log('Successfully sent push notifications:', response);
            }
        })
        .catch((error) => {
            console.error('Error sending push notification:', error);
        });
    };

    // admin.messaging().sendMulticast(message)
    //     .then((response) => {
    //         console.log('Successfully sent push notifications:', response);
    //     })
    //     .catch((error) => {
    //         console.error('Error sending push notification:', error);
    //     });
    // };
   
    //console.log(token,"token>>>>>>>>>>>>>>>>>");
    // admin.messaging().send(message)
    //   .then((response) => {
    //     console.log('Successfully sent push notifications:', response);
    //   })
    //   .catch((error) => {
    //     console.error('Error sending push notification:', error);
    //   });
  //};





const cartNotification = async (tokens,title,body) => {
    const message = {
      notification: {
        title:title,
        body:body
      },
      tokens: tokens
    };
   
    console.log(tokens,"token>>>>>>>>>>>>>>>>>");
    admin.messaging().sendMulticast(message)
      .then((response) => {
        console.log('Successfully sent push notifications:', response);
      })
      .catch((error) => {
        console.error('Error sending push notification:', error);
      });
  };



const sendPushNotification1 = async (tokens, notification) => {
    const message = {
        notification: {
            body: notification.body
        },
        tokens: tokens
    };

    try {
        const response = await admin.messaging().sendMulticast(message);
        console.log('Successfully sent push notifications:', response);

        // Handle failure responses, if any
        if (response.failureCount > 0) {
            console.log('Failed to send push notifications to some recipients:');
            response.responses.forEach((resp, idx) => {
                if (!resp.success) {
                    console.error(`Error sending message to token ${tokens[idx]}:`, resp.error);
                }
            });
        }
    } catch (error) {
        console.error('Error sending push notifications:', error);
        throw new Error(`Error sending push notifications: ${error.message}`);
    }
};




module.exports = {
    sendPushNotification,
    signupNotification,
    cartNotification,
    sendPushNotification1
};