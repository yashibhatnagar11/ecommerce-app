const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const salonBannerModel = require('../../models/salon.banner.model');
const bannerModel = require('../../models/banner.model');
const categoryModel = require('../../models/productCategory.model');
const subCategoryBannerModel = require('../../models/sub-category.banner.model');
const subCategoryModel = require('../../models/subCategory.model');




module.exports = {
    addSalonBanner: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const slNo = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000);
            const { title, image, city } = req.body;
            const addSalonBanner = new salonBannerModel({
                salonNo: slNo,
                title,
                image,
                city
            });

            const saveBanner = await addSalonBanner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon banner added successfully", saveBanner);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    removeSalonBanner: async (req, res) => {
        try {
            const banner = await salonBannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found");
            }

            banner.isDeleted = true;
            await banner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner deleted successfully", banner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    statusChange: async (req, res) => {
        try {
            const banner = await salonBannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found");
            }

            banner.isActive = !banner.isActive;
            await banner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner deleted successfully", banner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }

    },


    editSalonBanner: async (req, res) => {
        try {
            const banner = await salonBannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found");
            }

            const data = await salonBannerModel.findOneAndUpdate(
                { _id: req.body.bannerId },
                { $set: req.body },
                { new: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon Banner updated successfully", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    salonBannerList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }
            const search = {};
            const page = req.query.page || 1;
            const limit = req.query.limit || 10;
            const skip = (page - 1) * limit;
            const sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "salonNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "title": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },

                ];
            }

            const list = await salonBannerModel.aggregate([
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

            const total = await salonBannerModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,
                // total: list.length,
                result: list
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are:", data);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    addBanner: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            // const category = await categoryModel.findOne({ _id: req.body.categoryId });
            // console.log(category, "category>>>>>>>>>>>>>>>>>>>>>>");
            let categoryId = null;
            if (req.body.categoryId) {
                const category = await categoryModel.findOne({ _id: req.body.categoryId });
                console.log(category, "category>>>>>>>>>>>>>>>>>>>>>>");
                if (!category) {
                    return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Category not found");
                }
                categoryId = category._id;
            }

            const slNo = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000);
            const { title, bannerType, image, url, categoryType } = req.body;
            const addBanner = new bannerModel({
                addedId: adminId,
                bannerNo: slNo,
                title,
                bannerType,
                image,
                url,
                categoryType,
                categoryId: categoryId
            });

            const saveBanner = await addBanner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banners added successfully", saveBanner);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    deleteBanner: async (req, res) => {
        try {
            const banner = await bannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found!");
            }

            banner.isDeleted = true;
            await banner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner removed successfully", banner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    statusUpdate: async (req, res) => {
        try {
            const banner = await bannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found!");
            }

            banner.isActive = !banner.isActive;
            await banner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner status changed successfully", banner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    editBanner: async (req, res) => {
        try {
            const banner = await bannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found");
            }

            const data = await bannerModel.findOneAndUpdate(
                { _id: req.body.bannerId },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner updated successfully", data);
        }
        catch (error) {
            // console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    bannerList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }
            const search = {};
            var dateQuery = {};
            const page = req.query.page || 1;
            const limit = req.query.limit || 10;
            const skip = (page - 1) * limit;
            const sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "bannerNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "title": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    // {
                    //     "bannerType": {
                    //         $regex: req.query.search,
                    //         $options: 'i'
                    //     }
                    // },

                ];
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

            if (req.query.bannerType) {
                search.bannerType = { $regex: new RegExp(req.query.bannerType, 'i') };
            }

            const list = await bannerModel.aggregate([
                { $match: search },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "categories",
                        localField: "categoryId",
                        foreignField: "_id",
                        as: "categories"
                    }
                },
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

            const total = await bannerModel.find({ isDeleted: false }).countDocuments();

            const data = {
                total: total,
                totaldocuments: list.length,
                result: list
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are:", data);

        }


        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    addSubCategoryBanner: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const slNo = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000);
            // const subCategory = await subCategoryModel.findOne({ _id: req.body.subCategoryId });
            // console.log(subCategory, "sub category >>>>>>>>>>>>>>>>>>>>>>");
            let subCategoryId = null;
            if (req.body.subCategoryId) {
                const subCategory = await subCategoryModel.findOne({ _id: req.body.subCategoryId });
                console.log(subCategory, "category>>>>>>>>>>>>>>>>>>>>>>");
                if (!subCategory) {
                    return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "subCategory not found");
                }
                subCategoryId = subCategory._id;
            }

            const banner = await bannerModel.findOne({ _id: req.body.bannerId });
            console.log(banner, "banner>>>>>>>>>>>>>>>>>>>>>>");

            const { title, image, url, subCategoryType } = req.body;
            const addBanner = new subCategoryBannerModel({
                addedId: admin._id,
                bannerNo: `banner-${slNo}`,
                bannerType: banner.bannerType,
                bannerId: banner._id,
                title,
                image,
                subCategoryType,
                subCategoryId: subCategoryId,
                url
            });

            const saveBanner = await addBanner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner added successfully", saveBanner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    deleteSubCategoryBanner: async (req, res) => {
        try {
            const banner = await subCategoryBannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found!");
            }

            banner.isDeleted = true;
            await banner.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner removed successfully", banner);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    editSubCategoryBanner: async (req, res) => {
        try {
            const banner = await subCategoryBannerModel.findOne({ _id: req.body.bannerId });
            if (!banner) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Banner not found");
            }

            const data = await subCategoryBannerModel.findOneAndUpdate(
                { _id: req.body.bannerId },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banner updated successfully", data);
        }
        catch (error) {
            // console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    subCategoryBannerList: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found!");
            }
            const search = {};
            const page = req.query.page || 1;
            const limit = req.query.limit || 10;
            const skip = (page - 1) * limit;
            const sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "bannerNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "title": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    // {
                    //     "bannerType": {
                    //         $regex: req.query.search,
                    //         $options: 'i'
                    //     }
                    // },

                ];
            }

            if (req.query.bannerType) {
                search.bannerType = { $regex: new RegExp(req.query.bannerType, 'i') };
            }

            const list = await subCategoryBannerModel.aggregate([
                { $match: search },
                { $match: { isDeleted: false } },
                {
                    $lookup: {
                        from: "banners",
                        localField: "bannerId",
                        foreignField: "_id",
                        as: "banners"
                    }
                },
                {
                    $lookup: {
                        from: "subcategories",
                        localField: "subCategoryId",
                        foreignField: "_id",
                        as: "subcategories"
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

            const total = await subCategoryBannerModel.find({ isDeleted: false }).countDocuments();

            const data = {
                total: total,
                totaldocuments: list.length,
                result: list
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are:", data);

        }

        catch (error) {
            //console.log(MediaError, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    }

}
