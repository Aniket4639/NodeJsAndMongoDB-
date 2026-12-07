const mongoose = require("mongoose");

const tourSchema = new mongoose.Schema(
  {
    // id: {
    //   type: Number,
    //   unique: true,
    // },
    name: {
      type: String,
      required: [true, "A tour must have a name"],
      // unique: true,
      default: "XXX",
    },
    rating: Number,
    price: {
      type: Number,
      required: [true, "A tour must have a price"],
    },
    createdAt: {
      //if this paramter is not in databse, then current time
      type: Date,
      default: Date.now, // Automatically sets the current time when created
    },
  },
  {
    // Stop saving __v to MongoDB for new documents
    versionKey: false,

    // Remove __v from API JSON responses (even for older documents)
    toJSON: {
      virtuals: true,
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  },
);

// this is not good practice, just practice
// Automatically assign id: 1, 2, 3... before saving a new document
// tourSchema.pre("save", async function () {
//   if (!this.isNew || this.id) return;

//   const lastTour = await this.constructor.findOne().sort({ id: -1 }).lean();
//   this.id = lastTour && lastTour.id ? lastTour.id + 1 : 1;
// });


//virtaual properties
// tourSchema.virtual("discountedPrice").get(function () {
//   return this.price - 20;
// });

// Automatically maps to the "tours" collection in MongoDB
const Tour = mongoose.model("Tour", tourSchema);

module.exports = Tour;
