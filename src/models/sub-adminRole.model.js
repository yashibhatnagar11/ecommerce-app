const mongoose = require('mongoose');
const roleSchema = new mongoose.Schema({
    addedId: {
        type: mongoose.Types.ObjectId,
        ref: "admin"
    },
    roleName: {
        type: String,

    },
    slNo: {
        type: Number
    },
    roleId: {
        type: String
    },

    subAdminRightAccess: [{
        name: { type: String },
        isRead: {
            type: Boolean,
            default: false
        },
        fullaccess: {
            type: Boolean,
            default: false
        },
        
    }],

    isActive: {
        type: Boolean,
        default: true
    },

    isDeleted: {
        type: Boolean,
        default: false
    }
},

    { timestamps: true }
);



const role = new mongoose.model('roles', roleSchema);
module.exports = role;