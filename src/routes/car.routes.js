const express = require("express");
const controller = require("../controllers/car.controller");
const { optionalAuth, requireAuth } = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const { createCarSchema, updateCarSchema } = require("../validators/car.validator");

const router = express.Router();

router.get("/", optionalAuth, controller.listCars);
router.get("/user/:userId", optionalAuth, controller.userCars);
router.get("/favorites", requireAuth, controller.favorites);
router.get("/:carId", controller.getCarById);
router.post("/", requireAuth, validate(createCarSchema), controller.createCar);
router.put("/:carId", requireAuth, validate(updateCarSchema), controller.updateCar);
router.delete("/:carId", requireAuth, controller.deleteCar);
router.post("/:carId/favorite", requireAuth, controller.addFavorite);
router.delete("/:carId/favorite", requireAuth, controller.removeFavorite);

module.exports = router;
