const mongoose = require('mongoose');
const salonSchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admins"
    },
    slNo: {
        type: Number
    },
    salonNo: {
        type: String
    },

    salonName: {
        type: String
    },
    city:{
        type:String
    },
    salonNameInSwahili: {
        type: String
    },
    serviceType: {
        type: String,
        enum: ["home service", "at salon", "both"],
        default: "both"
    },
    serviceCategory:{
        type: String,
        enum: ["females","males","both"]
    },
    serviceTypeInSwahili: {
        type: String
    },
    address: {
        street1: String,
        city: String,
        pincode: Number
    },
    addressInSwahili: {
        street1: String,
        city: String,
        pincode: Number
    },
    operatingHours: {
        from: {
            type: String
        },
        to: {
            type: String
        }
    },
    OperatingTimeInSwahili: {
        from: {
            type: String
        },
        to: {
            type: String
        }
    },
    contact: {
        type: Number
    },
    contactInSwahili: {
        type: Number
    },
    recommended: {
        type: Boolean,
        default: true
    },
    aboutUs:{
        type:String
    },
    // serviceDetails: [{
    //     slNo: Number,
    //     serviceType: String,
    //     price: Number
    // }],
    // serviceDetails: [{
    //     slNo: Number,
    //     serviceType: {
    //         type: String,
    //      },
    //     subServices: [{
    //         subServiceName: String,
    //         price: Number
    //     }]
    // }],
    images: [String],
    overallRating: {
        type: Number,
        default:0
    },

    // loc:
    // {
    //     type: { type: String, default: 'Point', enum: ['Point'] },
    //     coordinates: { type: [Number], default: [0, 0] }       // first key is longitude and second is latitude
    // },
    isDeleted: {
        type: Boolean,
        default: false
    },
    isActive: {
        type: Boolean,
        default: true
    }
},
    { timestamps: true }
);


salonSchema.index({ loc: '2dsphere' });

const salonModel = new mongoose.model('salons', salonSchema);
module.exports = salonModel;