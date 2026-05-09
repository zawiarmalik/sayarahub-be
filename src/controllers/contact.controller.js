const Car = require("../models/Car");
const ContactRequest = require("../models/ContactRequest");
const TestDriveRequest = require("../models/TestDriveRequest");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");

const contactSeller = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.body.carId).populate("seller", "firstName lastName");
  if (!car) throw Object.assign(new Error("Car not found"), { statusCode: 404, code: "NOT_FOUND" });
  await ContactRequest.create({
    car: car.id,
    buyer: req.user?.id,
    seller: car.seller.id,
    message: req.body.message,
    contactMethod: req.body.contactMethod || "email",
  });
  return successResponse(
    res,
    { sellerName: `${car.seller.firstName} ${car.seller.lastName}`, contactMethod: req.body.contactMethod || "email" },
    "Seller contact request submitted"
  );
});

const requestTestDrive = asyncHandler(async (req, res) => {
  const date = new Date(req.body.preferredDate);
  if (Number.isNaN(date.getTime()) || date < new Date(new Date().toDateString())) {
    throw Object.assign(new Error("Preferred date cannot be in the past"), { statusCode: 422, code: "VALIDATION_ERROR" });
  }
  const car = await Car.findById(req.body.carId).populate("seller", "firstName lastName");
  if (!car) throw Object.assign(new Error("Car not found"), { statusCode: 404, code: "NOT_FOUND" });
  await TestDriveRequest.create({
    car: car.id,
    buyer: req.user?.id,
    seller: car.seller.id,
    preferredDate: date,
    preferredTime: req.body.preferredTime,
    message: req.body.message,
    phone: req.body.phone,
  });
  return successResponse(
    res,
    { sellerName: `${car.seller.firstName} ${car.seller.lastName}`, preferredDate: req.body.preferredDate, preferredTime: req.body.preferredTime },
    "Test drive request submitted"
  );
});

module.exports = { contactSeller, requestTestDrive };
