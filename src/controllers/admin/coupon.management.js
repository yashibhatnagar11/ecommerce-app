const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const couponModel = require('../../models/coupon.model');




module.exports = {
    addCoupon: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            const slno = await couponModel.find({ isDeleted: false }).countDocuments();
            const count = slno + 1;
            const { promoCode, productCategory, discountType, discountValue, validFrom, validTill, minPurchase,
                couponUsedTime, termsConditions, userType } = req.body;
            const addCoupon = new couponModel({
                addedId: admin._id,
                slNo: count,
                promoCode,
                productCategory,
                discountType,
                discountValue,
                validFrom,
                userType,
                validTill,
                minPurchase,
                couponUsedTime,
                termsConditions
            });

            const savedCoupon = await addCoupon.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Coupon added successfully", savedCoupon);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");

        }
    },


    editCoupon: async (req, res) => {
        try {
            const coupon = await couponModel.findOne({ _id: req.body.couponId });
            console.log(coupon, "coupon>>>>>>>>>>>>>>>>>>>>>");
            if (!coupon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Coupon not found");
            }

            const data = await couponModel.findOneAndUpdate(
                { _id: req.body.couponId },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Coupon updated successfully", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    statusUpdate: async (req, res) => {
        try {
            const coupon = await couponModel.findOne({ _id: req.body.couponId });
            if (!coupon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Coupon not found");
            }

            coupon.isActive = !coupon.isActive;
            await coupon.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Coupon status updated");
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteCoupon: async (req, res) => {
        try {
            const coupon = await couponModel.findOne({ _id: req.body.couponId });
            if (!coupon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Coupon not found.");
            }

            coupon.isDeleted = true;
            await coupon.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Coupon deleted.");
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    couponList: async (req, res) => {
        try {
            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            };

            if (req.query.search) {
                search.$or = [
                    {
                        "couponCode": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "salonName": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]
            }


            const list = await couponModel.aggregate([
                { $match: { isDeleted: false } },
                { $match: search },
                {
                    $lookup: {
                        from: "categories",
                        localField: "productCategory",
                        foreignField: "_id",
                        as: "category"
                    }
                },
                {
                    $lookup: {
                        from: 'orders', 
                        localField: '_id',
                        foreignField: 'promoCodeId',
                        as: 'coupons'
                    }
                },
                {
                    $addFields: {
                        couponCount: { $size: '$coupons' }
                    }
                },
                {
                    $project: {
                        'coupons': 0
                    }
                },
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


            const total = await couponModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,
                totaldocuments: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);
        }

        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    }


}