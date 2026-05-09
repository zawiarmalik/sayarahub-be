const Car = require("../models/Car");
const Favorite = require("../models/Favorite");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { buildPaginationMeta, getPagination } = require("../utils/pagination");

const buildCarFilter = (query, user) => {
  const filter = {};
  if (!query.status) filter.status = "active";
  if (query.status && user?.role === "admin") filter.status = query.status;
  ["make", "model", "category", "fuelType", "transmission", "condition", "seller"].forEach((key) => {
    if (query[key]) filter[key] = query[key];
  });
  if (query.city) filter["location.city"] = query.city;
  if (query.province) filter["location.province"] = query.province;
  if (query.priceMin || query.priceMax) filter.price = {};
  if (query.priceMin) filter.price.$gte = Number(query.priceMin);
  if (query.priceMax) filter.price.$lte = Number(query.priceMax);
  if (query.yearMin || query.yearMax) filter.year = {};
  if (query.yearMin) filter.year.$gte = Number(query.yearMin);
  if (query.yearMax) filter.year.$lte = Number(query.yearMax);
  if (query.mileageMin || query.mileageMax) filter.mileage = {};
  if (query.mileageMin) filter.mileage.$gte = Number(query.mileageMin);
  if (query.mileageMax) filter.mileage.$lte = Number(query.mileageMax);
  return filter;
};

const sortMap = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_low: { price: 1 },
  price_high: { price: -1 },
  year_new: { year: -1 },
  year_old: { year: 1 },
  mileage_low: { mileage: 1 },
  mileage_high: { mileage: -1 },
};

const listCars = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
  const filter = buildCarFilter(req.query, req.user);
  const [cars, total] = await Promise.all([
    Car.find(filter).populate("seller", "firstName lastName avatar rating").sort(sortMap[req.query.sort] || { createdAt: -1 }).skip(skip).limit(limit),
    Car.countDocuments(filter),
  ]);
  return successResponse(res, { cars, pagination: buildPaginationMeta(page, limit, total) });
});

const getCarById = asyncHandler(async (req, res) => {
  const car = await Car.findByIdAndUpdate(req.params.carId, { $inc: { views: 1 } }, { new: true }).populate(
    "seller",
    "firstName lastName avatar rating"
  );
  if (!car) {
    const err = new Error("Car not found");
    err.statusCode = 404;
    err.code = "NOT_FOUND";
    throw err;
  }
  return successResponse(res, car);
});

const createCar = asyncHandler(async (req, res) => {
  const car = await Car.create({ ...req.body, seller: req.user.id });
  return successResponse(res, car, "Car created", 201);
});

const updateCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.carId);
  if (!car) {
    const err = new Error("Car not found");
    err.statusCode = 404;
    err.code = "NOT_FOUND";
    throw err;
  }
  if (String(car.seller) !== req.user.id && req.user.role !== "admin") {
    const err = new Error("Forbidden");
    err.statusCode = 403;
    err.code = "FORBIDDEN";
    throw err;
  }
  Object.assign(car, req.body);
  await car.save();
  return successResponse(res, car, "Car updated");
});

const deleteCar = asyncHandler(async (req, res) => {
  const car = await Car.findById(req.params.carId);
  if (!car) throw Object.assign(new Error("Car not found"), { statusCode: 404, code: "NOT_FOUND" });
  if (String(car.seller) !== req.user.id && req.user.role !== "admin") {
    throw Object.assign(new Error("Forbidden"), { statusCode: 403, code: "FORBIDDEN" });
  }
  car.status = "draft";
  await car.save();
  return successResponse(res, {}, "Car deleted successfully");
});

const userCars = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
  const isOwner = req.user && req.user.id === req.params.userId;
  const filter = { seller: req.params.userId, ...(isOwner ? {} : { status: "active" }) };
  const [cars, total] = await Promise.all([
    Car.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Car.countDocuments(filter),
  ]);
  return successResponse(res, { cars, pagination: buildPaginationMeta(page, limit, total) });
});

const favorites = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
  const [items, total] = await Promise.all([
    Favorite.find({ user: req.user.id }).populate("car").skip(skip).limit(limit).sort({ createdAt: -1 }),
    Favorite.countDocuments({ user: req.user.id }),
  ]);
  return successResponse(res, { cars: items.map((item) => item.car).filter(Boolean), pagination: buildPaginationMeta(page, limit, total) });
});

const addFavorite = asyncHandler(async (req, res) => {
  await Favorite.updateOne({ user: req.user.id, car: req.params.carId }, { $setOnInsert: { user: req.user.id, car: req.params.carId } }, { upsert: true });
  return successResponse(res, {}, "Car added to favorites");
});

const removeFavorite = asyncHandler(async (req, res) => {
  await Favorite.deleteOne({ user: req.user.id, car: req.params.carId });
  return successResponse(res, {}, "Car removed from favorites");
});

module.exports = { listCars, getCarById, createCar, updateCar, deleteCar, userCars, favorites, addFavorite, removeFavorite, buildCarFilter };
