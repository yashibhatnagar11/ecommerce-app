const mongoose = require("mongoose");
const otp = new mongoose.Schema({
    contact: { 
        type: Number
     },
    
    isVerify: { 
        type: Boolean, 
        default: false },
    otp:{
        type:Number
    }
   
    
}, {
    
    timestamps: true,
});

const otpModel=mongoose.model("otp", otp);
module.exports =otpModel;
