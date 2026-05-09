const express = require("express");
const controller = require("../controllers/search.controller");

const router = express.Router();

router.get("/cars", controller.searchCars);
router.get("/filters", controller.filterMeta);
router.get("/makes", controller.makes);
router.get("/models", controller.models);

module.exports = router;
