const Car = require("../models/Car");
const asyncHandler = require("../utils/asyncHandler");
const { successResponse } = require("../utils/apiResponse");
const { buildPaginationMeta, getPagination } = require("../utils/pagination");
const { buildCarFilter } = require("./car.controller");

const searchCars = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query.page, req.query.limit);
  const filter = buildCarFilter(req.query);
  if (req.query.q) filter.$text = { $search: req.query.q };
  const [cars, total] = await Promise.all([
    Car.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Car.countDocuments(filter),
  ]);
  return successResponse(res, { cars, pagination: buildPaginationMeta(page, limit, total) });
});

const filterMeta = asyncHandler(async (_req, res) => {
  const [makes, categories, cities, provinces, priceRange, yearRange] = await Promise.all([
    Car.distinct("make", { status: "active" }),
    Car.distinct("category", { status: "active" }),
    Car.distinct("location.city", { status: "active" }),
    Car.distinct("location.province", { status: "active" }),
    Car.aggregate([{ $match: { status: "active" } }, { $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }]),
    Car.aggregate([{ $match: { status: "active" } }, { $group: { _id: null, min: { $min: "$year" }, max: { $max: "$year" } } }]),
  ]);
  return successResponse(res, {
    makes,
    categories,
    cities,
    provinces,
    priceRange: priceRange[0] ? { min: priceRange[0].min, max: priceRange[0].max } : { min: 0, max: 0 },
    yearRange: yearRange[0] ? { min: yearRange[0].min, max: yearRange[0].max } : { min: 0, max: 0 },
  });
});

const makes = asyncHandler(async (_req, res) => {
  const data = await Car.aggregate([{ $match: { status: "active" } }, { $group: { _id: "$make", count: { $sum: 1 } } }]);
  return successResponse(res, data.map((item) => ({ id: item._id, name: item._id, count: item.count })));
});

const models = asyncHandler(async (req, res) => {
  const match = { status: "active", ...(req.query.make ? { make: req.query.make } : {}) };
  const data = await Car.aggregate([{ $match: match }, { $group: { _id: "$model", count: { $sum: 1 } } }]);
  return successResponse(res, data.map((item) => ({ id: item._id, name: item._id, count: item.count })));
});

module.exports = { searchCars, filterMeta, makes, models };
