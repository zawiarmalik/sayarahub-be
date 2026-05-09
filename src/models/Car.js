const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    make: { type: String, required: true, trim: true },
    model: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    year: { type: Number, required: true },
    price: { type: Number, required: true },
    mileage: { type: Number, required: true },
    fuelType: {
      type: String,
      enum: ["petrol", "diesel", "hybrid", "electric", "cng", "other"],
      required: true,
    },
    transmission: { type: String, enum: ["manual", "automatic"], required: true },
    condition: { type: String, enum: ["new", "used", "reconditioned"], required: true },
    bodyType: String,
    color: String,
    engineCapacity: Number,
    images: [{ url: String, publicId: String }],
    location: { city: String, province: String, country: String },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["active", "sold", "pending", "draft"], default: "active" },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        if (ret.seller && ret.seller._id) {
          ret.seller.id = ret.seller._id.toString();
          delete ret.seller._id;
        }
        return ret;
      },
    },
  }
);

carSchema.index({ title: "text", make: "text", model: "text", description: "text" });
carSchema.index({ make: 1 });
carSchema.index({ model: 1 });
carSchema.index({ category: 1 });
carSchema.index({ price: 1 });
carSchema.index({ year: 1 });
carSchema.index({ "location.city": 1 });
carSchema.index({ seller: 1 });

module.exports = mongoose.model("Car", carSchema);
