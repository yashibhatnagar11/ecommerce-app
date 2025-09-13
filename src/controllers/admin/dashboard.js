const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const userModel = require('../../models/user.model');
const orderModel = require('../../models/order.model');
const categoryModel = require('../../models/productCategory.model');


module.exports = {
    allRecords: async (req, res) => {
        try {
            var dateQuery = {};

            if (!req.query.startDate == '' && !req.query.endDate == "") {
                let endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
                console.log("endDates==>", endDate);
                dateQuery.createdAt = {
                    $gte: new Date(req.query.startDate),
                    $lte: endDate
                };
            }

            else {

                if (req.query.timeFrame === "Today") {
                    let setTodayDate = new Date();
                    setTodayDate.setHours(0, 0, 0, 0); // Start of the day
                    let todayDate = new Date();
                    todayDate.setHours(23, 59, 59, 999); // End of the day
                    dateQuery.createdAt = {
                        $gte: setTodayDate,
                        $lte: todayDate
                    };
                } else if (req.query.timeFrame === "Week") {
                    let weekDate = new Date(moment().startOf('isoWeek').format());
                    let todayDate = new Date();
                    todayDate.setHours(23, 59, 59, 999); // End of the day
                    dateQuery.createdAt = {
                        $gte: weekDate,
                        $lte: todayDate
                    };
                } else if (req.query.timeFrame === "Month") {
                    let monthDate = new Date(moment().clone().startOf('month').format());
                    let todayDate = new Date();
                    todayDate.setHours(23, 59, 59, 999); // End of the day
                    dateQuery.createdAt = {
                        $gte: monthDate,
                        $lte: todayDate
                    };
                }
            }

            var getTotalUsers = await userModel.find({
                $and: [
                    { isDeleted: false },
                    dateQuery]
            }).countDocuments();
            
            
            //console.log(getTotalCourtOrders)
            var getTotalOrders = await orderModel.find().countDocuments();
            
            
            
            var getConfirmedOrders = await orderModel.find(
                {
                    $and: [
                        { orderStatus: "confirmed" },
                        dateQuery]
                }).countDocuments();



                
            var getShippedOrders = await orderModel.find(
                {
                    $and: [
                        { orderStatus: "shipped" },
                        dateQuery]
                }).countDocuments();


            

            var getCompletedOrders = await orderModel.find(
                {
                    $and: [
                        { orderStatus: "delivered" },
                        dateQuery]
                }).countDocuments();



            var getReturnedOrders = await orderModel.find(
                {
                    $and: [
                        { orderStatus: "returned" },
                        dateQuery]
                }).countDocuments();

            
            var getProductCategory = await categoryModel.find(
                {
                    $and: [
                        { isDeleted: false },
                        dateQuery]
                }).countDocuments();

            
            
            var getTotalRevenue = await orderModel.aggregate([
                    {
                        $match: {
                            $and: [
                                dateQuery
                            ]
                        }
                    },
                    {
                        $group: {
                            _id: null,
                            totalRevenue: { $sum: "$totalPrice" }
                        }
                    }
                ]);
           
              

           
           
                let result = {
                totalUserCount: getTotalUsers,
                totalOrdersCount: getTotalOrders,
                totalConfirmedOrdersCount: getConfirmedOrders,
                totalShippedOrdersCount: getShippedOrders,
                totalCompletedOrdersCount: getCompletedOrders,
                totalReturnedOrdersCount: getReturnedOrders,
                totalCategoryCount: getProductCategory,
                totalRevenue : getTotalRevenue
            }


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Records found :", result);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }
}