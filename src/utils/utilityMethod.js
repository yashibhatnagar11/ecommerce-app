const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
// const config = require('../config/config')
module.exports = {

     

     encryptPassword: async (data) => {
          let salt = await bcrypt.genSalt(10)
          if (salt) {
               let hash = await bcrypt.hash(data, salt)
               if (hash) {
                    return hash
               }
               else
                    return err
          }
          else
               return err
     },

     async comparePassword(candidatePassword, userPassword) {
          console.log(candidatePassword, userPassword)
          return new Promise((resolve, reject) => {
               bcrypt.compare(candidatePassword, userPassword, ((err, isSame) => {
                    if (err) {
                         reject(err);
                    } else if (!isSame) {
                         resolve(false);
                    } else {
                         resolve(true);
                    }
               }));
          });

     },

     async otpGenerator(length,) {
          let otp = '';
          let val;
          val = Math.floor(100000 + Math.random() * 900000);
          val = String(val);
          otp = val.substring(0, 6);
          return parseInt(otp);
     },
     async otpExpiration() {

          const expiration_time = new Date().getTime() + 5 * 60000;
          //  console.log(expiration_time,"expiration_time");
          if (expiration_time) {
               return expiration_time;
          }
          return false

     },




     getJwtToken: async (data) => {
          let token = await jwt.sign(
               {
                    data: data,
                    exp: Date.now() + 60 * 60 * 1000,
               },
               'sUpER@SecReT');
          return token
     },


     

     formatDate: async (date) => {
          const day = date.getDate().toString().padStart(2, '0');
          const month = (date.getMonth() + 1).toString().padStart(2, '0');
          const year = date.getFullYear().toString();
          return `${day}-${month}-${year}`; // Keep the format as "dd-MM-yyyy"
     },


     // async jwtToken(data){
     //      var jwtToken = jwt.sign({
     //           "_id": insertedData._id
     //      }, `sUpER@SecReT`);
     //      responseMessage.log("Jwt Token is=========>", jwtToken)
     //      let result = await USER.findByIdAndUpdate({
     //           _id: insertedData._id.toString()
     //      }, {
     //           $set: {
     //                jwtToken: jwtToken,
     //                deviceType: req.body.deviceType,
     //                deviceToken: req.body.deviceToken,

     //           }
     //      }, {
     //           new: true
     //      });
     // }



}