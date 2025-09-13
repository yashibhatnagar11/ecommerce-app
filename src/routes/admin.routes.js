const adminRoutes = require("express").Router();
const authMiddleware = require('../middleware/authHandler');
const logActivity = require('../middleware/activity');

const upload = require('../middleware/multer');
const authController = require('../controllers/admin/auth.controller');
const userController = require('../controllers/admin/user.management.controller');
const staticController = require('../controllers/admin/content.management.controller');
const brandController = require('../controllers/admin/brand.management.controller');
const bannerController = require('../controllers/admin/banners.management.controller');
const categoryController = require('../controllers/admin/product.category.controller');
const salonController = require('../controllers/admin/salon.management.controller');
const subAdminController = require('../controllers/admin/subAdmin.management.controller');
const couponController = require('../controllers/admin/coupon.management');
const productController = require('../controllers/admin/product.catalogue.management');
const cartController = require('../controllers/admin/cart.management.controller');
const paymentController = require('../controllers/admin/payment.management.controller');
const orderController = require('../controllers/admin/order.management.controller');
const notificationController = require('../controllers/admin/notification.management.controller');
const dashboardController = require('../controllers/admin/dashboard');
const combodealController = require('../controllers/admin/comboDeal.management.controller');
const salesController = require('../controllers/admin/salesAnalytics');



adminRoutes.get('/activity-log', authMiddleware.adminAuth, subAdminController.getAllLogs);

adminRoutes.use(logActivity);


//auth
adminRoutes.post('/login', authController.login);
adminRoutes.post('/sent_otp_email', authController.sendOtpOnEmail);
adminRoutes.post('/reset_password', authController.resetPassword);
adminRoutes.post('/change_password', authMiddleware.adminAuth, authController.changePassword);
adminRoutes.get('/logout', authMiddleware.adminAuth, authController.logout);
adminRoutes.get('/profile', authMiddleware.adminAuth, authController.profile);
adminRoutes.post('/update-profile', authMiddleware.adminAuth, authController.updateProfile);



//user-management
adminRoutes.get('/user/user-list', authMiddleware.adminAuth, userController.userList);
adminRoutes.post('/user/status-update', authMiddleware.adminAuth, userController.statusChange);
adminRoutes.get('/user/user-details', authMiddleware.adminAuth, userController.basicDetails);
adminRoutes.get('/user/order-history', authMiddleware.adminAuth, userController.orderHistory);


//static content
adminRoutes.get('/content/get_static_content', staticController.getStaticContent);
adminRoutes.post('/content/edit_static_content', staticController.editStaticContent);
adminRoutes.post('/content/add-faq',authMiddleware.adminAuth,staticController.addFaq);
adminRoutes.post('/content/edit-faq',authMiddleware.adminAuth,staticController.editFaq);
adminRoutes.post('/content/delete-faq',authMiddleware.adminAuth,staticController.deleteFaq);
adminRoutes.get('/content/faq-list',authMiddleware.adminAuth,staticController.list);



//brand management
adminRoutes.post('/brands/add-brand', authMiddleware.adminAuth, brandController.addBrand);
adminRoutes.post('/brands/delete-brand', authMiddleware.adminAuth, brandController.removeBrand);
adminRoutes.get('/brands/brand-list', authMiddleware.adminAuth, brandController.brandList);




