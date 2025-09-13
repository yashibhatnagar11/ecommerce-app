const activityLog = require('../models/activity.model');



const logActivity = async (req, res, next) => {
    try {
        const { method, originalUrl } = req;
        const subadminId = req.subadminId; 
        // /api -> /order => Order Management 
        // Post -> create /
        // p -> update 
        const moduleName = extractModuleName(originalUrl);
        const activity = extractActivity(originalUrl);
        const addactivityLog = new activityLog({
            subadminId,
            method,
            url: originalUrl,
            moduleName,
            activity
            
        });
        //req.activityLog=addactivityLog;
        await addactivityLog.save();
        next();
    } 
    catch (error) {
        console.log(error,"error>>>>>>>>>>>>>>>>>>>>");
        next(error);
    }
};



const extractModuleName = (url) => {
    const adminIndex = url.indexOf('/admin/');
    if (adminIndex !== -1) {
        const moduleNameStart = adminIndex + '/admin/'.length;
        const moduleNameEnd = url.indexOf('/', moduleNameStart);
        const moduleName = url.substring(moduleNameStart, moduleNameEnd);
        return `${moduleName} Management`;     // Append "Management" to the extracted moduleName
    }
    return '';
};


// const extractActivity = (url) => {
//     const lastSlashIndex = url.lastIndexOf('/');
//      if (lastSlashIndex !== -1) {
//         return url.substring(lastSlashIndex + 1); // Extract the substring after the last slash
//      }
//     return '';
// }

const extractActivity = (url) => {
    const lastSlashIndex = url.lastIndexOf('/');
    
    if (lastSlashIndex !== -1) {
        // Find the substring starting from after the last slash
        const substringAfterSlash = url.substring(lastSlashIndex + 1);
        
        // Find the index of the next question mark (?) in this substring
        const questionMarkIndex = substringAfterSlash.indexOf('?');
        
        if (questionMarkIndex !== -1) {
            // Extract the substring between the last slash and the question mark
            return substringAfterSlash.substring(0, questionMarkIndex);
        } else {
            // If no question mark found, return the entire substring after the last slash
            return substringAfterSlash;
        }
    }
    
    return '';
}


module.exports = logActivity;