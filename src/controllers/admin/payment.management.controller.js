const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const deliveryChargeModel = require('../../models/deliveryCharge.model');
const adminModel = require('../../models/admin.model');
const returnDaysModel = require('../../models/returnDays.model');
const transactionModel = require('../../models/transaction.model');



module.exports = {
   
    setDeliveryCharge: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }
            const { setDeliveryChrage, costForCod } = req.body;
            const addDeliveyCharge = new deliveryChargeModel({
                setDeliveryChrage, 
                costForCod
            })

            const saveDeliveryCharge = await addDeliveyCharge.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Delivery charges added successfully", saveDeliveryCharge);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    editDeliveryCharge: async (req, res) => {
        try {
            const deliveryCharge = await deliveryChargeModel.findOne({ _id: req.body._id });
            if (!deliveryCharge) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Not found")
            };

            const updatedData = await deliveryChargeModel.findOneAndUpdate(
                { _id: req.body._id },
                { $set: req.body },
                { new: true, runValidators: true }
            );


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated", updatedData);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    updateReturnDays: async (req, res) => {
        try {
            const { returnDays } = req.body;
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }

            // Assuming there's only one document for global return days
            let returnDaysDocument = await returnDaysModel.findOne();

            if (!returnDaysDocument) {
                // If no document exists, create a new one
                returnDaysDocument = new returnDaysModel({
                    addedId: adminId,
                    returnDays
                });
            }

            returnDaysDocument.returnDays = returnDays;
            await returnDaysDocument.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data added", returnDaysDocument)
        }


        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    transactionList: async (req, res) => {
        try {
            let adminId = req.query.checkUser._id;
            let admin = await adminModel.findOne({
                _id: adminId
            });
            if (!admin) {
                return responseMessage.responseHandlerWithData(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            var dateQuery = {};
            let limit = parseInt(req.query.limit) || 10;
            let page = parseInt(req.query.page) || 1;
            let skip = (page - 1) * 10;
            let sort = {
                createdAt: -1
            };




            if (req.query.startDate && req.query.endDate) {
                const endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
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


            const result = await transactionModel.aggregate([

                {
                    $lookup: {
                        from: 'users',
                        localField: 'userId',
                        foreignField: '_id',
                        as: 'user'
                    }
                },
                {
                    $lookup: {
                        from: 'orders',
                        localField: 'orderId',
                        foreignField: '_id',
                        as: 'orders'
                    }
                },
                {
                    $project: {
                        "user.customerId": 1,
                        "user.name": 1,
                        "user.gender": 1,
                        "user.email": 1,
                        "user.dob": 1,
                        "user.contact": 1,
                        "orders": 1,
                        "userId": 1,
                        "orderId": 1,
                        "transactionNo": 1,
                        "amount": 1,
                        "paymentStatus": 1,
                    }
                },
                // { $match: search },
                { $match: dateQuery },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ])


            const total = await transactionModel.find().countDocuments();
            console.log(total,"total>>>>>>>>>>>>>>>>")

            const data = {
                total:total,
                totalDocuments: result.length,
                result: result,
                page,
                limit
            };

            const message = result.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);

        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }



}

