import { Schema, model, models } from "mongoose";

const LeadSchema = new Schema(
   {
      // Unique Google Maps identifier
      cid: {
         type: String,
         required: true,
         unique: true,
         index: true,
      },

      // Search job that found this lead
      inputId: {
         type: String,
         index: true,
      },

      // Basic business information
      title: String,
      category: String,
      categories: [String],

      address: String,
      phone: String,
      website: String,
      link: String,

      plusCode: String,

      description: String,

      // Ratings
      rating: Number,
      reviewCount: Number,

      // Location
      location: {
         type: {
            type: String,
            enum: ["Point"],
            default: "Point",
         },
         coordinates: {
            type: [Number], // [longitude, latitude]
            default: undefined,
         },
      },

      // Status
      status: String,
      timezone: String,
      priceRange: String,

      // Opening hours
      openHours: {
         type: Map,
         of: [String],
      },

      // Popular times
      popularTimes: {
         type: Schema.Types.Mixed,
      },

      // Images
      thumbnail: String,
      images: [Schema.Types.Mixed],

      // Reviews summary
      reviewsPerRating: {
         type: Map,
         of: Number,
      },

      // Optional extra data
      menu: Schema.Types.Mixed,
      owner: Schema.Types.Mixed,
      completeAddress: Schema.Types.Mixed,
      about: [Schema.Types.Mixed],
      orderOnline: [Schema.Types.Mixed],
      reservations: Schema.Types.Mixed,

      // Raw scraper response
      raw: {
         type: Schema.Types.Mixed,
         required: true,
      },
   },
   {
      timestamps: true,
   },
);

LeadSchema.index({ location: "2dsphere" });

export default models.Lead || model("Lead", LeadSchema);
