const mongoose = require("mongoose");
const Tour = require("../models/tourModel.js");

// for aliasing this value is fixed and then it will call allData
exports.aliasTopTours = (req, res, next) => {
  req.query.limit = "5";
  req.query.sort = "-rating,price";
  req.query.fields = "name,price,rating";
  next();
};


// errror handling catchAsync will be done later
exports.getAllTours = async (req, res) => {
  try {
    //start--for query handling
    // 1A) Basic Filtering: Copy req.query and exclude reserved keywords
    const queryObj = { ...req.query };
    const excludedFields = ["page", "sort", "limit", "fields"];
    excludedFields.forEach((el) => delete queryObj[el]);
    console.log("Aniket: queryObj", queryObj);

    // 1B) Advanced Filtering: Convert gte, gt, lte, lt into $gte, $gt, $lte, $lt
    let queryStr = JSON.stringify(queryObj);
    console.log("Aniket: queryStr1", queryStr);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);
    console.log("Aniket: queryStr2", queryStr);

    // Build the query (do NOT await yet so we can chain .sort()!) 
    // let query = Tour.find(JSON.parse(queryStr)).select("-__v"); is wrong no selecy here and 39 line
    let query = Tour.find(JSON.parse(queryStr));

    console.log("Aniket: req.query", req.query);

    // 2) Sorting
    if (req.query.sort) {
      // Convert "?sort=-price,rating" into "-price rating" for Mongoose
      const sortBy = req.query.sort.split(",").join(" ");
      query = query.sort(sortBy);
    } else {
      // Default sort: newest tours first (or use "price" for cheapest first)
      query = query.sort("-createdAt _id");
    }

    // 3) Field Limiting (?fields=name,price,rating)
    if (req.query.fields) {
      const fields = req.query.fields.split(",").join(" ");
      query = query.select(fields);
    } else {
      // Exclude __v by default when no specific fields are requested
      query = query.select("-__v");
    }

    // 4) Pagination (?page=2&limit=10)
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100;
    const skip = (page - 1) * limit;

    query = query.skip(skip).limit(limit);

    // Execute final query
    const tours = await query.lean(); // do not use when virtaual properties
    //const tours = await query;

    // Alternative: Chained Mongoose query methods
    // const chainedTours = await Tour.find()
    //   .where("rating")
    //   .gte(4.5)
    //   .where("price")
    //   .lt(100);

    //end--for query handling

    res.status(200).json({
      status: "success",
      requestedAt: req.requestTime,
      results: tours.length,
      data: {
        tours,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

exports.createTour = async (req, res) => {
  try {
    // method1
    // const newTour1 = await Tour.create(req.body);

    // method2
    const newTour2 = new Tour(req.body);
    await newTour2.save();

    res.status(201).json({
      status: "success",
      data: {
        tour: newTour2,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      name: err.name, //for schema validation , ValidationError
      message: err.message,
    });
  }
};

exports.getTourById = async (req, res) => {
  try {
    //const tour = await Tour.findById(req.params.id).select("-__v").lean();

    // const TourById = await Tour.findById(id);
    const getAllTour = await Tour.find().lean();
    const tour = getAllTour[req.params.id];

    if (!tour) {
      return res.status(404).json({
        status: "fail",
        message: "No tour found with that ID",
      });
    }

    res.status(200).json({
      status: "success",
      requestedAt: req.requestTime,
      data: { tour },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

exports.updateTour = async (req, res) => {
  try {
    const tour = await Tour.findByIdAndUpdate(req.params.id, req.body, {
      new: true, // Return the updated document instead of the old one
      runValidators: true, // Enforce your schema validation rules on updates
    }).select("-__v");

    if (!tour) {
      return res.status(404).json({
        status: "fail",
        message: "No tour found with that ID",
      });
    }

    res.status(200).json({
      status: "success",
      data: {
        tour,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

exports.deleteTour = async (req, res) => {
  try {
    const tour = await Tour.findByIdAndDelete(req.params.id);

    if (!tour) {
      return res.status(404).json({
        status: "fail",
        message: "No tour found with that ID",
      });
    }

    // 204 No Content is standard for successful DELETE requests
    res.status(204).json({
      status: "success",
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};

exports.deleteToursByRating = async (req, res) => {
  try {
    // Deletes every tour with rating: 4.5
    const result = await Tour.deleteMany(req.body);

    res.status(200).json({
      status: "success",
      deletedCount: result.deletedCount, // Shows how many documents were deleted
      message: `${result.deletedCount} tour(s) deleted`,
    });
  } catch (err) {
    res.status(400).json({
      status: "fail",
      message: err.message,
    });
  }
};