//banner management 
/**************** salon banner */
adminRoutes.post('/banners/add-salon-banner', authMiddleware.adminAuth, bannerController.addSalonBanner);
adminRoutes.post('/banners/delete-salon-banner', authMiddleware.adminAuth, bannerController.removeSalonBanner);
adminRoutes.post('/banners/status-update', authMiddleware.adminAuth, bannerController.statusChange);
adminRoutes.post('/banners/edit-salon-banner', authMiddleware.adminAuth, bannerController.editSalonBanner);
adminRoutes.get('/banners/salon-banner-list', authMiddleware.adminAuth, bannerController.salonBannerList);
/******************product banner */
adminRoutes.post('/banners/add-banner', authMiddleware.adminAuth, bannerController.addBanner);
adminRoutes.post('/banners/remove-banner', authMiddleware.adminAuth, bannerController.deleteBanner);
adminRoutes.post('/banners/status-change', authMiddleware.adminAuth, bannerController.statusUpdate);
adminRoutes.post('/banners/edit-banners', authMiddleware.adminAuth, bannerController.editBanner);
adminRoutes.get('/banners/banner-list', authMiddleware.adminAuth, bannerController.bannerList);
//***********************sub category banners***************** */
adminRoutes.post("/banners/add-subCategory-banners",authMiddleware.adminAuth,bannerController.addSubCategoryBanner);
adminRoutes.post("/banners/delete-subCategory-banners",authMiddleware.adminAuth,bannerController.deleteSubCategoryBanner);
adminRoutes.post('/banners/edit-subCategory-banners',authMiddleware.adminAuth,bannerController.editSubCategoryBanner);
adminRoutes.get('/banners/list-subCategory-banners',authMiddleware.adminAuth,bannerController.subCategoryBannerList);




//product category management
adminRoutes.post('/category/add-category', authMiddleware.adminAuth, categoryController.addCategory);
adminRoutes.post('/category/delete-category', authMiddleware.adminAuth, categoryController.deleteCategory);
adminRoutes.post('/category/status-change', authMiddleware.adminAuth, categoryController.statusUpdate);
adminRoutes.post('/category/edit-category', authMiddleware.adminAuth, categoryController.editCategory);
adminRoutes.get('/category/category-list', authMiddleware.adminAuth, categoryController.categoryList);
adminRoutes.post('/category/add-subcategory', authMiddleware.adminAuth, categoryController.addSubCategory);
adminRoutes.post('/category/delete-subcategory', authMiddleware.adminAuth, categoryController.deleteSubCategory);
adminRoutes.post('/category/edit-subcategory', authMiddleware.adminAuth, categoryController.editSubCategory);
adminRoutes.post('/category/subcategory-status-change', authMiddleware.adminAuth, categoryController.statusChange);
adminRoutes.get('/category/sub-category-list/:categoryId', authMiddleware.adminAuth, categoryController.subCategoryList);



//salon management
adminRoutes.post('/salon/add-salons', authMiddleware.adminAuth, salonController.addSalon);
adminRoutes.post('/salon/delete-salon', authMiddleware.adminAuth, salonController.deleteSalon);
adminRoutes.post('/salon/salon-status-update', authMiddleware.adminAuth, salonController.statusUpdate);
adminRoutes.post('/salon/edit-salon', authMiddleware.adminAuth, salonController.editSalon);
adminRoutes.get('/salon/salon-list', authMiddleware.adminAuth, salonController.salonList);
adminRoutes.get('/salon/view-review', authMiddleware.adminAuth, salonController.viewReview);
adminRoutes.post('/salon/add-service', authMiddleware.adminAuth, salonController.addService);
adminRoutes.post('/salon/add-subService', authMiddleware.adminAuth, salonController.addSubService);
adminRoutes.get('/salon/service-list', authMiddleware.adminAuth, salonController.serviceList);
adminRoutes.post('/salon/deleted-service', authMiddleware.adminAuth, salonController.deleteService);
adminRoutes.get('/salon/sub-service-list', authMiddleware.adminAuth, salonController.subServiceList);
adminRoutes.post('/salon/delete-sub-service', authMiddleware.adminAuth, salonController.deleteSubService);
adminRoutes.post('/salon/edit-service', authMiddleware.adminAuth, salonController.editService);
adminRoutes.post('/salon/edit-sub-service', authMiddleware.adminAuth, salonController.editSubService);
adminRoutes.get('/salon/service-list-details', authMiddleware.adminAuth, salonController.salonSubServiceList);



