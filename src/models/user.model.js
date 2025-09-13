const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    customerId: {
        type: String
    },
    slNo: {
        type: Number
    },
    name: {
        type: String
    },
    address: {
        type: String
    },
    gender: {
        type: String,
        enum: ["male", "female", "others"],
        default: "others"
    },
    dob: {
        type: String,
        trim: true,
    },
    email: {
        type: String
    },
    password: {
        type: String,
        trim: true,
    },
    plainPassword: {
        type: String,
        trim: true
    },
    contact: {
        type: Number
    },
    city: {
        type: String
    },
    countryCode: {
        type: Number
    },
    image: {
        type: String
    },
    jwtToken: [{
        type: String,
    }],
    deviceType: {
        type: String,
        trim: true,
        default: ''
    },
    deviceToken:[ {
        type: String,
        trim: true,
        default: ''
    }],
    // loc: {
    //     type: { type: String, default: 'Point', enum: ['Point'] },
    //     coordinates: { type: [Number], default: [0, 0] }     //first is longitude and second is latitude
    // },
    otp: {
        type: Number,
        default: 1234
    },
    receiveNotifications: {
        type: Boolean,
        default: true
    },
    receiveOfferNotifications:{
        type:Boolean,
        default:true
    },
    userType: {
        type: String,
        enum:["new user","others"],
        default: "new user"
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
},
    { timestamps: true });


//userSchema.index({ loc: '2dsphere' });

const userModel = mongoose.model('users', userSchema);
module.exports = userModel;