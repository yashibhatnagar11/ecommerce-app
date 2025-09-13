const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const categoryModel = require('../../models/productCategory.model');
const adminModel = require('../../models/admin.model');
const subCategoryModel = require('../../models/subCategory.model');
const moment = require('moment');
const { ObjectId } = require('mongodb');



module.exports = {
    addCategory: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const count = await categoryModel.find({ isDeleted: false }).countDocuments();
            countCust = count + 1;
            const { name, image } = req.body;
            const addCategory = new categoryModel({
                addedId: adminId,
                slNo: countCust,
                categoryNo: `cat-${countCust}`,
                name,
                image
            });

            const saveCategory = await addCategory.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Category added successfully", saveCategory);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    deleteCategory: async (req, res) => {
        try {
            const category = await categoryModel.findOne({ _id: req.body.categoryId });
            if (!category) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Category not found");
            }

            category.isDeleted = true;
            await category.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Category deleted successfully", category);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    statusUpdate: async (req, res) => {
        try {
            const category = await categoryModel.findOne({ _id: req.body.categoryId });
            if (!category) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Category not found")
            }
            category.isActive = !category.isActive;
            await category.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Status updated ", category);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    editCategory: async (req, res) => {
        try {
            const category = await categoryModel.findOne({ _id: req.body.categoryId });
            if (!category) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Category not found");
            }
            const data = await categoryModel.findOneAndUpdate(
                { _id: req.body.categoryId },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Category updated successfully", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    categoryList: async (req, res) => {
        try {
            var search = {};
            var dateQuery = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) ||1000 ;
           
            var skip = (page - 1) * limit;
            
            
            var sort = {
                createdAt: -1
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

            const list = await categoryModel.aggregate([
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
        
            const total = await categoryModel.find({isDeleted:false}).countDocuments();    
            const data = {
                total:total,
                total: list.length,
                result: list,
                page,
                limit
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are: ", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    addSubCategory: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found ");
            }

            const category = await categoryModel.findOne({ _id: req.body.categoryId });
            console.log(category, "category>>>>>>>>>>>>>>>>>>>>");
            //console.log(category._id);
            const slNo = await subCategoryModel.find().countDocuments();
            const count = slNo + 1;
            const { name, image } = req.body;
            const addSubCategory = new subCategoryModel({
                slNo: count,
                categoryNo: `Sub-Cat ${count}`,
                categoryId: category._id,
                name,
                image
            });

            const saveSubCategory = await addSubCategory.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub Category added successfully", saveSubCategory);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    deleteSubCategory: async (req, res) => {
        try {
            const subCategory = await subCategoryModel.findOne({ _id: req.body.categoryId });
            if (!subCategory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub category not found");
            }

            subCategory.isDeleted = true;
            await subCategory.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub category deleted successfully", subCategory);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    editSubCategory: async (req, res) => {
        try {
            const subCategory = await subCategoryModel.findOne({ _id: req.body.subCategoryId });
            if (!subCategory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub category not found");
            }
            const data = await subCategoryModel.findOneAndUpdate(
                { _id: req.body.subCategoryId },
                { $set: req.body },
                { new: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub category updated.", data);
        }

        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    statusChange: async (req, res) => {
        try {
            const category = await subCategoryModel.findOne({ _id: req.body.categoryId });
            if (!category) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub category not found");
            }

            category.isActive = !category.isActive;
            await category.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub category status updated", category);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    subCategoryList: async (req, res) => {
        try {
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
                        "categoryNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]
            }


            const list = await subCategoryModel.aggregate([
                { $match: { categoryId: new ObjectId(req.params.categoryId) } },
                { $match: { isDeleted: false } },
                { $match: search },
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

            const total = await subCategoryModel.find({isDeleted:false}).countDocuments();    
            const data = {
                total:total,
                total: list.length,
                result: list,
                page,
                limit
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data);



        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    }




}




