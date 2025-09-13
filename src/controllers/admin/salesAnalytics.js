const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const userModel = require('../../models/user.model');
const ExcelJS = require('exceljs');
var fs = require("fs");
const path = require('path');
const moment = require('moment');
const orderModel = require('../../models/order.model');
const productModel = require('../../models/product.model');

const tempDir = path.join(__dirname, 'temp');

// Create the temp directory if it doesn't exist
// if (!fs.existsSync(tempDir)) {
//     fs.mkdirSync(tempDir);
// }



module.exports = {
    userReports: async (req, res) => {
        try {

        let dateQuery = { isDeleted: false }; // Default query

        // Apply filters based on req.query.timeFrame
        if (req.query.timeFrame === "Today") {
            let setTodayDate = new Date();
            setTodayDate.setHours(0, 0, 0, 0);
            let todayDate = new Date();
            todayDate.setHours(23, 59, 59, 999);
            dateQuery.createdAt = {
                $gte: setTodayDate,
                $lte: todayDate
            };
        } else if (req.query.timeFrame === "Week") {
            let weekDate = new Date(moment().startOf('isoWeek').format());
            let todayDate = new Date();
            todayDate.setHours(23, 59, 59, 999);
            dateQuery.createdAt = {
                $gte: weekDate,
                $lte: todayDate
            };
        } else if (req.query.timeFrame === "Month") {
            let monthDate = new Date(moment().clone().startOf('month').format());
            let todayDate = new Date();
            todayDate.setHours(23, 59, 59, 999);
            dateQuery.createdAt = {
                $gte: monthDate,
                $lte: todayDate
            };
        }

        // Fetch users based on the filtered dateQuery
        const users = await userModel.find(dateQuery);
           
            //const users = await userModel.find({isDeleted:false});

            // Create a new Excel workbook
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Users');
    
            // Define Excel headers
            worksheet.columns = [
                { header: 'userId', key: 'customerId', width: 20 },
                { header: 'Name', key: 'name', width: 20 },
                { header: 'Gender', key: 'gender', width: 20 },
                { header: 'Email', key: 'email', width: 30 },
                { header: 'Contact', key: 'contact', width: 20 },
                { header: 'DOB', key: 'dob', width: 20 },
                { header: 'userType', key: 'userType', width: 20 },
                { header: 'UserRegisteredOn', key: 'UserRegisteredOn', width: 20 },
            ];
    
           
            users.forEach(user => {
                worksheet.addRow({
                    customerId:user.customerId,
                    name: user.name,
                    gender: user.gender,
                    email: user.email,
                    contact:user.contact,
                    dob:user.dob,
                    userType:user.userType,
                    UserRegisteredOn:user.createdAt
                    // Add more columns as needed
                });
            });
    
            
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename="users.xlsx"');

        // Stream the workbook directly to the response
        await workbook.xlsx.write(res);

        // End the response
        res.end();
        }

        catch (error) {
            //console.error('Error generating Excel report:', error);
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }

    },



    totalSalesReports: async(req,res) => {
             try{
                 
                let dateQuery = {};

                
                if (req.query.timeFrame === "Today") {
                    let setTodayDate = moment().startOf('day').toDate(); 
                    let endTodayDate = moment().endOf('day').toDate(); 
                    dateQuery.orderDate = {
                        $gte: setTodayDate,
                        $lte: endTodayDate
                    };
                } 
                else if (req.query.timeFrame === "Week") {
                    let startOfWeek = moment().startOf('isoWeek').toDate(); 
                    let endOfWeek = moment().endOf('isoWeek').toDate(); 
                    dateQuery.orderDate = {
                        $gte: startOfWeek,
                        $lte: endOfWeek
                    };
                } 
                else if (req.query.timeFrame === "Month") {
                    let startOfMonth = moment().startOf('month').toDate(); 
                    let endOfMonth = moment().endOf('month').toDate();
                    dateQuery.orderDate = {
                        $gte: startOfMonth,
                        $lte: endOfMonth
                    };
                }
        
                
                const orders = await orderModel.find(dateQuery).populate('userId').populate('promoCodeId');
                console.log(orders,"orders>>>>>>>>>>>>>>>>>>>>>>");
                // Create a new Excel workbook
                const workbook = new ExcelJS.Workbook();
                const worksheet = workbook.addWorksheet('Total Sales Report');
        
                // Define Excel headers
                worksheet.columns = [
                    { header: 'Order ID', key: 'orderNo', width: 30 },
                    { header: 'User Name', key: 'userName', width: 30 },
                    { header: 'Order Date', key: 'orderDate', width: 30},
                    { header: 'Total Price', key: 'totalPrice', width: 30 },
                    { header: 'Discount', key: 'discount', width: 30 },
                    { header: 'Payment Method', key: 'paymentMethod', width: 30 },
                    { header: 'Payment Status', key: 'paymentStatus', width: 30 },
                    { header: 'Order Status', key: 'orderStatus', width: 30 }
                    // Add more columns as needed
                ];
        
                // Add rows for each order
                orders.forEach(order => {
                    worksheet.addRow({
                        orderNo: order.orderNo,
                        userName: order.userId ? order.userId.name : 'Unknown',
                        orderDate: order.orderDate,
                        totalPrice: order.totalPrice,
                        discount: order.discount,
                        paymentMethod: order.paymentMethod,
                        paymentStatus: order.paymentStatus,
                        orderStatus: order.orderStatus
                        // Add more columns as needed
                    });
                });
        
                // Set headers for the response
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', 'attachment; filename="total_sales_report.xlsx"');
        
                // Stream the workbook directly to the response
                await workbook.xlsx.write(res);
        
                // End the response
                res.end();
             }
             catch(error){
                //console.error('Error generating Excel report:', error);
                return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
             }
    },



    topSellingProductReports: async(req,res) => {
        try{
           
            let dateQuery = {};

                
            if (req.query.timeFrame === "Today") {
                let setTodayDate = moment().startOf('day').toDate(); 
                let endTodayDate = moment().endOf('day').toDate(); 
                dateQuery.orderDate = {
                    $gte: setTodayDate,
                    $lte: endTodayDate
                };
            } 
            else if (req.query.timeFrame === "Week") {
                let startOfWeek = moment().startOf('isoWeek').toDate(); 
                let endOfWeek = moment().endOf('isoWeek').toDate(); 
                dateQuery.orderDate = {
                    $gte: startOfWeek,
                    $lte: endOfWeek
                };
            } 
            else if (req.query.timeFrame === "Month") {
                let startOfMonth = moment().startOf('month').toDate(); 
                let endOfMonth = moment().endOf('month').toDate();
                dateQuery.orderDate = {
                    $gte: startOfMonth,
                    $lte: endOfMonth
                };
            }


        const topProducts = await productModel.find(dateQuery).sort({ totalCompleteOrders: -1 }).limit(50);

       
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Top Selling Products');

       
        worksheet.columns = [
            { header: 'Sl No', key: 'slNo', width: 30 },
            { header: 'Product No', key: 'productNo', width: 30 },
            { header: 'Name', key: 'name', width: 30 },
            { header: "Name in Swahili", key: 'nameInSwahili', width: 30},
            { header: 'Skin Type', key: 'skinType', width: 30 },
            { header: 'Hair Type', key: 'hairType', width: 30 },
            { header: 'Skin Shade', key: 'skinShade', width: 30 },
            { header: 'Product Type', key: 'productType', width: 30 },
            { header: 'Price', key: 'price', width: 30 },
            { header: 'Total Complete orders', key: 'totalCompleteOrders', width: 30 },
        ];

       
        topProducts.forEach((product) => {
            worksheet.addRow({
                slNo: product.slNo,
                productNo: product.productNo,
                name: product.name,
                nameInSwahili: product.nameInSwahili,
                skinType: product.skinType,
                hairType: product.hairType,
                skinShade: product.skinShade,
                productType: product.productType,
                price: product.price,
                totalCompleteOrders: product.totalCompleteOrders,
            });
        });

       
        res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition','attachment; filename=Top_Selling_Products.xlsx');

        await workbook.xlsx.write(res);
        res.end();

        }
        catch(error){
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!")
        }
    },




    leastSoldProducts: async(req,res) => {
        try{
            
            let dateQuery = {};

                
            if (req.query.timeFrame === "Today") {
                let setTodayDate = moment().startOf('day').toDate(); 
                let endTodayDate = moment().endOf('day').toDate(); 
                dateQuery.orderDate = {
                    $gte: setTodayDate,
                    $lte: endTodayDate
                };
            } 

            else if (req.query.timeFrame === "Week") {
                let startOfWeek = moment().startOf('isoWeek').toDate(); 
                let endOfWeek = moment().endOf('isoWeek').toDate(); 
                dateQuery.orderDate = {
                    $gte: startOfWeek,
                    $lte: endOfWeek
                };
            } 

            else if (req.query.timeFrame === "Month") {
                let startOfMonth = moment().startOf('month').toDate(); 
                let endOfMonth = moment().endOf('month').toDate();
                dateQuery.orderDate = {
                    $gte: startOfMonth,
                    $lte: endOfMonth
                };
            }


        const leastProducts = await productModel.find(dateQuery).sort({ totalCompleteOrders: 1 }).limit(50);

       
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Top Selling Products');

       
        worksheet.columns = [
            { header: 'Sl No', key: 'slNo', width: 30 },
            { header: 'Product No', key: 'productNo', width: 30 },
            { header: 'Name', key: 'name', width: 30 },
            { header: "Name in Swahili", key: 'nameInSwahili', width: 30},
            { header: 'Skin Type', key: 'skinType', width: 30 },
            { header: 'Hair Type', key: 'hairType', width: 30 },
            { header: 'Skin Shade', key: 'skinShade', width: 30 },
            { header: 'Product Type', key: 'productType', width: 30 },
            { header: 'Price', key: 'price', width: 30 },
            { header: 'Total Complete orders', key: 'totalCompleteOrders', width: 30 },
        ];

       
        leastProducts.forEach((product) => {
            worksheet.addRow({
                slNo: product.slNo,
                productNo: product.productNo,
                name: product.name,
                nameInSwahili: product.nameInSwahili,
                skinType: product.skinType,
                hairType: product.hairType,
                skinShade: product.skinShade,
                productType: product.productType,
                price: product.price,
                totalCompleteOrders: product.totalCompleteOrders,
            });
        });

        
        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

        res.setHeader(
            'Content-Disposition',
            'attachment; filename= least_Selling_Products.xlsx'
        );

        await workbook.xlsx.write(res);
        res.end();

        }
        catch(error){
            //console.log(error,"error>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR,"Oops something went wrong!")
        }
    }






    


    
    



}

