const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const userModel = require('../../models/user.model');
const moment = require('moment');
const orderModel = require('../../models/order.model');
const { default: mongoose } = require('mongoose');
const addressModel = require('../../models/address.model');
//const mongoose = require('mongoose');





module.exports = {
   
    userList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }

            var search = {};
            var dateQuery = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "customerId": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "email": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }
                ];
            }

            if (!req.query.startDate == '' && !req.query.endDate == "") {
                let endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
                console.log("endDates==>", endDate);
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

            const list = await userModel.aggregate([
               {$lookup:
                {
                    from:"addresses",
                    localField:"_id",
                    foreignField:"userId",
                    as:"addresses"
                  }
               },
                { $match: search },
                { $match: { isDeleted: false } },
                { $match: dateQuery },
                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            ]);
            
            const total = await userModel.find({isDeleted:false}).countDocuments();    
            const data = {
                total:total,
                totalDocuments:list.length,
                result:list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res,statusCode.SUCCESS,message,data);

        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    statusChange: async(req,res) => {
        try{
           const user = await userModel.findOne({_id:req.body.userId});
           if(!user) {
            return responseMessage.responseHandlerWithMessage(res,statusCode.RESULTNOTFOUND,"User not found!");
           }

           user.isActive = !user.isActive;
           await user.save();
           return responseMessage.responseHandlerWithMessage(res,statusCode.SUCCESS,"Status updated successfully");
        }
        catch(error){
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res,statusCode.ERROR,"Oops something went wrong!");
        }
    },



    basicDetails: async(req,res) => {
        try{
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findById(adminId);
            if (!admin) {
                return responseMessage.responseHandlerWithData(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const userId = req.query.userId;
            // const contestId = req.query.contestId;
            const BasicDetail = await userModel.findById(userId);
            if (!BasicDetail) {
                return responseMessage.responseHandlerWithData(res, statusCode.RESULTNOTFOUND, "User not found");
            }

            const addresses = await addressModel.find({userId:new mongoose.Types.ObjectId(userId)});
            
            const data = {
                basicDetails:BasicDetail,
                address:addresses
            }
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Detail of users are:",data);
        }
        catch(error){
           // console.log(error,"error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res,statusCode.ERROR,"Oops something went wrong!");
        }
    },



    orderHistory: async(req,res) => {
        try{
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findById(adminId);
            if (!admin) {
                return responseMessage.responseHandlerWithData(res, statusCode.ISUSEREXITS, "Admin not found");
            }

            const userId = req.query.userId;
            // const contestId = req.query.contestId;
            const BasicDetail = await userModel.findById(userId);
            if (!BasicDetail) {
                return responseMessage.responseHandlerWithData(res, statusCode.RESULTNOTFOUND, "User not found");
            } 
            
            var search = {};
            var dateQuery = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "orderNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "email": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }
                ];
            }

            if (!req.query.startDate == '' && !req.query.endDate == "") {
                let endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
                console.log("endDates==>", endDate);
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

            const list = await orderModel.aggregate([
                {$match:{userId:new mongoose.Types.ObjectId(userId)}},
                // {$lookup:{
                //     from
                // }}
                { $match: search },
                // { $match: { isDeleted: false } },
                { $match: dateQuery },
                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            ]);

            const data = {
                totalDocuments:list.length,
                result:list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res,statusCode.SUCCESS,message,data);
            
        }
        catch(error){
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res,statusCode.ERROR,"Oops something went wrong!");
        }
    }
}