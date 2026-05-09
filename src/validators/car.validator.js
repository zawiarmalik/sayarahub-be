const { z } = require("zod");

const carBase = {
  title: z.string().min(1),
  description: z.string().min(1),
  make: z.string().min(1),
  model: z.string().min(1),
  category: z.string().min(1),
  year: z.number(),
  price: z.number(),
  mileage: z.number(),
  fuelType: z.enum(["petrol", "diesel", "hybrid", "electric", "cng", "other"]),
  transmission: z.enum(["manual", "automatic"]),
  condition: z.enum(["new", "used", "reconditioned"]),
};

const createCarSchema = z.object({
  body: z.object({
    ...carBase,
    bodyType: z.string().optional(),
    color: z.string().optional(),
    engineCapacity: z.number().optional(),
    images: z.array(z.object({ url: z.string().url() })).optional().default([]),
    location: z.object({
      city: z.string().min(1),
      province: z.string().min(1),
      country: z.string().optional().default(""),
    }),
  }),
});

const updateCarSchema = z.object({
  body: z.object(carBase).partial().extend({
    status: z.enum(["active", "sold", "pending", "draft"]).optional(),
    location: z
      .object({ city: z.string().optional(), province: z.string().optional(), country: z.string().optional() })
      .optional(),
    images: z.array(z.object({ url: z.string().url(), publicId: z.string().optional() })).optional(),
  }),
});

module.exports = { createCarSchema, updateCarSchema };
