const mongoose = require('mongoose');
const serviceSchema = new mongoose.Schema({
    salonId: {
        type: mongoose.Types.ObjectId,
        ref: 'salons'
    },
    //    services: [{
    //         slNo: {
    //             type: Number
    //         },
    //         serviceName: {
    //             type: String
    //         },
    //         isDeleted: {
    //             type: Boolean,
    //             default: false
    //         },
    //         isActive: {
    //             type: Boolean,
    //             default: true
    //         }
    //     }]
    slNo: {
        type: Number
    },
    serviceName: {
        type: String
    },
    isDeleted: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true

    }},{ timestamps: true });


const serviceModel = new mongoose.model('salonService', serviceSchema);
module.exports = serviceModel;