//sub-admin management
adminRoutes.post('/sub-admin/add-subAdminRole', authMiddleware.adminAuth, subAdminController.addSubAdminRole);
adminRoutes.post('/sub-admin/delete-subAdminRole', authMiddleware.adminAuth, subAdminController.deleteRole);
adminRoutes.post('/sub-admin/role-status-update', authMiddleware.adminAuth, subAdminController.roleStatusChange);
adminRoutes.post('/sub-admin/edit-role', authMiddleware.adminAuth, subAdminController.editRole);
adminRoutes.get('/sub-admin/subAdminRole-list', authMiddleware.adminAuth, subAdminController.roleList);
adminRoutes.post('/sub-admin/add-subAdmin', authMiddleware.adminAuth, subAdminController.addSubAdmin);
adminRoutes.post('/sub-admin/delete-subAdmin', authMiddleware.adminAuth, subAdminController.deleteSubAdmin);
adminRoutes.post('/sub-admin/subAdmin-status-update', authMiddleware.adminAuth, subAdminController.subAdminStatus);
adminRoutes.post('/sub-admin/edit-subAdmin', authMiddleware.adminAuth, subAdminController.editSubAdmin);
adminRoutes.get('/sub-admin/subAdmin-list', authMiddleware.adminAuth, subAdminController.subAdminList);
//adminRoutes.get('/activity-log',authMiddleware.adminAuth,subAdminController.getAllLogs);



//coupon management
adminRoutes.post('/coupon/add-copupon', authMiddleware.adminAuth, couponController.addCoupon);
adminRoutes.post('/coupon/edit-coupon', authMiddleware.adminAuth, couponController.editCoupon);
adminRoutes.post('/coupon/status-update', authMiddleware.adminAuth, couponController.statusUpdate);
adminRoutes.post('/coupon/delete-coupon', authMiddleware.adminAuth, couponController.deleteCoupon);
adminRoutes.get('/coupon/coupon-list', authMiddleware.adminAuth, couponController.couponList);




//product catealogue management
adminRoutes.post('/product/add-product', authMiddleware.adminAuth, productController.addProduct);
adminRoutes.post('/product/add-inventory', authMiddleware.adminAuth, productController.addInventory);
adminRoutes.post('/product/add-supplier', authMiddleware.adminAuth, productController.addSupplier);
adminRoutes.post('/product/add-purchase-details', authMiddleware.adminAuth, productController.addPurchase);
adminRoutes.post('/product/edit-product', authMiddleware.adminAuth, productController.editProduct);
adminRoutes.get('/product/product-list', authMiddleware.adminAuth, productController.productList);
adminRoutes.get('/product/sub-categoryList', authMiddleware.adminAuth, productController.subCategoryList);
adminRoutes.get('/product/category-list', authMiddleware.adminAuth, productController.categoryList);
adminRoutes.get('/product/brand-list', authMiddleware.adminAuth, productController.brandList);
adminRoutes.get('/product/spplier-list', authMiddleware.adminAuth, productController.supplierList);
adminRoutes.get('/product/purchasDetails-list/:productId/:inventoryId/:supplierId', authMiddleware.adminAuth, productController.purchaseList);
adminRoutes.post('/product/edit-inventory', authMiddleware.adminAuth, productController.editInventory);
adminRoutes.get('/product/inventory-list', authMiddleware.adminAuth, productController.inventoryList);
adminRoutes.post('/product/edit-supplier', authMiddleware.adminAuth, productController.editSupplier);
adminRoutes.post('/product/edit-purchase-details', authMiddleware.adminAuth, productController.editPurchase);
adminRoutes.post('/product/upload_excel',upload.single("file"),productController.bulkUpload);
//adminRoutes.post('/product/upload-images',productController.uploadImages);




//cart management
adminRoutes.get('/cart/cart-user-list', authMiddleware.adminAuth, cartController.userList);
adminRoutes.get('/cart/view-user-cart', authMiddleware.adminAuth, cartController.viewCart);
adminRoutes.post('/cart/notify-user',authMiddleware.adminAuth,cartController.notifyAboutCart);
adminRoutes.get('/cart/notify-all-users',authMiddleware.adminAuth,cartController.notifyAll);



