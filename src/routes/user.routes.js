const userRoutes = require("express").Router();
const authMiddleware = require('../middleware/authHandler');

const authController = require('../controllers/app/auth.controller');
const staticContentController = require("../controllers/app/static.content.controller");
const bannerController = require('../controllers/app/banners.controller');
const homeController = require('../controllers/app/home.controller');
//const saloncontroller = require('../controllers/app/salon.controller');
const salonController = require("../controllers/app/salon.controller");
const productController = require('../controllers/app/product.controller');
const cartController = require('../controllers/app/cart.controller');
const wishlistController = require('../controllers/app/wishlist.controller');
const orderController = require('../controllers/app/order.controller');
const notificationController = require("../controllers/app/notification.controller");



userRoutes.post('/signup_user', authController.signupUser);
userRoutes.post('/sent_otp', authController.sendOtpOnPhone);
userRoutes.post('/login', authController.loginWithPhone);
userRoutes.post('/verify_otp', authController.verifyOtp);
userRoutes.get('/get_profile', authMiddleware.appAuth, authController.getProfile);
userRoutes.post('/edit_profile', authMiddleware.appAuth, authController.editProfile);
userRoutes.get('/logout', authController.logout);
userRoutes.post('/delete_user', authMiddleware.appAuth, authController.deleteUser);


//home
userRoutes.get('/home/homepage', authMiddleware.appAuth, homeController.homeList);
userRoutes.get('/home/sub-category-list',authMiddleware.appAuth,homeController.subCategoryList);
userRoutes.get('/home/subcategory-banner-list',authMiddleware.appAuth,homeController.subCategoryBannerList);


//static content 
userRoutes.get('/Static-content-list', authMiddleware.appAuth, staticContentController.getStaticContent);



//banners
userRoutes.get('/banners/salon-banner-list', authMiddleware.appAuth, bannerController.salonBannerList);
userRoutes.get('/banners/city-list',bannerController.cityList);


//salon
userRoutes.get('/salon/home-page', authMiddleware.appAuth, salonController.salonHome);
userRoutes.post('/salon/add-review', authMiddleware.appAuth, salonController.addReview);
userRoutes.get('/salon/salon-filters', salonController.salonFilters);
userRoutes.get('/salon/review', authMiddleware.appAuth, salonController.viewReview);
userRoutes.get('/salon/view-services', authMiddleware.appAuth, salonController.vewServices);
userRoutes.get('/salon/view-aboutus', authMiddleware.appAuth, salonController.viewAboutUs);



//products
userRoutes.get('/product/product-list', authMiddleware.appAuth, productController.productList);
userRoutes.get('/product/product-filters', authMiddleware.appAuth, productController.productFilters);
userRoutes.get('/product/sub-category-list',authMiddleware.appAuth,productController.subCategoryList);
userRoutes.get('/product/category-list',authMiddleware.appAuth,productController.categoryList);
userRoutes.get('/product/sub-category-list',authMiddleware.appAuth,productController.subCategoryList);
userRoutes.get('/product/view-description',authMiddleware.appAuth,productController.viewDescripton);
userRoutes.get('/product/view-ingredients',authMiddleware.appAuth,productController.viewIngredients);
userRoutes.get('/product/view-uses',authMiddleware.appAuth,productController.viewUse);
userRoutes.post('/product/add-review',authMiddleware.appAuth,productController.addReview);
userRoutes.get('/product/view-review',authMiddleware.appAuth,productController.reviewList);
userRoutes.get('/product/view-product/:productId',authMiddleware.appAuth,productController.productView);
userRoutes.get('/product/comboDealFilters',authMiddleware.appAuth,productController.comboProductFilters);
userRoutes.get('/product/comboDeal-list',authMiddleware.appAuth,productController.comboDealList);






//cart
userRoutes.post('/cart/add-in-cart',authMiddleware.appAuth,cartController.addToCart);
userRoutes.post('/cart/update-quantity',authMiddleware.appAuth,cartController.updateQuantity);
userRoutes.post('/cart/remove-from-cart',authMiddleware.appAuth,cartController.removeFromCart);
userRoutes.get('/cart/cart-list',authMiddleware.appAuth,cartController.cartHistory);
userRoutes.get('/cart/coupon-list',authMiddleware.appAuth,cartController.couponList);


//wishlist
userRoutes.post('/wishlist/add-to-wishlist',authMiddleware.appAuth,wishlistController.addToWishlist);
userRoutes.post('/wishlist/remove-from-wishlist',authMiddleware.appAuth,wishlistController.removeFromWishlist);
userRoutes.get('/wishlist/wishlist-list',authMiddleware.appAuth,wishlistController.wishlist);
userRoutes.post('/wishlist/wishlist-to-cart',authMiddleware.appAuth,wishlistController.wishlistToCart);




//orders
userRoutes.post('/orders/add-order',authMiddleware.appAuth,orderController.placeOrder);
userRoutes.post('/order/add-address',authMiddleware.appAuth,orderController.addAddress);
userRoutes.get('/order/get-address',authMiddleware.appAuth,orderController.getAddress);
userRoutes.get('/countries', orderController.getAllCountries);
userRoutes.get('/states/:isoCode', orderController.getAllState);
userRoutes.get('/cities/:countryCode/:isoCode',orderController.getcities);
userRoutes.post('/order/edit-address',authMiddleware.appAuth,orderController.editAddress);
userRoutes.post('/order/delete-address',authMiddleware.appAuth,orderController.deleteAddress);
userRoutes.get('/order/order-list',authMiddleware.appAuth,orderController.getOrderList);
userRoutes.get('/order/order-history',authMiddleware.appAuth,orderController.orderHistory);
userRoutes.post('/order/return-order',authMiddleware.appAuth,orderController.returnOrder);
userRoutes.get('/order/return-order-history',authMiddleware.appAuth,orderController.returnOrderHistory);




//notifications
userRoutes.get('/notifications/notification-list',authMiddleware.appAuth,notificationController.notificationList);
userRoutes.get('/notifications/notification-test',authMiddleware.appAuth,notificationController.notificationTest);
userRoutes.post('/notifications/update-notification-preference',authMiddleware.appAuth,notificationController.updateNotificationPreference);
userRoutes.get('/notifications/read-notification',authMiddleware.appAuth,notificationController.readNotification);



module.exports = userRoutes;