const responseMessage = require("../../utils/responseMessage");
const { body, check, oneOf, validationResult } = require('express-validator');
const statusCode = require("../../utils/httpResponseCode");
const errorFormatter = ({ location, msg, param, value, nestedErrors }) => {
    return `${location}[${param}]: ${msg}`;

};

const staticModel = require('../../models/static.content.model');


module.exports = {
    getStaticContent: async (req, res) => {
        try {
            const type = req.query.type;
            const data = await staticModel.find({ type });
            console.log(data,"data>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Showing content are:", data);
        }
        catch (error) {
            console.log(error,"error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }

    },
}