//payment management
adminRoutes.post('/payment/set-delivery-charge', authMiddleware.adminAuth, paymentController.setDeliveryCharge);
adminRoutes.post('/payment/edit-delivery-charge', authMiddleware.adminAuth, paymentController.editDeliveryCharge);
adminRoutes.put('/payment/add-update-returndays', authMiddleware.adminAuth, paymentController.updateReturnDays);
adminRoutes.get('/payment/transaction-list',authMiddleware.adminAuth,paymentController.transactionList);


//order management
adminRoutes.get('/order/order-list', authMiddleware.adminAuth, orderController.orderList);
adminRoutes.post('/order/update-delivery-partner/:orderId', authMiddleware.adminAuth, orderController.updateDeliveryPartner);
adminRoutes.post('/order/update-supplier-details/:orderId/:productId', authMiddleware.adminAuth, orderController.updateSupplier)
adminRoutes.get('/order/supplier-list', authMiddleware.adminAuth, orderController.supplierList);
adminRoutes.get('/order/inventory-list', authMiddleware.adminAuth, orderController.inventoryList);
adminRoutes.post('/order/order-status', authMiddleware.adminAuth, orderController.orderStatus);
adminRoutes.post('/order/update-return-status', authMiddleware.adminAuth, orderController.returnOrderStatus);
adminRoutes.post('/order/update-refund-status', authMiddleware.adminAuth, orderController.updateRefundStatus);
adminRoutes.get('/order/product-list',authMiddleware.adminAuth,orderController.orderProductList);
adminRoutes.get('/order/product-inventory',authMiddleware.adminAuth,orderController.productInventory);



//notification management
adminRoutes.post('/notification/add-notification', authMiddleware.adminAuth, notificationController.addNotification);
adminRoutes.post('/notification/edit-notification', authMiddleware.adminAuth, notificationController.editNotification);
adminRoutes.post('/notification/delete-notification', authMiddleware.adminAuth, notificationController.deleteNotification);
adminRoutes.get('/notification/notification-list', authMiddleware.adminAuth, notificationController.notificationList);
adminRoutes.get('/notification/resend',authMiddleware.adminAuth,notificationController.resendNotification);





//combo deal management
adminRoutes.post('/combodeal/add-comboProduct', authMiddleware.adminAuth, combodealController.addComboProducts);
adminRoutes.post('/combodeal/add-comboDeals',authMiddleware.adminAuth,combodealController.addComboDeals);
adminRoutes.post('/combodeal/delete-combodeal',authMiddleware.adminAuth,combodealController.deleteComboDeals);
adminRoutes.post('/combodeal/status-update',authMiddleware.adminAuth,combodealController.statusUpdate);
adminRoutes.post('/combodeal/edit-combodeal',authMiddleware.adminAuth,combodealController.editComboDeal);
adminRoutes.get('/combodeal/combodeal-list',authMiddleware.adminAuth,combodealController.comboDealList);
adminRoutes.get('/combodeal/product-list/:categoryId/:subCategoryId/:brandId',authMiddleware.adminAuth,combodealController.productList);
adminRoutes.get('/combodeal/inventory-list/:productId',authMiddleware.adminAuth,combodealController.inventoryList);
adminRoutes.get('/combodeal/comboproduct-list/:comboDealId',authMiddleware.adminAuth,combodealController.comboProductList);
adminRoutes.post('/combodeal/delete-comboproduct',authMiddleware.adminAuth,combodealController.deleteComboProduct);





//dashboard
adminRoutes.get('/dashboard/records', authMiddleware.adminAuth, dashboardController.allRecords);



//sales and analytics
adminRoutes.get('/sales-analytics/user-reports',salesController.userReports);
adminRoutes.get('/sales-analytics/total-sales-report',salesController.totalSalesReports);
adminRoutes.get('/sales-analytics/top-selling-products',salesController.topSellingProductReports);
adminRoutes.get('/sales-analytics/least-seling-products',salesController.leastSoldProducts);



module.exports = adminRoutes;