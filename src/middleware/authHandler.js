var jwt = require('jsonwebtoken');
const response = require("../utils/responseMessage");
// const User = require('../models/user.model');
const Admin = require('../models/admin.model');
const User = require('../models/user.model');
 



module.exports = {

     adminAuth: async (req, res, next) => {
          try {
               // response.log("Token is==========>", req.headers.authorization)
               if (!req.headers.authorization) {
                    // response.log("Token is missing")
                    return response.responseHandlerWithMessage(res, 401, "Something went wrong,Token is missing");
               }
               jwt.verify(req.headers.authorization, `sUpER@SecReT`, async (error, result) => {
                    if (error) {
                         // response.log("Invalid Token1",)
                         return response.responseHandlerWithMessage(res, 401, "Invalid Token");
                    }

                    let query = {
                         jwtToken: req.headers.authorization
                    }
                    // console.log(query,"query>>>>>>");
                    let checkUser = await Admin.findOne(query);
                    // console.log("chk", checkUser)
                    if (!checkUser) {
                         // response.log("Invalid Token2")
                         return response.responseHandlerWithMessage(res, 401, "Invalid Token");
                    }

                    if (checkUser.status == 'Inactive') {
                         response.log("You have blocked by administrator");
                         return response.responseHandlerWithMessage(res, 401, "Your account have been disabled by administrator due to any suspicious activity");
                    }
                    // checkUser.userType = 'Admin'
                    // req.query = checkUser
                    // req.query = Object.assign(req.query,checkUser)
                    req.query.checkUser = checkUser



                    //update last activity status

                    let updateToken = await Admin.findOneAndUpdate({ _id: checkUser._id }, { $set: { liveStatus: 'Online', lastActivityTimeStamp: +new Date() } }, { new: true })
                    //  console.log(updateToken,">>>>>>>>");
                    // console.log('stamp updated--->',+new Date())
                    next();
               })
          } catch (error) {
               // response.log("Error is============>", error)
               return response.responseHandlerWithMessage(res, 500, "Internal server error");
          }
     },




     appAuth: async (req, res, next) => {
          try {
              
               if (!req.headers.authorization) {
                   
                    return response.responseHandlerWithMessage(res, 401, "Something went wrong,Token is missing");
               }
               jwt.verify(req.headers.authorization, `sUpER@SecReT`, async (error, result) => {
                    if (error) {
                       
                         return response.responseHandlerWithMessage(res, 401, "Invalid Token");
                    }
                    let checkUser = await User.findOne({jwtToken: req.headers.authorization})
                   
                    if (!checkUser) {
                         
                         return response.responseHandlerWithMessage(res, 401, "Invalid Token");
                    }
                    // console.log(checkUser);
                    if (checkUser.isActive == false) {
                         // response.log("You have blocked by administrator")
                         return response.responseHandlerWithMessage(res, 401, "Your account have been disabled by administrator due to any suspicious activity");
                    }
                    if (checkUser.isDeleted == true) {
                         // response.log("Your has been deleted by administrator")
                         return response.responseHandlerWithMessage(res, 401, "Your account have been deleted by administrator due to any suspicious activity");
                    }
                    checkUser.userType = 'crew'
                    // req.query = checkUser
                    // req.query = Object.assign(req.query,checkUser)
                    req.query.checkUser = checkUser



                    //update last activity status

                     let updateToken = await User.findOneAndUpdate({ _id: checkUser._id }, { $set: { liveStatus: 'Online', lastActivityTimeStamp: +new Date() } }, { new: true })

                    // console.log('stamp updated--->',+new Date())
                    next();
               })
          } catch (error) {
               response.log("Error is============>", error)
               return response.responseHandlerWithMessage(res, 500, "Internal server error");
          }
     },
}