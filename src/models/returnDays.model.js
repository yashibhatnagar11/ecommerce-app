const mongoose = require('mongoose');
const returndaysSchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: 'admins'
    },
    returnDays: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
},{timestamps:true});


const returnDaysModel = new mongoose.model('returnDays', returndaysSchema);
module.exports = returnDaysModel;