const mongoose = require('mongoose');
 const staticSchema = new mongoose.Schema({
    title: {        
        type: String
    },
    description: {
        type: String
    },
    type: {
        type: String
    },
    question:{
        type:String
    },
    video:{
        type:String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isDelete: {
        type: Boolean,
        default: false
    },
},
{timestamps:true}
 );

 const staticModel = new mongoose.model('staticContent',staticSchema);
 module.exports = staticModel;



 (async () => {
    try {

        const existingData = await staticModel.find();
        if (existingData.length === 0) {
            const staticData = [
                {
                    "title": "Privacy Policy",
                    "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean euismod bibendum laoreet. Proin gravida dolor sit amet lacus accumsan et viverra justo commodo. Proin sodales pulvinar sic tempor. Sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Nam fermentum, nulla luctus pharetra vulputate, felis tellus mollis orci, sed rhoncus pronin sapien nunc accuan eget",
                    "type": "privacy_policy",
                },
                {
                    "title": "Terms and Conditions",
                    "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean euismod bibendum laoreet. Proin gravida dolor sit amet lacus accumsan et viverra justo commodo. Proin sodales pulvinar sic tempor. Sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Nam fermentum, nulla luctus pharetra vulputate, felis tellus mollis orci, sed rhoncus pronin sapien nunc accuan eget",
                    "type": "terms_conditions",
                },
                {
                    "title": "Contact Us",
                    "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean euismod bibendum laoreet. Proin gravida dolor sit amet lacus accumsan et viverra justo commodo. Proin sodales pulvinar sic tempor. Sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Nam fermentum, nulla luctus pharetra vulputate, felis tellus mollis orci, sed rhoncus pronin sapien nunc accuan eget",
                    "type": "contact_us",
                },
                {
                    "title": "About Us",
                    "description": "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean euismod bibendum laoreet. Proin gravida dolor sit amet lacus accumsan et viverra justo commodo. Proin sodales pulvinar sic tempor. Sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Nam fermentum, nulla luctus pharetra vulputate, felis tellus mollis orci, sed rhoncus pronin sapien nunc accuan eget",
                    "type": "about_us",
                },
                
            ];

            const data = await staticModel.create(staticData);
            console.log(data,"data>>>>>>>>>>>>>>>>>>");
        } else {
           // return responseMessege.log("Static content already exists. No need to create.");
         }
    } catch (error) {
        //return responseMessege.responseHandlerWithMessage(res,statusCode.ERROR,"Internal server error");
    }
})();




