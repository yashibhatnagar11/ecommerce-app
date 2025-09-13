const mongoose = require('mongoose');
const activitySchema = new mongoose.Schema({
    subadminId:{
        type:mongoose.Types.ObjectId,
        ref:"admin"
    },
    method: {
        type: String,
        
    },
    url: {
        type: String,
    },
    moduleName:{
        type:String
    },
    // requestBody:{
    //      type:Object
    // },
    // requestQuery:{
    //      type:Object
    // },
    activity:{
        type:String
    },
    },{
        timestamps:true
    }
    
    
)


const activityModel = new mongoose.model('activities',activitySchema);
module.exports = activityModel;