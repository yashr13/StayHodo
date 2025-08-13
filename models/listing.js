const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const Review = require("./review.js");

const DEFAULT_IMAGE_URL = "https://plus.unsplash.com/premium_photo-1682377521697-bc598b52b08a?q=80&w=1215&auto=format&fit=crop";

const ImageSchema = new Schema({
  filename: String,
  url: String,
}, { _id: false });

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  image: {
    type: ImageSchema,
    default: {
      filename: "",
      url: DEFAULT_IMAGE_URL
    },
  },
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: "Review",
    }
  ],
  owner: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

// ✅ Utility to normalize image field
function normalizeImageField(val) {
  if (typeof val === 'string') {
    return {
      filename: "",
      url: val === "" ? DEFAULT_IMAGE_URL : val
    };
  }
  return val;
}

// ✅ Pre-validation middleware (runs on both create & save)
listingSchema.pre('validate', function (next) {
  this.image = normalizeImageField(this.image);
  next();
});

// ✅ Pre-update middleware (runs on updateOne, findOneAndUpdate, etc.)
listingSchema.pre(['updateOne', 'findOneAndUpdate'], function (next) {
  const update = this.getUpdate();
  if (update.image) {
    update.image = normalizeImageField(update.image);
    this.setUpdate(update);
  } else if (update.$set && update.$set.image) {
    update.$set.image = normalizeImageField(update.$set.image);
    this.setUpdate(update);
  }
  next();
});

listingSchema.post("findOneAndDelete", async (listing) =>{
  if (listing){
    await Review.deleteMany({_id: {$in: listing.reviews}});
  } 
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
