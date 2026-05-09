const connectDb = require("../config/db");
const Car = require("../models/Car");
const User = require("../models/User");
const { hashPassword } = require("../services/auth.service");

const makes = [
  ["Toyota", ["Corolla", "Camry", "Yaris"]],
  ["Honda", ["Civic", "Accord", "Fit"]],
  ["BMW", ["320i", "X5", "X3"]],
  ["Nissan", ["Sunny", "X-Trail", "Leaf"]],
  ["Hyundai", ["Elantra", "Tucson", "Accent"]],
];
const cities = [
  ["Karachi", "Sindh"],
  ["Lahore", "Punjab"],
  ["Islamabad", "ICT"],
  ["Peshawar", "KPK"],
  ["Quetta", "Balochistan"],
];

const run = async () => {
  await connectDb();
  await Promise.all([User.deleteMany({}), Car.deleteMany({})]);

  const users = [];
  for (let i = 1; i <= 5; i += 1) {
    users.push(
      await User.create({
        firstName: `Demo${i}`,
        lastName: "User",
        email: `demo${i}@example.com`,
        password: await hashPassword("Password123"),
        isEmailVerified: true,
      })
    );
  }

  const cars = [];
  for (let i = 0; i < 40; i += 1) {
    const [make, models] = makes[i % makes.length];
    const [city, province] = cities[i % cities.length];
    cars.push({
      title: `${make} ${models[i % models.length]} ${2012 + (i % 12)}`,
      description: "Well-maintained demo listing",
      make,
      model: models[i % models.length],
      category: i % 2 === 0 ? "sedan" : "suv",
      year: 2012 + (i % 12),
      price: 8000 + i * 700,
      mileage: 20000 + i * 1200,
      fuelType: ["petrol", "diesel", "hybrid", "electric"][i % 4],
      transmission: i % 2 === 0 ? "automatic" : "manual",
      condition: i % 3 === 0 ? "used" : "reconditioned",
      images: [{ url: "https://placehold.co/600x400?text=Car" }],
      location: { city, province, country: "Pakistan" },
      seller: users[i % users.length].id,
      status: "active",
      featured: i % 7 === 0,
    });
  }
  await Car.insertMany(cars);
  // eslint-disable-next-line no-console
  console.log("Seed completed: users=5, cars=40");
  process.exit(0);
};

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
