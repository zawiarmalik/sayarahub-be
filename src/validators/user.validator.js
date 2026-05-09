const { z } = require("zod");

const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).optional(),
    lastName: z.string().min(1).optional(),
    phone: z.string().optional(),
    location: z
      .object({
        city: z.string().optional(),
        province: z.string().optional(),
        country: z.string().optional(),
      })
      .optional(),
  }),
});

module.exports = { updateProfileSchema };
