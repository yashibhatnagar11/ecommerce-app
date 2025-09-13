const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const staticModel = require('../../models/static.content.model');
const adminModel = require('../../models/admin.model');
const faqModel = require('../../models/faq.model');



module.exports = {
    getStaticContent: async (req, res) => {
        try {
            const type = req.query.type;
            if (type) {
               const data = await staticModel.find({ type });
               return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing content are:", data);
            } else {
               const  data = await staticModel.find();
               return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing content are:", data);
            }
            
            
        }
        catch (error) {
           // console.log(error, "error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    editStaticContent: async (req, res) => {
        try {
            const content = await staticModel.findOne({ _id: req.body.contentId });
            if (!content) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.DATAMISSING, "Content is not available");
            }
            const data = await staticModel.findOneAndUpdate({ _id: req.body.contentId }, { $set: req.body }, { new: true });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Content updated successfully", data);
        }
        
        catch(error) {
        //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
    }
},





addFaq: async (req, res) => {
    try {
        const addedId = req.query.checkUser._id;
        
        const admin = await adminModel.findOne(
            { _id: addedId }
        );

        if (!admin) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
        }
        const { question, description, video } = req.body;
        const addFaq = new faqModel({
            addedId: addedId,
            question,
            description,
            video
        });

        const saveFaq = await addFaq.save();
        return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Faq added successfully ", saveFaq);

    }
    catch (error) {
        //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, 'Oops something went wrong!');
    }
},

editFaq: async (req, res) => {
    try {
        const result = await faqModel.findOne({ _id: req.body.faqId });
        if (!result) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.DATAMISSING, "Faq is not available");
        }
        const data = await faqModel.findOneAndUpdate(
            { _id: req.body.faqId }, 
            { $set: req.body }, 
            { new: true });
        return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Faq  updated successfully", data);
    }
    catch (error) {
         //console.log(error,"error>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
    }

},


deleteFaq: async (req, res) => {
    try {
        const result = await faqModel.findOne({ _id: req.body.faqId });
        if (!result) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Faq is not available");
        }

        result.isDeleted = true;
        await result.save();

        return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Faq deleted successfully", result);

    }
    catch (error) {
        // console.log(error,"error>>>>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
    }
},



list: async (req, res) => {
    try {
        let addedId = req.query.checkUser._id;
        const admin = await adminModel.findOne(
            { _id: addedId }
        );

        if (!admin) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
        }

        const list = await faqModel.find({ isDeleted: false });
        return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing contents are:", list);
    }
    catch (error) {
        // console.log(error, "error>>>>>>>>>>>>>>>>>>>>>");
        return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
    }
}



}