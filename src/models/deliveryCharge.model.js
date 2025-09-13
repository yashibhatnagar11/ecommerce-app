const mongoose = require('mongoose');
const deliverSchema = new mongoose.Schema({

    setDeliveryChrage: {
        deliveryCharge: Number,
        minAmountForFree: Number
    },
    costForCod: {
        type: Number
    },
},
    {
        timestamps: true
    });



const deliveryChargeModel = new mongoose.model('deliverycharge', deliverSchema);
module.exports = deliveryChargeModel;