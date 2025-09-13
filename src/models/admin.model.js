const mongoose = require('mongoose');
const utils = require("../utils/utilityMethod");
//const Schema = mongoose.Schema;


const adminSchema = new mongoose.Schema({
    adminType: {
        type: String,
        enum: ["admin", "sub-admin"],
        default: "admin"
    },
    roleId:{
        type:mongoose.Types.ObjectId,
        ref:"roles"
    },

    fullName:{
         type: String,
         default:""
    },
    subAdminId:{
        type:String
    },
    slNo:{
        type:Number
    },
    email: {
        type: String,
    },
    password: {
        type: String,
    },
    contact: {
        type: Number,
        default:""

    },
    address:{
        type:String,
        default:""

    },
    plainpassword:{
        type:String
    },
    image: {
        type: String,
        default:""
    },
    isDeleted: {
       type:Boolean,
       default: false
    },
    isActive: {
        type: Boolean,
        default:true
    },
    jwtToken: {
        type: String,
   },
    deviceType: {
        type: String,
        trim: true,
        default: ''
    },
    deviceToken: {
        type: String,
        trim: true,
        default: ''
    },
    otp: {
        type: Number
    },
    
}, {
    timestamps: true
});



const adminModel = new mongoose.model('admins', adminSchema);
module.exports = adminModel;



(async () => {
    try {
        const existingAdmin = await adminModel.findOne({adminType:"admin"});
        console.log(existingAdmin);
        if (!existingAdmin) {
            
            const encryptedPassword = await utils.encryptPassword("Admin@123");

            if (!encryptedPassword) {
                console.log("Error encrypting password");
            } else {
                const newAdmin = new adminModel({
                    email: "cosmetic@admin.com",
                    password: encryptedPassword,
                   
                });

                try {
                    const savedAdmin = await newAdmin.save();
                    console.log("Admin created successfully");
                    console.log("Admin data is==========>", savedAdmin);
                } catch (error) {
                    console.log("Error in creating admin", error);
                }
            }
        }
    } catch (error) {
        console.log("Error:", error);
    }
})();
