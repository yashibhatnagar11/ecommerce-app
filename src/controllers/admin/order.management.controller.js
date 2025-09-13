const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const adminModel = require('../../models/admin.model');
const orderModel = require('../../models/order.model');
const supplierModel = require('../../models/supplier.model');
const { ObjectId } = require('mongodb');
const inventoryModel = require('../../models/inventory.details');
const returnOrderModel = require('../../models/returnOrder.model');
const returnDaysModel = require('../../models/returnDays.model');
//const orderSupplierModel = require('../../models/orderSupplierDetails.model');
const productModel = require('../../models/product.model');
const comboDealModel = require('../../models/comboDeals.model');
const mongoose = require('mongoose');
const comboProductModel = require('../../models/comboProduct.model');
const {signupNotification} = require('../../utils/notification');
const userModel = require('../../models/user.model')
const userNotificationModel = require('../../models/pushNotification.model');




const updateOrderStatusIfReady = async (orderId) => {
    const order = await orderModel.findById(orderId);
    // console.log(order, "order>>>>>>>>>>>>>>>>>");
    //  console.log(order.deliveryPartner, "delivery partner>>>>>>>>>>>>>>>>>>>>>>");
    console.log(order.supplierDetails, "supplier>>>>>>>>>>>>>>>>>>>>>");
    const allProductsHaveSuppliers = order.products.every(product => product.supplierDetails);
    const hasDeliveryPartner = order.deliveryPartner;
    if (allProductsHaveSuppliers && hasDeliveryPartner) {
        // console.log(order.supplierDetails, "supplier>>>>>>>>>>>>>>>>>>>>>");
        // console.log(order.deliveryPartner, "delivery partner>>>>>>>>>>>>>>>>>>>>>>");
        const currentDate = new Date();
        await orderModel.findOneAndUpdate({ _id: orderId }, { orderStatus: 'shipped', shippedDate: currentDate }, { new: true });
    }

};





