const express = require("express");
var app = express();
const http = require("http");  
require("./src/configuration/db");

require('dotenv').config();
const cors = require('cors');
const bodyParser = require('body-parser')

app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());
app.set('trust proxy', true);

const adminRoutes = require('./src/routes/admin.routes');
const userRoutes = require('./src/routes/user.routes');

app.all("*", (req, res, next) => {
     let obj = {
          Host: req.headers.host,
          ContentType: req.headers['content-type'],
          Url: req.originalUrl,
          Method: req.method,
          Query: req.query,
          Body: req.body,
          Params: req.params[0]
     }

     console.log("body stringify",JSON.stringify(req.body));
	console.log("body stringify",JSON.stringify(req.query));
     console.log("Common Request is===========>", [obj]);
     next();
});


app.use('/api/admin', adminRoutes);
app.use('/api/user',userRoutes);

app.listen(process.env.PORT, () => {
     console.log(`Server running on port ${process.env.PORT}`);
 });
 
 



