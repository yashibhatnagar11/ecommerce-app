const responseMessage = require("../../utils/responseMessage");
const statusCode = require("../../utils/httpResponseCode");
const utils = require("../../utils/utilityMethod");
const { body, check, oneOf, validationResult } = require("express-validator");
const userModel = require("../../models/user.model");
const errorFormatter = ({ location, msg, param, value, nestedErrors }) => {
  return `${location}[${param}]: ${msg}`;
};
let bcrypt = require("bcrypt");
const otpModel = require("../../models/otp.model");
const userNotificationModel = require("../../models/pushNotification.model");
const { signupNotification } = require("../../utils/notification");

module.exports = {
  signupUser: async (req, res, next) => {
    try {
      const { name, address, gender, dob, email, contact, city, image } =
        req.body;
      let crewOrderNo = await userModel.find().countDocuments();
      let countCust = crewOrderNo + 1;
      const user = await userModel.findOne({ email: email });
      if (user) {
        return responseMessage.responseHandlerWithMessage(
          res,
          statusCode.ISUSEREXIST,
          "Email already exists"
        );
      }

      const savedData = new userModel({
        customerId: `custId-${countCust}`,
        slNo: countCust,
        name,
        address,
        gender,
        dob,
        email,
        contact,
        city,
        image,
        // loc: {
        //     type: 'Point',
        //     coordinates: [longitude, latitude]              // Assuming longitude and latitude are provided
        // }
        //loc: { type: 'Point', coordinates: [0.00, 0.00] },
      });

      const insertedData = await savedData.save();

      const token = await utils.getJwtToken({
        _id: insertedData._id.toString(),
      });

      console.log(token, "token>>>>>>>>>>>>>>>>");

      const result = await userModel.findByIdAndUpdate(
        insertedData._id,
        {
          $push: {
            jwtToken: token,
            deviceToken: req.body.deviceToken,
          },
          $set: {
            deviceType: req.body.deviceType,
          },
        },
        {
          new: true,
        }
        // {
        //     new: true,
        // }
      );

      responseMessage.responseHandlerWithData(
        res,
        statusCode.SUCCESS,
        "User registered successfully",
        result
      );

      const deviceToken = req.body.deviceToken; // Assuming device token is sent in the request body
      // const title = 'Registration Successful';
      const pushMessage =
        "Welcome to Cosmetic App, We're glad to have you here.";
      await signupNotification(deviceToken, pushMessage);

      const notificationData = {
        userId: insertedData._id,
        userType: user.userType,
        content: pushMessage,
        notificationType: "others",
        createdAt: new Date(),
      };

      // Save the notification data to your notifications collection
      const newNotification = new userNotificationModel(notificationData);
      await newNotification.save();

      // responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "User registered successfully", result);
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  loginWithPhone: async function (req, res) {
    try {
      const { contact } = req.body;

      let user = await userModel.findOne({
        contact: contact,
        isActive: true,
        isDeleted: false,
      });
      if (user) {
        if (user.isDeleted === true && user.isActive === false) {
          return res
            .status(401)
            .json({
              code: 401,
              message: "Your account has been disabled and deleted ",
            });
        } else if (user.isActive === false) {
          return res
            .status(401)
            .json({ code: 401, message: "This account has been disabled" });
        } else if (user.isDeleted === true) {
          return res
            .status(401)
            .json({ code: 401, message: "This account has been deleted" });
        }
      }
      if (!user) {
        return res
          .status(404)
          .json({ code: 404, message: "User does not exist", data: [] });
      }

      const isPasswordValid = await utils.compareEncryptString(
        password,
        user.password
      );

      if (!isPasswordValid) {
        return responseMessage.responseHandlerWithMessage(
          res,
          401,
          `Please enter valid credentials`
        );
      } else {
        let token = await utils.getJwtToken({
          userType: user.userType,
          _id: user._id.toString(),
        });

        let result = await userModel.findByIdAndUpdate(
          {
            userType: user.userType,
            _id: user._id,
          },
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

        return responseMessage.responseHandlerWithData(
          res,
          statusCode.SUCCESS,
          "You have successfully logged in",
          result
        );
      }
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  sendOtpOnPhone: async (req, res) => {
    try {
      const { contact } = req.body;
      let existingUser = await otpModel.findOne({ contact });
      const user = await userModel.findOne({ contact });
      const otp = Math.floor(Math.random() * (9999 - 1000 + 1) + 1000);
      if (existingUser) {
        // Update the existing document with the new OTP
        existingUser.otp = otp;
        await existingUser.save();
      } else {
        // Create a new document with the contact and OTP
        const addOtp = new otpModel({
          contact,
          otp: otp,
        });
        await addOtp.save();
      }

      const data = {
        contact: req.body.contact,
        otp: otp,
        userExist: !!existingUser,
        user: user,
      };

      return responseMessage.responseHandlerWithData(
        res,
        statusCode.SUCCESS,
        "Otp sent successfully",
        data
      );
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  verifyOtp: async (req, res) => {
    try {
      const { contact, otp } = req.body;
      const User = await otpModel.findOne({ contact: contact });
      console.log(User.otp);
      const user = await userModel.findOne({
        contact: contact,
        isDeleted: false,
      });
      console.log(user, "user>>>>>>>>>>>>>");

      console.log(user, "user>>>>>>>>>>>>>");
      if (User && User.otp === otp) {
        if (user) {
          User.isVerify = true;
          await User.save();
          const result = {
            contact: req.body.contact,
            otp: otp,
            isVerify: true,
            userExist: true,
            user: user,
          };
          return responseMessage.responseHandlerWithData(
            res,
            statusCode.SUCCESS,
            "User exists and OTP verified successfully",
            result
          );
        } else {
          const result = {
            contact: req.body.contact,
            otp: otp,
            isVerify: true,
            userExist: false,
            //user: null
          };
          return responseMessage.responseHandlerWithData(
            res,
            statusCode.SUCCESS,
            "User does not exist",
            result
          );
        }
      } else if (user && user.otp !== req.body.otp) {
        return responseMessage.responseHandlerWithMessage(
          res,
          statusCode.INVALIDREQUEST,
          "OTP does not match"
        );
      }
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  getProfile: async (req, res) => {
    try {
      const userId = req.query.checkUser._id;
      const user = await userModel.findById({ _id: userId });
      if (!user) {
        return responseMessage.statusCode(
          res,
          statusCode.RESULTNOTFOUND,
          "User not found"
        );
      }

      return responseMessage.responseHandlerWithData(
        res,
        statusCode.SUCCESS,
        "User found",
        user
      );
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  editProfile: async (req, res) => {
    try {
      const userId = req.query.checkUser._id;
      const user = await userModel.findOne({ _id: userId, isActive: true });
      if (!user) {
        return responseMessage.responseHandlerWithMessage(
          res,
          statusCode.RESULTNOTFOUND,
          "User not found"
        );
      }
      let updatableData = {};
      const query = { _id: req.query.checkUser._id, isActive: true };

      if (query) {
        if (req.body.name) {
          updatableData.name = req.body.name;
        }
        if (req.body.address) {
          updatableData.address = req.body.address;
        }
        if (req.body.email) {
          updatableData.email = req.body.email;
        }
        if (req.body.dob) {
          updatableData.dob = req.body.dob;
        }
        if (req.body.gender) {
          updatableData.gender = req.body.gender;
        }
        if (req.body.contact) {
          updatableData.contact = req.body.contact;
        }
        if (req.body.image) {
          updatableData.image = req.body.image;
        }
        if (req.body.city) {
          updatableData.city = req.body.city;
        }

        const updatedData = await userModel.findOneAndUpdate(
          query,
          updatableData,
          { new: true }
        );

        if (updatedData) {
          return responseMessage.responseHandlerWithData(
            res,
            statusCode.SUCCESS,
            "Profile updated successfully",
            updatedData
          );
        }
      } else {
        return responseMessage.responseHandlerWithData(
          res,
          statusCode.SUCCESS,
          "Data not found"
        );
      }

      const deviceToken = user.deviceToken; // Assuming device token is sent in the request body
      // const title = 'Registration Successful';
      const pushMessage = "Your profile information has been updated.";
      await signupNotification(deviceToken, pushMessage);

      const notificationData = {
        userId: insertedData._id,
        userType: user.userType,
        content: pushMessage,
        createdAt: new Date(),
      };

      // Save the notification data to your notifications collection
      const newNotification = new userNotificationModel(notificationData);
      await newNotification.save();
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  logout: async (req, res) => {
    try {
      // let userId = req.query.checkUser._id;
      // let checkUser = await userModel.findOne({ _id: userId });
      // if (!checkUser) {
      //     return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid Token");
      // }
      // const result = await userModel.findByIdAndUpdate({ _id: userId }, { $set: { jwtToken: " " } }, { new: true });

      // return responseMessage.responseHandlerWithMessage(res, statusCode.SUCCESS, "Logout successfully", result);

      //let userId = req.query.checkUser._id;
      let token = req.body.jwtToken;

      console.log(token, "token>>>>>>>>");
      let deviceToken = req.body.deviceToken;

      // let checkUser = await userModel.findOne({ _id: userId });
      let checkUser = await userModel.findOne({ jwtToken: token });
      if (!checkUser) {
        return responseMessage.responseHandlerWithMessage(
          res,
          statusCode.INVALIDREQUEST,
          "Invalid Token"
        );
      }

      // Remove the specific JWT token
      await userModel.findOneAndUpdate(
        { jwtToken: token },
        { $pull: { jwtToken: token } },
        { new: true }
      );

      // If deviceToken is provided, remove it as well
      if (deviceToken) {
        await userModel.findOneAndUpdate(
          { deviceToken: deviceToken },
          { $pull: { deviceToken: deviceToken } },
          { new: true }
        );
      }

      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.SUCCESS,
        "Logout successfully"
      );
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },

  deleteUser: async (req, res) => {
    try {
      const userId = req.query.checkUser._id;
      const user = await userModel.findOne({ _id: userId });
      if (!user) {
        return responseMessage.responseHandlerWithMessage(
          res,
          statusCode.RESULTNOTFOUND,
          "User not found"
        );
      }

      user.isDeleted = true;
      user.email = "";
      await user.save();

      const deviceToken = user.deviceToken; // Assuming device token is sent in the request body
      // const title = 'Registration Successful';
      const pushMessage =
        "Your account has been deactivated. We're sorry to see you go.";
      await signupNotification(deviceToken, pushMessage);

      const notificationData = {
        userId: user._id,
        userType: user.userType,
        content: pushMessage,
        notificationType: "others",
        createdAt: new Date(),
      };

      // Save the notification data to your notifications collection
      const newNotification = new userNotificationModel(notificationData);
      await newNotification.save();
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.SUCCESS,
        "User deleted successfully"
      );
    } catch (error) {
      console.log(error, "error>>>>>>>>>>>>>>>>>");
      return responseMessage.responseHandlerWithMessage(
        res,
        statusCode.ERROR,
        "Oops something went wrong!"
      );
    }
  },
};
