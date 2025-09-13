const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const salonBannerModel = require('../../models/salon.banner.model');
const userModel = require('../../models/user.model');
const salonModel = require('../../models/salon.model');
const reviewModel = require('../../models/review.model');
const { ObjectId } = require('mongodb');
const serviceModel = require('../../models/salonService.model');



module.exports = {

    salonHome: async (req, res) => {
        try {
            let userId = req.query.checkUser._id;
            let user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }
           // var search = {};
           // var searchCriteria = { $and: [] };
        //    const searchCriteria = {
        //      $and: []
        // };
        const matchCriteria = {
            isDeleted: false
        };
            var sort = {
                recommended: -1
            };
            const { longitude, latitude, salonName, city, serviceType, serviceCategory, salonService } = req.query;
            const maxDistance = req.query.maxDistance || 5000;
            // let userLongitude = Number(longitude);
            // let userLatitude = Number(latitude);
            let userRating = parseFloat(req.query.userRating);

            if (salonName) {
                matchCriteria.salonName = { $regex: new RegExp(salonName, 'i') };
            }

            // if (serviceCategory) {
            //     const categories = serviceCategory.split(',').map(category => category.trim());
            //     console.log("Trimmed Categories:", categories);
            //     const categoryRegexPatterns = categories.map(category => new RegExp(`^${category}$`, 'i'));
            //     console.log("Regex Patterns:", categoryRegexPatterns);
            //     matchCriteria.serviceCategory = { $in: categoryRegexPatterns };
            // }
            if (serviceCategory) {
                const categories = serviceCategory.split(',').map(category => category.trim());
                const categoryRegexPatterns = categories.map(category => new RegExp(`^${category}$`, 'i'));
                matchCriteria.serviceCategory = { $in: categoryRegexPatterns };
            }

            // if (city) {
            //     search["address.city"] ={$in: city.map((city)=>(new RegExp(city, 'i')))} ;
            // }
            if (serviceType) {
                const types = serviceType.split(',').map(type => type.trim());
                const typeRegexPatterns = types.map(type => new RegExp(`^${type}$`, 'i'));
                matchCriteria.serviceType = { $in: typeRegexPatterns };
            }

            if (city) {
                const cities = city.split(',').map(city => city.trim());
                const cityRegexPatterns = cities.map(city => new RegExp(`^${city}$`, 'i'));
                matchCriteria["address.city"] = { $in: cityRegexPatterns };
            }
    
            
    
            // Add search criteria for salonService
            // if (salonService) {
            //     const services = salonService.split(',').map(service => service.trim());
            //     const serviceRegexPatterns = services.map(service => new RegExp(`^${service}$`, 'i'));
            //     searchCriteria.$and.push({ "serviceDetails.serviceType": { $in: serviceRegexPatterns } });
            // }
            if (salonService) {
                const services = salonService.split(',').map(service => service.trim());
                const serviceRegexPatterns = services.map(service => new RegExp(`^${service}$`, 'i'));
                matchCriteria["services.serviceName"] = { $in: serviceRegexPatterns };
            }
    
            // Add search criteria for userRating
            // if (userRating) {
            //     const minRating = parseFloat(userRating);
            //     searchCriteria.$and.push({ overallRating: { $gte: minRating, $lt: minRating + 0.5 } });
            // }
            if (userRating) {
                const minRating = parseFloat(userRating);
                matchCriteria.overallRating = { $gte: minRating, $lt: minRating + 0.5 };
            }

       
           
           
            // if (serviceCategory) {
            //     const categories = serviceCategory.split(',').map(category => category.trim());
            //     const regexPatterns = categories.map(category => new RegExp(`^${category}$`, 'i'));
            //     searchCriteria.$and.push({ serviceCategory: { $in: regexPatterns } });
            // }

            // if (serviceType) {
            //     search.serviceType = { $regex: new RegExp(serviceType, 'i') }
            // }

            // if (salonService) {
            //     search["serviceDetails.serviceType"] = { $regex: new RegExp(salonService, 'i') }
            // }

            // if (userRating) {
            //     search.overallRating = {
            //         $gt: userRating,
            //         $lt: userRating + 0.5
            //     }
            // }

            //console.log("Search Criteria:", search);
            const search={};
            if(req.query.region){
                search['address.city'] = { $regex: new RegExp(req.query.region, 'i') };
            }
            
            
            let nearbySalons = await salonModel.aggregate([
                {$match:search},
                // {
                //     $geoNear: {
                //         near: {
                //             type: 'Point',
                //             coordinates: [userLongitude, userLatitude],
                //         },
                //         distanceField: 'distance',
                //         spherical: true,
                //         minDistance: 0,
                //         maxDistance: maxDistance * 1000                          //5km by default
                //     },
                // },
               { $lookup: {
                    from: "salonservices",
                    localField: "_id",
                    foreignField: "salonId",
                    as: "services"
                  }},
               // { $match: search },
                {$match: matchCriteria},
                { $match: { isDeleted: false } },
                { $sort: sort }
            ]);
                 
            console.log("salons are:", nearbySalons);
                
            const data = {
                total: nearbySalons.length,
                result: nearbySalons
            }

            console.log(nearbySalons, "nearby salons>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    
    addReview: async (req, res) => {
        try {
            const userId = req.query.checkUser._id;
            const user = await userModel.findOne({ _id: userId });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }
            const salon = await salonModel.findOne({ _id: req.body.salonId });
            if (!salon) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Salon not found");
            }

            const { rating, review } = req.body;
            const addReview = new reviewModel({
                userId: userId,
                salonId: salon._id,
                review,
                rating
            });

            const saveReview = await addReview.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Review added", saveReview);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }

    },




    salonFilters: async (req, res) => {
        try {
            const serviceTypes = await salonModel.distinct('serviceType');
            console.log(serviceTypes)
            const serviceCategory = await salonModel.distinct('serviceCategory');
            console.log(serviceCategory);
            const cities = await salonModel.distinct('address.city');
            console.log(cities)
            const serviceDetails = await serviceModel.distinct('serviceName');
            console.log(serviceDetails);
            const ratings = await salonModel.distinct('overallRating', { overallRating: { $ne: null } });


            const data = {
                city: cities,
                serviceCategory: serviceCategory,
                serviceTypes: serviceTypes,
                salonService: serviceDetails,
                ratings: ratings
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }

        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>")
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    viewReview: async (req, res) => {
        try {
            const salonId = req.query.salonId;
            const data = await reviewModel.aggregate([
                { $match: { salonId: new ObjectId(salonId) } },

                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
                {
                    $project: {
                        'review': 1,
                        'rating': 1,
                        'createdAt':1,
                        'users.name': 1
                    }
                }
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    vewServices: async (req, res) => {
        try {
            const salonId = req.query.salonId;
            const data = await serviceModel.aggregate([
                {$match: { salonId: new ObjectId(salonId) } },
                {$lookup:
                    {
                        from: "subservices",
                        localField: "_id",
                        foreignField: "serviceId",
                        as: "subservices"
                      }
                 },
                // {$project:{
                //     serviceDetails: 1
                // }}
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    viewAboutUs: async (req, res) => {
        try {
            const salonId = req.query.salonId;
            const data = await salonModel.aggregate([
                {$match: {_id: new ObjectId(salonId)}},
                {$project:{
                    aboutUs: 1
                }}
            ]);

            console.log(data, "data>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched successfully", data)
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },







}