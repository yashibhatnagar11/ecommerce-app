const responseMessage = require('../../utils/responseMessage');
const statusCode = require('../../utils/httpResponseCode');
const productModel = require('../../models/product.model');
const adminModel = require('../../models/admin.model');
const categoryModel = require('../../models/productCategory.model');
const subCategoryModel = require('../../models/subCategory.model');
const brandModel = require('../../models/brand.model');
const { ObjectId } = require('mongodb');
const inventoryModel = require('../../models/inventory.details');
const supplierModel = require('../../models/supplier.model');
const purchaseModel = require('../../models/puchaseDetail.model');
const mongoose = require('mongoose');
const ExcelJS = require('exceljs');
const { fields } = require('../../middleware/multer');








// async function getIdByName(model, name) {
//     const doc = await model.findOne({ name });
//     return doc ? doc._id : null;
// }


async function getIdByName(model, name) {
    if (!name) return null;
    const doc = await model.findOne({ name: { $regex: new RegExp("^" + name + "$", "i") } });
    return doc ? doc._id : null;
}


async function getIdByName1(model, brandName) {
    const doc = await model.findOne({ brandName });
    return doc ? doc._id : null;
}






module.exports = {
    addProduct: async (req, res) => {
        try {
            const addedId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: addedId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }


            const documents = await productModel.find().countDocuments();
            const count = documents + 1;
            const category = await categoryModel.findOne({ _id: req.body.categoryId });
            console.log(category, "category>>>>>>>>>>>>>>>>>>>>>>>");
            const subCategory = await subCategoryModel.findOne({ _id: req.body.subCategoryId });
            console.log(subCategory, "sub-category>>>>>>>>>>>>>>>>>>>>");
            const brand = await brandModel.findOne({ _id: req.body.brandId });
            console.log(brand, "brand>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>>")

            const { name, nameInSwahili, skinType, hairType, skinTypeInSwahili, hairTypeInSwahili, skinShade, skinShadeInSwahili, productType, description, descriptionInSwahili, thumbnailImage, ingredients, ingredientsInSwahili, use, useInSwahili,
                video, images } = req.body;

            const addProduct = new productModel({
                slNo: count,
                productNo: `cat-${count}`,
                categoryId: category._id,
                subCategoryId: subCategory._id,
                brandId: brand._id,
                name, nameInSwahili, skinType, hairType, skinTypeInSwahili, hairTypeInSwahili, skinShade, skinShadeInSwahili, productType, description, thumbnailImage, descriptionInSwahili, ingredients, ingredientsInSwahili, use, useInSwahili,
                video, images
            });

            const saveProduct = await addProduct.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Product added successfully", saveProduct);


        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    addInventory: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const product = await productModel.findOne({ _id: req.body.productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }


            const { size, price, noOfItems, notifyMe, timeBeforeExpiry } = req.body;
            const addInventory = new inventoryModel({
                productId: product._id,
                size,
                price,
                noOfItems,
                notifyMe,
                timeBeforeExpiry
            });



            const saveInventory = await addInventory.save();
            if (noOfItems === 0) {
                saveInventory.inventoryStatus = 'out of stock';
                await saveInventory.save();
            }
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Inventory added successfully", saveInventory);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    addSupplier: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const product = await productModel.findOne({ _id: req.body.productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }

            const inventory = await inventoryModel.findOne({ _id: req.body.inventoryId });
            if (!inventory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Inventory not found");
            }

            const { name, contact, address } = req.body;
            const supplier = await supplierModel.find().countDocuments();
            const count = supplier + 1;
            const addSupplier = new supplierModel({
                productId: product._id,
                inventoryId: inventory._id,
                supplierNo: `SUP-${count}`,
                name,
                contact,
                address
            });

            const saveSupplier = await addSupplier.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Supplier added successfully", saveSupplier);

        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    addPurchase: async (req, res) => {
        try {
            const adminId = req.query.checkUser._id;
            const admin = await adminModel.findOne({ _id: adminId });
            if (!admin) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Admin not found");
            }

            const product = await productModel.findOne({ _id: req.body.productId });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found");
            }


            const inventory = await inventoryModel.findOne({ _id: req.body.inventoryId });
            console.log(inventory, "inventory>>>>>>>>>>>>");
            if (!inventory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Inventory not found");
            }

            const supplier = await supplierModel.findOne({ _id: req.body.supplierId });
            console.log(supplier, "supplier>>>>>>>>>>>>>>>>>>>>>>");
            if (!supplier) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Supplier not found");
            }

            const { dateOfPurchase, price, quantity, discount, expiryDate } = req.body;
            const addPurchase = new purchaseModel({
                productId: product._id,
                inventoryId: inventory._id,
                supplierId: supplier._id,
                dateOfPurchase, price, quantity, discount, expiryDate

            })

            const savePurchase = await addPurchase.save();
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Purchase details add successfully", savePurchase);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    editProduct: async (req, res) => {
        try {
            const product = await productModel.findOne({ _id: req.body._id });
            if (!product) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Product not found.")
            }

            const data = await productModel.findOneAndUpdate(
                { _id: req.body._id },
                { $set: req.body },
                { new: true, runValidators: true }
            );

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Product updated successfully", data);

        }

        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    productList: async (req, res) => {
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
                        "productNo": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    },
                    {
                        "name": {
                            $regex: req.query.search,
                            $options: 'i'
                        }
                    }]
            }


            const list = await productModel.aggregate([
                // { $match: { _id: req.query.productId } },
                { $match: { isDeleted: false } },
                { $match: search },
                {
                    $lookup: {
                        from: 'categories',
                        localField: 'categoryId',
                        foreignField: '_id',
                        as: 'category'
                    }
                },
                {
                    $lookup: {
                        from: 'subcategories',
                        localField: 'subCategoryId',
                        foreignField: '_id',
                        as: 'subcategories'
                    }
                },
                {
                    $lookup: {
                        from: 'brands',
                        localField: 'brandId',
                        foreignField: '_id',
                        as: 'brands'
                    }
                },
                {
                    $lookup: {
                        from: 'productreviews',
                        localField: '_id',
                        foreignField: 'productId',
                        as: 'reviews'
                    }
                },

                {
                    $addFields: {
                        // rating: { $avg: '$reviews.rating' }
                        rating: { $ifNull: [{ $avg: '$reviews.rating' }, 0] }
                    }
                },
                {
                    $addFields: {
                        rateUsers: { $size: '$reviews' }
                    }
                },
                {
                    $lookup: {
                        from: 'orders',
                        localField: '_id',
                        foreignField: 'products.productId',
                        as: 'orders'
                    }
                },
                {
                    $addFields: {
                        totalCompleteOrders: {
                            $size: {
                                $filter: {
                                    input: "$orders",
                                    as: "order",
                                    cond: { $eq: ["$$order.orderStatus", "delivered"] }
                                }
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "inventories",
                        localField: "_id",
                        foreignField: "productId",
                        as: "inventories"
                    }
                },
                {
                    $addFields: {
                        price: {
                            $min: "$inventories.price" // Calculate minimum price from inventories
                        }
                    }
                },


                {
                    $project: {
                        reviews: 0,
                        orders: 0,
                        inventories: 0
                    }
                },

                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            ]);


            list.forEach(async (product) => {
                await productModel.findByIdAndUpdate(product._id, { rating: product.rating, rateUsers: product.rateUsers, totalCompleteOrders: product.totalCompleteOrders, price: product.price });
            });


            const total = await productModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,

                result: list,
                page,
                limit
            }
            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);


        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    subCategoryList: async (req, res) => {
        try {
            const data = await subCategoryModel.aggregate([
                { $match: { categoryId: new ObjectId(req.query.categoryId) } },
                { $match: { isDeleted: false } }
            ]);
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Sub categories are:", data);
        }
        catch (error) {
            // console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    categoryList: async (req, res) => {
        try {
            const categories = await categoryModel.find({ isDeleted: false });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", categories);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },


    brandList: async (req, res) => {
        try {
            const brands = await brandModel.find({ isDeleted: false });
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", brands);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!");
        }
    },



    supplierList: async (req, res) => {
        try {
            const { productId, inventoryId } = req.query;
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            const list = await supplierModel.aggregate([
                { $match: { productId: new mongoose.Types.ObjectId(productId) } },
                { $match: { inventoryId: new mongoose.Types.ObjectId(inventoryId) } },
                { $sort: sort },
                { $skip: skip },
                { $limit: limit }
            ]);


            const total = await supplierModel.find({ isDeleted: false }).countDocuments();
            const data = {
                total: total,
                totalDocuments: list.length,
                list: list
            };



            const message = list.length === 0 ? "Data not found" : "Data fetched successfully";
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, message, data);

            //return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", list);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    purchaseList: async (req, res) => {
        try {
            const { productId, inventoryId, supplierId } = req.params;
            //const productId = '663b61583c3974920ec4a4e0';
            console.log(productId);
            console.log(inventoryId);
            console.log(supplierId);

            const list = await purchaseModel.find({ productId: productId, inventoryId: inventoryId, supplierId: supplierId });
            console.log(list, "list>>>>>>>>>>>>>>>>>>>>")
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched:", list);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    editInventory: async (req, res) => {
        try {
            const inventory = await inventoryModel.findOne({ _id: req.body.inventoryId });
            if (!inventory) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Inventory not found");
            }

            const data = await inventoryModel.findOneAndUpdate(
                { _id: req.body.inventoryId },
                { $set: req.body },
                { new: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated.", data);
        }
        catch (error) {
            // console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },



    inventoryList: async (req, res) => {
        try {
            var search = {};
            var page = parseInt(req.query.page) || 1;
            var limit = parseInt(req.query.limit) || 10;
            var skip = (page - 1) * limit;
            var sort = {
                createdAt: -1
            }

            const list = await inventoryModel.aggregate([
                { $match: { productId: new mongoose.Types.ObjectId(req.query.productId) } },
                {
                    $lookup: {
                        from: 'orders',
                        localField: 'productId',
                        foreignField: 'products.productId',
                        as: 'orders'
                    }
                },
                {
                    $addFields: {
                        totalCompleteOrders: {
                            $size: {
                                $filter: {
                                    input: '$orders',
                                    as: 'order',
                                    cond: { $eq: ['$$order.orderStatus', 'delivered'] }
                                }
                            }
                        }
                    }
                },
                {
                    $addFields: {
                        totalShippedOrders: {
                            $size: {
                                $filter: {
                                    input: '$orders',
                                    as: 'order',
                                    cond: { $eq: ['$$order.orderStatus', 'shipped'] }
                                }
                            }
                        }
                    }
                },
                {
                    $addFields: {
                        totalConfirmedOrders: {
                            $size: {
                                $filter: {
                                    input: '$orders',
                                    as: 'order',
                                    cond: { $eq: ['$$order.orderStatus', 'confirmed'] }
                                }
                            }
                        }
                    }
                },
                {
                    $project: {
                        'orders': 0
                    }
                },

                {
                    $sort: sort
                },
                {
                    $skip: skip
                },
                {
                    $limit: limit
                }
            ])

            list.forEach(async (inventory) => {
                await inventoryModel.findByIdAndUpdate(inventory._id, { totalShippedOrders: inventory.totalShippedOrders, totalConfirmedOrders: inventory.totalConfirmedOrders, totalCompleteOrders: inventory.totalCompleteOrders });
            });



            const data = {
                total: list.length,
                result: list,
                page,
                limit
            }
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data fetched", data);
        }

        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong");


        }
    },



    editSupplier: async (req, res) => {
        try {
            const supplier = await supplierModel.findOne({ _id: req.body.supplierId });
            if (!supplier) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "Supplier not found");
            }

            const data = await supplierModel.findOneAndUpdate(
                { _id: req.body.supplierId },
                { $set: req.body },
                { new: true, runValidators: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated.", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },


    editPurchase: async (req, res) => {
        try {
            const purchaseDetails = await purchaseModel.findOne({ _id: req.body.purchaseId });
            if (!purchaseDetails) {
                return responseMessage.responseHandlerWithMessage(res, statusCode.RESULTNOTFOUND, "PurchaseDetails not found");
            }

            const data = await purchaseModel.findOneAndUpdate(
                { _id: req.body.purchaseId },
                { $set: req.body },
                { new: true, runValidators: true }
            );
            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, "Data updated.", data);
        }
        catch (error) {
            //console.log(error, "error>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },




    bulkUpload: async (req, res) => {
        try {
            if (!req.file || !req.file.buffer) {
                return res.status(400).json({ error: 'File not found in request' });
            }

            const workbook = new ExcelJS.Workbook();
            await workbook.xlsx.load(req.file.buffer);

            const productsSheet = workbook.getWorksheet('PRODUCTS');
            const inventorySheet = workbook.getWorksheet('INVENTORY');
            const supplierSheet = workbook.getWorksheet('SUPPLIER');
            const purchasesSheet = workbook.getWorksheet('PURCHASEDETAILS');

            const products = [];
            const inventories = [];
            const suppliers = [];
            const purchases = [];



            function formatDate(date) {
                const day = date.getDate().toString().padStart(2, '0');
                const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Month is zero-indexed
                const year = date.getFullYear();
                return `${day}-${month}-${year}`;
            }


            //for adding products data --------------------------------------------------------------
            async function processProductRow(row, rowNumber) {
                if (rowNumber > 1) {
                    // const getCellValue = (cell, defaultValue = '') => {
                    //     return cell && cell.value ? cell.value.toLowerCase().trim() : defaultValue;
                    // };


                    const getCellValue = (cell, defaultValue = '') => {
                        return cell && cell.value ? cell.value.trim() : defaultValue;
                    };

                    const categoryId = await getIdByName(categoryModel, getCellValue(row.getCell(2)));
                    const subCategoryId = await getIdByName(subCategoryModel, getCellValue(row.getCell(3)));
                    const brandId = await getIdByName1(brandModel, getCellValue(row.getCell(6)));

                    const documents = await productModel.find().countDocuments();
                    const count = documents + 1;

                    const productData = {
                        slNo: count,
                        SlNo: row.getCell(1).value,
                        productNo: `cat-${count}`,
                        categoryId: categoryId || null,
                        subCategoryId: subCategoryId || null,
                        name: getCellValue(row.getCell(4)),
                        nameInSwahili: getCellValue(row.getCell(5)),
                        brandId: brandId || null,
                        skinType: getCellValue(row.getCell(7)),
                        hairType: getCellValue(row.getCell(8)),
                        skinTypeInSwahili: getCellValue(row.getCell(9)),
                        hairTypeInSwahili: getCellValue(row.getCell(10)),
                        skinShade: getCellValue(row.getCell(11)),
                        skinShadeInSwahili: getCellValue(row.getCell(12)),
                        productType: getCellValue(row.getCell(13)),
                        description: getCellValue(row.getCell(14)),
                        descriptionInSwahili: getCellValue(row.getCell(15)),
                        ingredients: getCellValue(row.getCell(16)),
                        ingredientsInSwahili: getCellValue(row.getCell(17)),
                        use: getCellValue(row.getCell(18)),
                        useInSwahili: getCellValue(row.getCell(19)),
                        video: getCellValue(row.getCell(20)),
                        thumbnailImage: getCellValue(row.getCell(21)),
                        images: row.getCell(22) && row.getCell(22).value ? row.getCell(22).value.toLowerCase().trim().split(',') : [],
                    };

                    const insertedProduct = await productModel.insertMany(productData);
                    products.push(insertedProduct);
                }
            }

            // Process Products sheet
            for (const row of productsSheet.getRows(2, productsSheet.rowCount - 1)) {
                await processProductRow(row, row.number);
            }


            // for adding inventories ---------------------------------------------------------------------------------
            const rows = inventorySheet.getRows(2, inventorySheet.rowCount); //  rows starting from the second row
            console.log(`Total rows fetched: ${rows.length}`);


            const sanitizePrice = (value) => {
                if (!value) return 0;

                // Convert to string, remove commas, currency symbols, spaces
                let cleaned = value.toString().replace(/[,₹$]/g, '').trim();

                // Convert to number (integer or float)
                const num = parseFloat(cleaned);

                return isNaN(num) ? 0 : num;
            };


            for (const [index, row] of rows.entries()) {
                console.log(`Processing row index: ${index + 2}`); // +2 because rows start from the second row 
                console.log(`Row number: ${row.number}`);

                if (row.number > 1) {
                    const getCellValue = (cell, defaultValue = '') => {
                        return cell && cell.value ? cell.value.toLowerCase().trim() : defaultValue;
                    };
                    const productName = getCellValue(row.getCell(2));
                    console.log(productName, "productName>>>>>>>>>>>>>>");

                    const SlNo = row.getCell(1).value;
                    const product = await productModel.findOne({ name: productName });
                    console.log(product, "product>>>>>>>>>>>>>>>>>>>");

                    if (product) {
                        inventories.push({
                            productId: product._id,
                            size: getCellValue(row.getCell(3)),
                            // price: row.getCell(4).value,
                            price: sanitizePrice(row.getCell(4).value),
                            noOfItems: row.getCell(5).value,
                            notifyMe: row.getCell(6).value ? row.getCell(6).value : '',
                            // timeBeforeExpiry: row.getCell(7).value ? row.getCell(7).value : ''
                            timeBeforeExpiry: formatDate(new Date(row.getCell(7).value))
                        });
                    } else {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                    }
                } else {
                    console.log(`Skipping row number: ${row.number}`);
                }
            }

            console.log(`Total inventories prepared: ${inventories.length}`);

            if (inventories.length > 0) {
                await inventoryModel.insertMany(inventories);
                console.log('Inventories inserted');
            }


            // for adding suppliers ---------------------------------------------------------------------------------------------
            const rows1 = supplierSheet.getRows(2, supplierSheet.rowCount);
            console.log(`Total rows fetched: ${rows1.length}`);

            for (const [index, row] of rows1.entries()) {
                console.log(`Processing row index: ${index + 2}`);
                console.log(`Row number: ${row.number}`);

                if (row.number > 1) {
                    const getCellValue = (cell, defaultValue = '') => {
                        return cell && cell.value ? cell.value.toLowerCase().trim() : defaultValue;
                    };
                    const productName = getCellValue(row.getCell(2));
                    console.log(productName, "productName>>>>>>>>>>>>>>");
                    const InventoryName = getCellValue(row.getCell(3));
                    const SlNo = row.getCell(1).value;
                    const product = await productModel.findOne({ name: productName });
                    console.log(product, "product>>>>>>>>>>>>>>>>>>>");
                    if (!product) {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                        continue;
                    }
                    const productId = product._id;
                    console.log(productId, "productId>>>>>>>>")

                    const inventory = await inventoryModel.findOne({ productId: productId, size: InventoryName });
                    console.log(inventory, "inventory>>>>>>>>>>>>>>>>>>>");

                    if (!inventory) {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                        continue;
                    }

                    const supplier1 = await supplierModel.find().countDocuments();
                    const count = supplier1 + 1;

                    suppliers.push({
                        supplierNo: `SUP-${count}`,
                        productId: product._id,
                        inventoryId: inventory._id,
                        name: getCellValue(row.getCell(4)),
                        contact: row.getCell(5),
                        address: getCellValue(row.getCell(6)),
                    });
                } else {
                    console.log(`Skipping row number: ${row.number}`);
                }
            }

            console.log(`Total suppliers prepared: ${suppliers.length}`);

            if (suppliers.length > 0) {
                await supplierModel.insertMany(suppliers);
                console.log('suppliers inserted');
            }


            // for adding Purchases----------------------------------------------------------------------------------------
            const rows2 = purchasesSheet.getRows(2, purchasesSheet.rowCount);
            console.log(`Total rows fetched: ${rows2.length}`);

            for (const [index, row] of rows2.entries()) {
                console.log(`Processing row index: ${index + 2}`);
                console.log(`Row number: ${row.number}`);

                if (row.number > 1) {
                    const getCellValue = (cell, defaultValue = '') => {
                        return cell && cell.value ? cell.value.toLowerCase().trim() : defaultValue;
                    };
                    const productName = getCellValue(row.getCell(2));
                    console.log(productName, "productName>>>>>>>>>>>>>>");
                    const InventoryName = getCellValue(row.getCell(3));
                    console.log(InventoryName, "inventory name>>>>>>>>>")
                    const SupplierName = getCellValue(row.getCell(4));
                    console.log(SupplierName, "SupplierName>>>>>>>>>>>>>")
                    const SlNo = row.getCell(1).value;

                    const product = await productModel.findOne({ name: productName });
                    console.log(product, "product>>>>>>>>>>>>>>>>>>>");
                    if (!product) {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                        continue;
                    }
                    const productId = product._id;

                    const inventory = await inventoryModel.findOne({ productId: productId, size: InventoryName });
                    console.log(inventory, "inventory>>>>>>>>>>>>>>>>>>>");
                    if (!inventory) {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                        continue;
                    }
                    const inventoryId = inventory._id;
                    console.log(inventoryId, "inventoryId>>>>>>>>>>>>>>>>>>>>")

                    const supplier = await supplierModel.findOne({ productId: productId, inventoryId: inventoryId, name: SupplierName });
                    console.log(supplier, "supplier>>>>>>>>>>>>>>>>>>>");

                    if (!supplier) {
                        console.error(`Product not found for SlNo: ${SlNo}`);
                        continue;
                    }

                    purchases.push({
                        productId: product._id,
                        inventoryId: inventory._id,
                        supplierId: supplier._id,
                        //dateOfPurchase: row.getCell(5).value ? row.getCell(5).value : '',
                        dateOfPurchase: formatDate(new Date(row.getCell(5).value)),
                        price: row.getCell(6).value,
                        quantity: row.getCell(7).value,
                        discount: row.getCell(8).value,
                        expiryDate: {
                            // from: row.getCell(9).value ? row.getCell(9).value : '',
                            from: formatDate(new Date(row.getCell(9).value)),
                            to: formatDate(new Date(row.getCell(10).value))
                            // to: row.getCell(10).value ? row.getCell(10).value : '',
                        }
                    });
                } else {
                    console.log(`Skipping row number: ${row.number}`);
                }
            }

            console.log(`Total purchases prepared: ${purchases.length}`);

            if (purchases.length > 0) {
                await purchaseModel.insertMany(purchases);
                console.log('purchases inserted');
            }

            return responseMessage.responseHandlerWithData(res, statusCode.SUCCESS, 'Data uploaded successfully');


        }
        catch (error) {
            console.log(error, "error>>>>>>>>>>>>>>>>>>>>>>>>>>");
            return responseMessage.responseHandlerWithMessage(res, statusCode.ERROR, "Oops something went wrong!")
        }
    },







}