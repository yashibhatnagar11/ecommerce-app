const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const utils = require("../../utils/utilityMethod");
const bcrypt = require('bcrypt')
const { body, check, oneOf, validationResult } = require('express-validator');

const errorFormatter = ({ location, msg, param, value, nestedErrors }) => {
    return `${location}[${param}]: ${msg}`;

};




module.exports = {
    login: async (req, res) => {
        try {
            const { email, password } = req.body;
            let admin = await adminModel.findOne({ email: email }).select([
                '+password',
            ]);
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, `Email not found`);
            }

            const isPasswordValid = await utils.comparePassword(
                password,
                admin.password,
            );

            if (!isPasswordValid) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, `Incorrect email or password`);
            } else {
                let token = await utils.getJwtToken({
                    _id: admin._id.toString()
                });

                let result = await adminModel.findByIdAndUpdate(
                    { _id: admin._id },

                    {
                        $set: {
                            jwtToken: token,
                            deviceType: req.body.deviceType,
                            deviceToken: req.body.deviceToken,
                        }
                    },

                    {
                        new: true
                    }
                );


                let data = {
                    email: admin.email,
                    _id: admin._id,
                    token: result.jwtToken,


                };

                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "You have successfully logged in", data);
            }
        }
        catch (error) {
            // console.log(error,"error>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops, something went wrong");
        }

    },



    sendOtpOnEmail: async (req, res) => {
        try {

            let checkUser = await adminModel.findOne({
                "email": req.body.email
            })
            if (!checkUser) {
                responseMessage.log("Invalid User email");
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid email");
            }
            var random = Math.floor(100000 + Math.random() * 900000)
            let otp = random.toString().substring(0, 6);
            let result = await adminModel.updateOne({
                "email": req.body.email
            }, {
                $set: {
                    otp: otp
                }
            }, {
                new: true
            })

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Otp has been sent on your registered email", {
                "otp": otp,
                "email": req.body.email
            });
        }
        catch (error) {
            // console.log(error,"error>>>>>>>>>>>>>>>>>>>>>");
            return response.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    resetPassword: async (req, res) => {
        try {

            let checkUser = await adminModel.findOne({
                "email": req.body.email
            })
            if (!checkUser) {
                responseMessage.log("Invalid User email");
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid email");
            }
            let updatedData = {
                password: await utils.encryptPassword(req.body.password)
            }
            let result = await adminModel.updateOne({
                "email": req.body.email
            }, {
                $set: updatedData
            })
            //  responseMessage.log("Password Reset successfully", result)
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Password reset successfully");

        } catch (error) {

            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }

    },


    changePassword: async (req, res) => {
        try {
            const { email, oldpassword, newpassword } = req.body;
            const user = await adminModel.findOne({ email });
            if (!user) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "User not found");
            }
            const passwordMatch = await bcrypt.compare(oldpassword, user.password);
            if (!passwordMatch) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.DATAMISSING, "Password doesn't match");
            }
            const password = await bcrypt.hash(newpassword, 10);
            user.password = password;
            await user.save();
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Password changed successfully", user);
        }

        catch (error) {
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong");
        }
    },


    logout: async (req, res) => {
        try {
            let userId = req.query.checkUser._id;
            let checkUser = await adminModel.findOne({ _id: userId });
            if (!checkUser) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid Token");
            }
            const result = await adminModel.findByIdAndUpdate({ _id: userId }, { $set: { jwtToken: " " } }, { new: true });
            return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Logout successfully", result);

        }
        catch (error) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops, something went wrong");
        }

    },


    profile: async (req, res) => {
        try {

            let result = await adminModel.findOne({ _id: req.query.checkUser._id });
            if (result) {
                result.password = "";
                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Admin Found", result);

            } else {
                return responseMessage.responseHandlerWithMessage(res, statusCode.DATAMISSING, 'Admin not found')

            }

        } catch (error) {
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");

        }
    },


    updateProfile: async (req, res) => {
        try {
            const userData = await adminModel.findOne({ _id: req.query.checkUser._id, });

            if (!userData) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, 'User not found');
            }

            let updatableData = {};
            const query = { _id: req.query.checkUser._id, };

            if (query) {
                if (req.body.fullName) {
                    updatableData.fullName = req.body.fullName;
                }
                if (req.body.contact) {
                    updatableData.contact = req.body.contact;
                }
                if (req.body.address) {
                    updatableData.address = req.body.address;
                }
                if (req.body.email) {
                    updatableData.email = req.body.email;
                }

                const job_update = await adminModel.findOneAndUpdate(query, updatableData, { new: true });
                job_update.password = "",
                    job_update.plainPassword = ""
                if (job_update) {
                    return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Data updated successfully', job_update);
                }
            } else {
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, 'Data not found');
            }
        } catch (error) {
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, 'Oops something went wrong!');
        }
    },


}