const { z } = require("zod");

const contactSellerSchema = z.object({
  body: z.object({
    carId: z.string().min(1),
    message: z.string().min(1),
    contactMethod: z.enum(["email", "phone"]).optional(),
  }),
});

const testDriveSchema = z.object({
  body: z.object({
    carId: z.string().min(1),
    preferredDate: z.string().min(1),
    preferredTime: z.string().min(1),
    message: z.string().optional(),
    phone: z.string().optional(),
  }),
});

module.exports = { contactSellerSchema, testDriveSchema };
