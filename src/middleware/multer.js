const multer = require('multer');
const multerS3 = require('multer-s3');
const AWS = require('aws-sdk');
const { uploadImages } = require('../controllers/admin/product.catalogue.management');
require('dotenv').config();



















const upload = multer({ storage: multer.memoryStorage() });

module.exports = upload;

