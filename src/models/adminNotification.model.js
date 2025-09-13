const mongoose = require('mongoose');
const notificationSchema = new mongoose.Schema({
    addedId:{
        type:mongoose.Types.ObjectId,
        ref:'admin'
    },
    notificationType:{
        type:String,
        default:"offer"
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



const notificationModel = mongoose.model('adminnotification', notificationSchema);
module.exports = notificationModel;
