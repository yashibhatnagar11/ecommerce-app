const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Types.ObjectId,
        ref:'users'
    },
    notificationId:{
        type:mongoose.Types.ObjectId,
        ref:'adminnotifications'
    },
    slNo:{
        type:Number
    },
    title:{
        type:String
    },
    content:{
        type:String
    },
    notificationType:{
        type:String,
        default:"offer"
    },
    userType:{
        type:String,
        enum:["new user","others","all"]
    },
    isActive:{
        type:Boolean,
        default:true
    },
    isDeleted:{
        type:Boolean,
        default:false
    },
    isRead:{
        type:Boolean,
        default: false
    }
},
{
     timestamps: true
});



const userNotificationModel = mongoose.model('userNotifications', notificationSchema);
module.exports = userNotificationModel;
