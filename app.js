const mongoose = require("mongoose");
const express = require("express");
const morgan = require("morgan");
const helmet = require('helmet');
const cors = require('cors');
const Tour = require("./models/tourModel");
const tourRouter = require("./routes/tourRoute");
const userRouter = require("./routes/userRoute");
const { xss } = require('express-xss-sanitizer');
require("dotenv").config(); //reads that .env file, and parses the keys and values

const app = express();


// 🛡️ SECURE HEADERS FIRST: Place Helmet at the top of the stack so
// protective HTTP headers are applied to EVERY response, including
// errors, static files, and early API route exits.
app.use(helmet());


// Allow only this client if frontend is on this server
const corsOptions = {
  origin: 'http://localhost:5173',
};
app.use(cors(corsOptions));

app.use(express.urlencoded({ extended: true }));
// ✅ Correct configuration with an options object
app.use(express.json({ limit: "10kb" })); // use middleware specially in POST method


//logger
app.use(morgan("dev"));


// //protects your app from Cross-Site Scripting (XSS)—an attack where someone submits hidden code (like <script>stealCookies()</script>)
app.use(xss()); 

app.set("query parser", "extended"); // for query paramter lte, gte


//rate limit from an IP-address
const rateLimit = require("express-rate-limit");
const limiter = rateLimit({
  max: 5, // 🔢 Maximum 100 requests per IP address
  windowMs: 60 * 60 * 1000, // ⏱️ Time window: 1 hour (in milliseconds)
  message: "Too many requests from this IP, please try again in an hour!", // 🚫 Error message
  legacyHeaders: true, //this parameter is responsible to display X-RateLimit-Limit & X-RateLimit-Remaining
});
// Apply the limiter middleware globally to all routes starting with /api
app.use("/api", limiter);


app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});


app.use("/api/v1/tours", tourRouter);
app.use("/api/v1/users", userRouter);

module.exports = app;