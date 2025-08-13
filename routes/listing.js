const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { isLoggedIn } = require("../middleware.js");
const { isOwner } = require("../middleware.js");

const listingController = require("../controllers/listings.js");
const multer = require('multer');
const { storage } = require("../cloudConfig.js");
const upload = multer({ storage });

router.route("/")
    .get(listingController.index) //Index Route

    .post(isLoggedIn, upload.single('listing[image]'), wrapAsync(listingController.createListing)); //Create Route

//New Route
router.get("/new", isLoggedIn, listingController.renderNewForm);

router.route("/:id")
    .get(listingController.showListing)  //Show Route
    .put(isLoggedIn, isOwner, upload.single('listing[image]'), listingController.updateListing) //Update Route
    .delete(isLoggedIn, isOwner, listingController.destroyListing); //Delete Route

//Edit Route
router.get("/:id/edit", isLoggedIn, isOwner, listingController.renderEditForm);

module.exports = router; 