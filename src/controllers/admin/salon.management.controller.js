const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const salonModel = require('../../models/salon.model');
const adminModel = require('../../models/admin.model');
const reviewModel = require('../../models/review.model');
const serviceModel = require('../../models/salonService.model');
const subServiceModel = require('../../models/salonSubService.model');
const { ObjectId } = require('mongodb')



module.exports = {
    addSalon: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            const slNo = await salonModel.find({ isDeleted: false }).countDocuments();
            const count = slNo + 1;
            const { salonName, salonNameInSwahili, serviceType, serviceTypeInSwahili, address, addressInSwahili,
                operatingHours, OperatingTimeInSwahili, contact, contactInSwahili, images,
                 aboutUs, serviceCategory } = req.body;

            const addSalon = new salonModel({
                addedId: adminId,
                salonNo: `sal-${count}`,
                slNo: count,
                salonName, salonNameInSwahili, serviceType, serviceTypeInSwahili, address, addressInSwahili,
                operatingHours, OperatingTimeInSwahili, contact, contactInSwahili, images, aboutUs, serviceCategory,
                // loc: { type: 'Point', coordinates: [longitude, latitude] 
                
            });

            const saveSalon = await addSalon.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon added successfully", saveSalon);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },





    deleteSalon: async (req, res) => {
        try {
            const salon = await salonModel.findOne({ _id: req.body.salonId });
            console.log(salon, "salon>>>>>>>>>>");
            if (!salon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Salon not found");
            }

            salon.isDeleted = true;
            await salon.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Salon deleted successfully");

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");

        }
    },


    statusUpdate: async (req, res) => {
        try {
            const salon = await salonModel.findOne({ _id: req.body.salonId });
            if (!salon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Salon not found");
            }
            salon.isActive = !salon.isActive;
            await salon.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Salon status updated successfully");

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");

        }
    },


    editSalon: async (req, res) => {
        try {
            const salon = await salonModel.findOne({ _id: req.body.salonId });
            if (!salon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Salon not found");
            }
            const data = await salonModel.findOneAndUpdate(
                { _id: req.body.salonId },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon updated.", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    salonList: async (req, res) => {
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
                        "salonNo": {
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

            const list = await salonModel.aggregate([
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
                },
                {$lookup:{
                    from: "salonservices",
                    localField: "_id",
                    foreignField: "salonId",
                    as:"services",
                    pipeline:[
                      {$lookup:{
                        from: "subservices",
                         localField: "_id",
                         foreignField: "serviceId",
                         as:"sub-services",
                      }}
                    ]
                }},
                {
                    $lookup: {
                        from: 'reviews',
                        localField: '_id',
                        foreignField: 'salonId',
                        as: 'reviews'
                    }
                },

                {
                    $addFields: {
                        // overallRating: { $avg: '$reviews.rating' }
                        overallRating: { $ifNull: [{ $avg: '$reviews.rating' }, 0] }
                    }
                },
                {
                    $project: {
                        reviews: 0
                    }
                },


            ]);

            list.forEach(async (salon) => {
                await salonModel.findByIdAndUpdate(salon._id, { overallRating: salon.overallRating });
            });

            const total = await salonModel.find({ isDeleted: false }).countDocuments();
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
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    viewReview: async (req, res) => {
        try {
            const { salonId } = req.query.salonId;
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
                        "rating": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "review": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]

            }


            const data = await reviewModel.aggregate([
                { $match: { salonId: new ObjectId(salonId) } },
                { $match: search },
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "user"
                    }
                }
            ]);

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    addService: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            const salon = await salonModel.findOne({ _id: req.body.salonId });
            const { slNo, serviceName } = req.body;

            const addService = new serviceModel({
                addedId: adminId,
                salonId: salon._id,
                slNo,
                serviceName
            });

            const saveService = await addService.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon Service added successfully", saveService);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    addSubService: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }
            const service = await serviceModel.findOne({ _id: req.body.serviceId });
            const { subServices } = req.body;

            const addSubService = new subServiceModel({
                addedId: adminId,
                serviceId: service._id,
                subServices
            });

            const saveSubService = await addSubService.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Salon Sub Service added successfully", saveSubService);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    serviceList: async (req, res) => {
        try {
            const salonId = req.query.salonId;
            const list = await serviceModel.aggregate([
                { $match: { salonId: new ObjectId(salonId) } },
                { $match: { isDeleted: false } }
            ]);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Services are:", list);
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
                ;
        }
    },


    deleteService: async (req, res) => {
        try {
            const service = await serviceModel.findOne({ _id: req.body._id });
            console.log(service, "services>>>>>>>>>>");
            if (!service) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Service not found");
            }

            service.isDeleted = true;
            await service.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Service deleted successfully");
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    deleteSubService: async (req, res) => {
        try {
            const subService = await subServiceModel.findOne({ _id: req.body._id });
            console.log(subService, "services>>>>>>>>>>");
            if (!subService) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Service not found");
            }

            subService.isDeleted = true;
            await subService.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Sub-Service deleted successfully");
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    subServiceList: async (req, res) => {
        try {
            const serviceId = req.query.serviceId;
            const list = await subServiceModel.aggregate([
                { $match: { serviceId: new ObjectId(serviceId) } },
                { $match: { isDeleted: false } }
            ]);

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub-Services are:", list);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    editService: async (req, res) => {
        try {
            const service = await serviceModel.findOne({ _id: req.body._id });
            if (!service) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Service not found");
            }

            const data = await serviceModel.findOneAndUpdate(
                { _id: req.body._id },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Service updated.", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    },


    editSubService: async (req,res) => {
        try{
            const subService = await subServiceModel.findOne({ _id: req.body._id });
            if (!subService) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Sub-Service not found");
            }

            const data = await subServiceModel.findOneAndUpdate(
                { _id: req.body._id },
                { $set: req.body },
                { new: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub Services updated.", data);
        }
        catch(error){
                console.log(error,"error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!")
        }
    },



    salonSubServiceList: async(req,res) => {
        try{
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            };
            const salonId = req.query.salonId;
            console.log(salonId,"salonId>>>>>>>>>>>>>>>>>>>>>");
            
            const list = await salonModel.aggregate([
                {
                    $match: {
                        _id: new ObjectId(salonId),
                        isDeleted: false
                    }
                },
                {
                    $lookup: {
                        from: 'salonservices',
                        localField: '_id',
                        foreignField: 'salonId',
                        as: 'services'
                    }
                },
                {
                    $unwind: '$services'
                },
                {
                    $lookup: {
                        from: 'subservices',
                        localField: 'services._id',
                        foreignField: 'serviceId',
                        as: 'subServices'
                    }
                },
                {
                    $unwind: '$subServices'
                },
                {
                    $group: {
                        _id:"$_id" ,
                        allSubServices: { $push: '$subServices' }
                    }
                },
                {
                    $project: {
                        _id: 0,
                        allSubServices: 1
                    }
                },
                {
                    $unwind:"$allSubServices"
                },
                {
                    $replaceRoot:{
                        newRoot:"$allSubServices"
                    }
                },

                {$limit:limit},
                
            ]);

           
            const data = {
                total: list.length,
                result:list,
                page,
                limit
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS,"Data fetched successfully",data);
        }
        catch(error){
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!")
        }

    }
    }


