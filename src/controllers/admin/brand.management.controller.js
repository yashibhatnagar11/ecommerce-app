const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const brandModel = require('../../models/brand.model');
const adminModel = require('../../models/admin.model');
const activityModel = require('../../models/activity.model');





module.exports = {
    addBrand: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;

            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const count = await brandModel.find({ isDeleted: false }).countDocuments();
            const countCust = count + 1;

            const { brandName } = req.body;
            const addBrand = new brandModel({
                addedId: adminId,
                slNo: countCust,
                brandNo: `brand ${countCust}`,
                brandName
            });

            const saveBrand = await addBrand.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Brand added successfully", saveBrand);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    removeBrand: async (req, res) => {
        try {
            const brand = await brandModel.findOne({ _id: req.body.brandId });
            console.log(brand, "brand>>>>>>>>>>>>>>>>>>");
            if (!brand) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Brand not found");
            }

            brand.isDeleted = true;
            await brand.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Brand deleted successfully");
        }
        catch (error) {
            // console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    brandList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }

            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }
            if (req.query.search) {
                search.$or = [
                    {
                        "brandNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "brandName": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },

                ];
            }


            const list = await brandModel.aggregate([
                { $match: search },
                { $match: { isDeleted: false } },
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


            // const total = await brandModel.find({isDeleted:false}).countDocuments();    

            const total = await brandModel.countDocuments({
                ...search,
                isDeleted: false
            });
            
            const data = {
                total: total,
                // total: list.length,
                result: list,
                page,
                limit
            }



            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are:", data);


        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Internal server error");
        }
    }
}