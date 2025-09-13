const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const salonBannerModel = require('../../models/salon.banner.model');
const bannerModel = require('../../models/banner.model');




module.exports = {
    salonBannerList: async(req,res) => {
        try{
           var search = {};

           if(req.query.city){
               search.city = { $regex: new RegExp(req.query.city, 'i') };
           }

           const banners = await salonBannerModel.aggregate([
                {$match:search},
                {$match:{isDeleted:false}}
           ])

           const data = {
              total: banners.length,
              result: banners
           }
           return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS,"Banners are:",data);
        }
        catch(error){
            console.log(error,"error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!");
        }
    },

   

    cityList: async(req,res) => {
        try{
            const cities = await salonBannerModel.distinct('city');
            console.log(cities);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS,"Cities are:",cities);
        }
        catch(error){
            console.log(error,"error>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!");
        }
    }
    


    // bannerList: async(req,res) => {
    //     try{
    //        const banners = await bannerModel.find({isDeleted:false});
    //        if(!banners){
    //         return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND,"Banners are not available");
    //        }

    //        const data = {
    //         total: banners.length,
    //         result: banners
    //        }

    //        return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Banners are: ",data);
    //     }
    //     catch(error){
    //         console.log(error,"error>>>>>>>>>>>>>");
    //         return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!");
    //     }
    // }
}