module.exports = {

    orderList: async (req, res) => {
        try {
            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "orderNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "users.name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },

                ];
            }


            const list = await orderModel.aggregate([
                 { $match: { orderStatus: req.query.orderType } },
                  {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
            
                // Lookup to join with returnorders collection
                {
                    $lookup: {
                        from: "returnorders",
                        localField: "_id",
                        foreignField: "orderId",
                        as: "returnorders"
                    }
                },
                
                // Unwind products array to handle each product individually
                { $unwind: "$products" },
            
                // Lookup for inventory if itemType is 'product'
                {
                    $lookup: {
                        from: "inventories",
                        let: { productId: "$products.productId", itemType: "$products.itemType" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$productId", "$$productId"] },
                                            { $eq: ["$$itemType", "product"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "productInventory"
                    }
                },
                
                // Lookup for combo details if itemType is 'combo'
                {
                    $lookup: {
                        from: "combodeals",
                        let: { comboDealId: "$products.productId", itemType: "$products.itemType" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$comboDealId"] },
                                            { $eq: ["$$itemType", "combo"] }
                                        ]
                                    }
                                }
                            },
                            {
                                $lookup: {
                                    from: "comboproducts",
                                    localField: "comboProducts",
                                    foreignField: "_id",
                                    as: "comboProductDetails"
                                }
                            },
                            {
                                $unwind: "$comboProductDetails"
                            },
                            {
                                $lookup: {
                                    from: "inventories",
                                    localField: "comboProductDetails.productId",
                                    foreignField: "productId",
                                    as: "comboProductInventory"
                                }
                            },
                            {
                                $group: {
                                    _id: "$_id",
                                    comboDealName: { $first: "$comboDealName" },
                                    comboProducts: { $push: { $mergeObjects: ["$comboProductDetails", { inventory: { $arrayElemAt: ["$comboProductInventory", 0] } }] } }
                                }
                            }
                        ],
                        as: "comboDealDetails"
                    }
                },
                
                // Combine inventory details
                {
                    $addFields: {
                        "products.inventoryDetails": {
                            $cond: {
                                if: { $eq: ["$products.itemType", "product"] },
                                then: { $arrayElemAt: ["$productInventory", 0] },
                                else: {
                                    $map: {
                                        input: { $arrayElemAt: ["$comboDealDetails.comboProducts", 0] },
                                        as: "comboProduct",
                                        in: "$$comboProduct.inventory"
                                    }
                                }
                            }
                        }
                    }
                },
                
                // Group by order ID to reassemble the orders with inventory details
                {
                    $group: {
                        _id: "$_id",
                        orderDetails: { $first: "$$ROOT" },
                        products: { $push: "$products" }
                    }
                },
            
                // Replace root with grouped order details and products
                {
                    $replaceRoot: {
                        newRoot: {
                            $mergeObjects: ["$orderDetails", { products: "$products" }]
                        }
                    }
                },
                
                // Project only the necessary fields
                {
                    $project: {
                        _id: 1,
                        userId: 1,
                        orderNo: 1,
                        orderId: 1,
                        products: 1,
                        totalItems: 1,
                        totalPrice: 1,
                        discount: 1,
                        deliveryCharges: 1,
                        shippingAddress: 1,
                        paymentMethod: 1,
                        orderStatus: 1,
                        orderDate: 1,
                        paymentStatus: 1,
                        deliveryPartner: 1,
                        shippedDate: 1,
                        users: { $arrayElemAt: ["$users", 0] },
                        returnorders: 1
                    }
                },
                
                // Apply additional filtering, sorting, pagination if needed
                { $match: search },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);


            const data = {
                total: list.length,
                result: list,
                page,
                limit
            }


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    updateDeliveryPartner: async (req, res) => {
        try {
            const { orderId } = req.params;
            // const { name, contact, trackingId } = req.body;

            const updatedOrder = await orderModel.findOneAndUpdate(
                { _id: orderId },
                { $set: req.body },
                { new: true }
            );

            if (!updatedOrder) {
                return responseMessage.responseHandler(res, statusCode.RESULTNOTFOUND, "Order not found");
            }

            await updateOrderStatusIfReady(orderId);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Added delivery partner details", updatedOrder);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    updateSupplier: async (req, res) => {
        try {
            const {orderId,productId} = req.params;
            const { supplierId } = req.body;
            const order = await orderModel.findOne({ _id: orderId });
            console.log(order, "order>>>>>>>>>>>>>>>>");

            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found!");
            }
            const product = order.products.find(p => p.productId.toString() === productId);
            console.log(product, "product in order>>>>>>>>>>>>>>>>");

            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found in order!");
            }

            const supplier = await supplierModel.findOne({_id:supplierId});
            if(!supplier){
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND,"Supplier not found!");
            }


            product.supplierDetails = {
                name: supplier.name,
                contact: supplier.contact,
                address: supplier.address
            };

            await order.save();
            updateOrderStatusIfReady(orderId);
            
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Added supplier!",order);
        
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },









    inventoryList: async (req, res) => {
        try {
            // const productId = req.query;
            const list = await inventoryModel.aggregate([
                { $match: { productId: new ObjectId(req.query.productId) } },
                { $match: { isDeleted: false } }
            ]);
            console.log(list, "list>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Inventories are:", list);

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    supplierList: async (req, res) => {
        try {
            const list = await supplierModel.aggregate([
                { $match: { inventoryId: new ObjectId(req.query.inventoryId) } },
                { $match: { isDeleted: false } }
            ]);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Suppliers are:', list);
        }

        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    orderStatus: async (req, res) => {
        try {
            const order = await orderModel.findOne({ _id: req.body.orderId });
            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found")
            }
            const returnDaysData = await returnDaysModel.findOne(); // Adjust the query as needed
            if (!returnDaysData || !returnDaysData.returnDays) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Return days not found");
            }

            // Calculate maxReturnDate
            const returnDays = returnDaysData.returnDays;
            const returnDaysNew = parseInt(returnDays);
            //console.log(returnDaysNew,"return days>>>>>>>>>>>>>>>>>>>")

            const deliveredDate = new Date();
            //console.log(deliveredDate,"delivery date>>>>>>>>>>>>>>>>>>>")
            const maxReturnDate = new Date(deliveredDate);
            //console.log(maxReturnDate,"max return days>>>>>>>>>>>>>>>>")
            maxReturnDate.setDate(maxReturnDate.getDate() + returnDaysNew);
            //console.log(maxReturnDate,"final return date>>>>>>>>>>>>>>>>")

            // Update the order
            order.orderStatus = 'delivered';
            order.deliveredDate = deliveredDate;
            order.maxReturnDate = maxReturnDate;
            await order.save();

            

            const user = await userModel.findOne({_id:order.userId});
            console.log(user,"user>>>>>>>>>>>>>>>>");
            const deviceToken = user.deviceToken;
            console.log(deviceToken,"device token>>>>>>>>>>>>>>>>");

            const orderNo = order.orderId;  // Assuming device token is sent in the request body
           // const title = 'Registration Successful';
            // const pushMessage = `Your order #${orderNo} has been delivered. We hope you enjoy your purchase!`;
            // await signupNotification(deviceToken,pushMessage);


            // const notificationData = {
            //     userId: insertedData._id,
            //     userType: user.userType,
            //     content: pushMessage,
            //     createdAt: new Date()
            // };

            // // Save the notification data to your notifications collection
            // const newNotification = new userNotificationModel(notificationData);
            // await newNotification.save();
            

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Order status updated", order);

            // order.orderStatus = 'delivered';
            // order.deliveredDate = new Date();
            // await order.save();
            // return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Order status updated", order);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    returnOrderStatus: async (req, res) => {
        try {
            const order = await returnOrderModel.findOne({ orderId: req.body.orderId });
            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found")
            }

            order.returnStatus = 'return pickup';
            order.shippedDate = new Date();
            // console.log(shippedDate);
            await order.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Return Order status updated", order);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },




    returnOrderList:async(req,res)=>{
        try{
            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            if (req.query.search) {
                search.$or = [
                    {
                        "orderNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "users.name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },

                ];
            }


            const list = await returnOrderModel.aggregate([
                {
                    $lookup: {
                        from: "users",
                        localField: "userId",
                        foreignField: "_id",
                        as: "users"
                    }
                },
            
                // Lookup to join with returnorders collection
                {
                    $lookup: {
                        from: "returnorders",
                        localField: "_id",
                        foreignField: "orderId",
                        as: "returnorders"
                    }
                },
                
                // Unwind products array to handle each product individually
                { $unwind: "$products" },
            
                // Lookup for inventory if itemType is 'product'
                {
                    $lookup: {
                        from: "inventories",
                        let: { productId: "$products.productId", itemType: "$products.itemType" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$productId", "$$productId"] },
                                            { $eq: ["$$itemType", "product"] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: "productInventory"
                    }
                },
                
                // Lookup for combo details if itemType is 'combo'
                {
                    $lookup: {
                        from: "combodeals",
                        let: { comboDealId: "$products.productId", itemType: "$products.itemType" },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ["$_id", "$$comboDealId"] },
                                            { $eq: ["$$itemType", "combo"] }
                                        ]
                                    }
                                }
                            },
                            {
                                $lookup: {
                                    from: "comboproducts",
                                    localField: "comboProducts",
                                    foreignField: "_id",
                                    as: "comboProductDetails"
                                }
                            },
                            {
                                $unwind: "$comboProductDetails"
                            },
                            {
                                $lookup: {
                                    from: "inventories",
                                    localField: "comboProductDetails.productId",
                                    foreignField: "productId",
                                    as: "comboProductInventory"
                                }
                            },
                            {
                                $group: {
                                    _id: "$_id",
                                    comboDealName: { $first: "$comboDealName" },
                                    comboProducts: { $push: { $mergeObjects: ["$comboProductDetails", { inventory: { $arrayElemAt: ["$comboProductInventory", 0] } }] } }
                                }
                            }
                        ],
                        as: "comboDealDetails"
                    }
                },
                
                // Combine inventory details
                {
                    $addFields: {
                        "products.inventoryDetails": {
                            $cond: {
                                if: { $eq: ["$products.itemType", "product"] },
                                then: { $arrayElemAt: ["$productInventory", 0] },
                                else: {
                                    $map: {
                                        input: { $arrayElemAt: ["$comboDealDetails.comboProducts", 0] },
                                        as: "comboProduct",
                                        in: "$$comboProduct.inventory"
                                    }
                                }
                            }
                        }
                    }
                },
                
                // Group by order ID to reassemble the orders with inventory details
                {
                    $group: {
                        _id: "$_id",
                        orderDetails: { $first: "$$ROOT" },
                        products: { $push: "$products" }
                    }
                },
            
                // Replace root with grouped order details and products
                {
                    $replaceRoot: {
                        newRoot: {
                            $mergeObjects: ["$orderDetails", { products: "$products" }]
                        }
                    }
                },
                
                // Project only the necessary fields
                {
                    $project: {
                        _id: 1,
                        userId: 1,
                        orderNo: 1,
                        orderId: 1,
                        products: 1,
                        totalItems: 1,
                        totalPrice: 1,
                        discount: 1,
                        deliveryCharges: 1,
                        shippingAddress: 1,
                        paymentMethod: 1,
                        orderStatus: 1,
                        orderDate: 1,
                        paymentStatus: 1,
                        deliveryPartner: 1,
                        shippedDate: 1,
                        users: { $arrayElemAt: ["$users", 0] },
                        returnorders: 1
                    }
                },
                
                // Apply additional filtering, sorting, pagination if needed
                { $match: search },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);


            const data = {
                total: list.length,
                result: list,
                page,
                limit
            }


            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }
        catch(error){
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!") 
        }
    },




    updateRefundStatus: async (req, res) => {
        try {
            const order = await returnOrderModel.findOne({ orderId: req.body.orderId });
            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found")
            }

            order.refundStatus = 'refunded';
            order.returnStatus = 'refund received';
            order.refundDate = new Date();
            await order.save();
            const order1 = await orderModel.findOne({_id:req.body.orderId});
            console.log(order1,"order1>>>>>>>>>>>>>>>>>>");
            const user = await userModel.findOne({_id:order1.userId});
            console.log(user,"user>>>>>>>>>>>>>>>");
            const deviceToken = user.deviceToken;
            console.log(deviceToken,"deviceToken>>>>>>>>>>>>>>>")
            const orderNo = order.orderId;  // Assuming device token is sent in the request body
            // const title = 'Registration Successful';
            const pushMessage = `Your refund for order #${orderNo} has been processed.`;
           // console.log(pushMessage,"notification message>>>>>>>>>");
            await signupNotification(deviceToken, pushMessage);


            const notificationData = {
                userId: order1.userId,
               // userType: user.userType,
                content: pushMessage,
                createdAt: new Date()
            };

            // Save the notification data to your notifications collection
            const newNotification = new userNotificationModel(notificationData);
            await newNotification.save();

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Refund Order status updated", order);
        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    orderProductList: async (req, res) => {
        try {
            const order = await orderModel.findOne({ _id: req.query.orderId });
            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found!");
            };
            const productlist = order.products;
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "products are:", productlist)


        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    productInventory: async (req, res) => {
        try {
            const { productId } = req.query;
            const order = await orderModel.findOne({ 'products.productId': productId });
            console.log(order, "order>>>>>>>>>>>>>>>>");

            if (!order) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Order not found!");
            }
            const product = order.products.find(p => p.productId.toString() === productId);
            console.log(product, "product in order>>>>>>>>>>>>>>>>");

            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found in order!");
            }
            let inventory = {};
            if (product.itemType == "product") {
                inventory = await inventoryModel.findOne({ productId: product.productId, size: product.size });
                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Inventory are", inventory);

            }
            else if (product.itemType === 'combo') {

                const comboDeal = await comboDealModel.findById(product.productId);
                console.log(comboDeal, "combo deals>>>>>>>>>>>");
                for (const comboProduct of comboDeal.comboProducts) {
                    console.log(comboProduct, "combo product");
                    const comboProduct1 = await comboProductModel.findById(comboProduct);
                    console.log(comboProduct1, "casdfgh>>>>>>>>");
                    const { sizeId } = comboProduct1;
                    console.log(sizeId, "sizeID>>>>>>>>>>>>>>>");


                    if (!sizeId) {
                        return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid product data")
                    }

                    inventory = await inventoryModel.findById(sizeId);
                    console.log(inventory, "inventory>>>>>>>>>>>>>>>");
                   
                }
                return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Inventory are", inventory);
            }
            else {
                return responseMessage.responseHandlerWithMessage(res, statusCode.INVALIDREQUEST, "Invalid item type");
            }

        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")

        }
    },






}