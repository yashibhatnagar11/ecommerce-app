const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const subAdminRoleModel = require('../../models/sub-adminRole.model');
const adminModel = require('../../models/admin.model');
const utils = require('../../utils/utilityMethod');
const ActivityLog = require('../../models/activity.model');
const moment = require('moment')



module.exports = {

    addSubAdminRole: async (req, res) => {
        try {
            let addedId = req.query.checkUser._id;
            let admin = await adminModel.findOne({
                _id: addedId
            });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            const slno = await subAdminRoleModel.find({ isDeleted: false }).countDocuments();
            const count = slno + 1;
            const { roleName, subAdminRightAccess } = req.body;
            const roleId = Math.floor(Math.random() * (99999 - 10000 + 1) + 10000);
            const addRole = new subAdminRoleModel({
                addedId: addedId,
                slNo: count,
                roleId: roleId,
                roleName,
                subAdminRightAccess
            });

            const saveRole = await addRole.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub admin role added successfully", saveRole);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteRole: async (req, res) => {
        try {
            const role = await subAdminRoleModel.findOne({ _id: req.body._id });
            console.log(role, "role>>>>>>>>>>>>>>>>>>");
            if (!role) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Role not found");
            }

            role.isDeleted = true;
            await role.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub admin role deleted successfully", role);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    roleStatusChange: async (req, res) => {
        try {
            const role = await subAdminRoleModel.findOne({ _id: req.body._id });
            console.log(role, "role>>>>>>>>>>>>>>>>>>");
            if (!role) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Role not found");
            }

            role.isActive = !role.isActive,
                await role.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Status updated", role);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    editRole: async (req, res) => {
        try {
            const role = await subAdminRoleModel.findOne({ _id: req.body._id });
            if (!role) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Role not exist");
            }

            const data = await subAdminRoleModel.findOneAndUpdate({ _id: req.body._id }, { $set: req.body }, { new: true });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated successfully", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    roleList: async (req, res) => {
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
                        "roleName": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "roleId": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]

            }


            const list = await subAdminRoleModel.aggregate([
                { $match: search },
                { $match: { isDeleted: false } },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);


            const total = await subAdminRoleModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,
                total: list.length,
                result: list,
                page,
                limit
            }

            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    addSubAdmin: async (req, res) => {
        try {
            let subadmin = await adminModel.find().countDocuments();
            let count = subadmin + 1;
            const { fullName, email, contact, userName, password, image } = req.body;
            const encryptedPassword = await utils.encryptPassword(password);
            const admin = await adminModel.findOne({ email: email });
            if (admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.ISUSEREXIST, "Email already exists'");
            }

            const role = await subAdminRoleModel.findOne({ _id: req.body.roleId });
            if (!role) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.ISUSEREXIST, "Role not exist");
            }

            const subAdminId = Math.floor(Math.random() * (99999 - 10000 + 1) + 10000);
            const savedData = new adminModel({
                slNo: count,
                subAdminId: subAdminId,
                roleId: role._id,
                adminType: "sub-admin",
                fullName, email, contact, userName, password: encryptedPassword, image
            });

            const insertedData = await savedData.save();

            const token = await utils.getJwtToken({
                _id: insertedData._id.toString(),
            });

            const result = await adminModel.findByIdAndUpdate(
                insertedData._id,
                {
                    $set: {
                        jwtToken: token,
                        deviceType: req.body.deviceType,
                        deviceToken: req.body.deviceToken,
                    },
                },
                {
                    new: true,
                }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub-admin added successfully", result);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    deleteSubAdmin: async (req, res) => {
        try {
            const subAdminId = req.body._id;
            const subAdmin = await adminModel.findById(subAdminId);
            console.log(subAdmin, "sub admin>>>>>>>>>>>>>>>");
            if (!subAdmin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub admin not found.");
            }

            subAdmin.isDeleted = true;
            subAdmin.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub-admin removed successfully");
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    subAdminStatus: async (req, res) => {
        try {
            const subAdminId = req.body._id;
            const subAdmin = await adminModel.findById(subAdminId);
            console.log(subAdmin, "sub admin>>>>>>>>>>>>>>>");
            if (!subAdmin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub admin not found.");
            }

            subAdmin.isActive = !subAdmin.isActive;
            subAdmin.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub-admin status updated successfully");
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    editSubAdmin: async (req, res) => {
        try {
            const SubAdminId = req.body._id;
            const subAdmin = await adminModel.findById(SubAdminId);
            if (!subAdmin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub admin not found");
            }
            const result = await adminModel.findByIdAndUpdate(SubAdminId, { $set: req.body }, { new: true });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub admin updated successfully", result);
        }
        catch (error) {
            return res.status(500).json({ code: 500, message: "Opss somthing worng" });
        }
    },



    subAdminList: async (req, res) => {
        try {
            const search = {}
            const dateQuery = {}
            const limit = parseInt(req.query.limit) || 10;
            const page = parseInt(req.query.page) || 1;
            const sort = {
                createdAt: -1
            }
            const skip = (page - 1) * limit;

            if (req.query.search) {
                search.$or = [
                    {
                        "subAdminId": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "fullName": {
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
            if (req.query.timeFrame === "Year") {
                let yearStartDate = new Date(new Date().getFullYear(), 0, 1);
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: yearStartDate,
                    $lte: todayDate
                };
            }


            const aggregationPipeline = [
                { $match: search },

                {
                    $match: {
                        adminType: "sub-admin",
                        isDeleted: false
                    }
                },

                { $match: dateQuery },

                {
                    $lookup:
                    {
                        from: "roles",
                        localField: "roleId",
                        foreignField: "_id",
                        as: "roles"
                    }
                },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]


            const total = await adminModel.find({ adminType: "sub-admin", isDeleted: false }).countDocuments();
            const result = await adminModel.aggregate(aggregationPipeline);

            const data = {
                total: total,
                totaldocuments: result.length,
                result: result,
                page,
                limit
            };
            const message = result.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    getAllLogs: async (req, res) => {
        try {
            // const logs = await ActivityLog.find().populate('subadminId');

            let dateQuery = {};
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;


            if (req.query.startDate && req.query.endDate) {
                let endDate = new Date(req.query.endDate);
                endDate.setDate(endDate.getDate() + 1);
                dateQuery.createdAt = {
                    $gte: new Date(req.query.startDate),
                    $lte: endDate
                };
            }

            if (req.query.timeFrame === "Today") {
                let setTodayDate = new Date();
                setTodayDate.setHours(0, 0, 0, 0);
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: setTodayDate,
                    $lte: todayDate
                };
            }

            if (req.query.timeFrame === "Week") {
                let weekStartDate = new Date(moment().startOf('isoWeek').toISOString());
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: weekStartDate,
                    $lte: todayDate
                };
            }

            if (req.query.timeFrame === "Month") {
                let monthStartDate = new Date(moment().startOf('month').toISOString());
                let todayDate = new Date();
                todayDate.setHours(23, 59, 59, 999);
                dateQuery.createdAt = {
                    $gte: monthStartDate,
                    $lte: todayDate
                };
            }



            const logs = await ActivityLog.find(dateQuery).populate('subadminId').skip(skip).limit(limit);

            const totalLogs = await ActivityLog.countDocuments(dateQuery);

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Activity logs are", {
                totalLogs,
                totalPages: Math.ceil(totalLogs / limit),
                currentPage: page,
                logs,
            });
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Activity logs are", logs);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    }






}