const mongoose = require('mongoose');
const faqSchema = new mongoose.Schema({

    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admin"

    },
    question: {
        type: String
    },
    description: {
        type: String
    },
    video:{
        type:String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
},
    { timestamps: true });


const faqModel = mongoose.model("FAQ", faqSchema);
module.exports = faqModel;

