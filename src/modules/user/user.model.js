const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otpCode: { type: String },
    otpExpires: { type: Date },

    // Update options

    gender: {
      type: String,
      enum: ["male", "female"],
    },
    age: {
      type: Number,
      min: 0,
    },
    weight: {
      type: Number,
      min: 0,
    },
  },

  {
    timestamps: true, // adds createdAt & updatedAt automatically
  }
);

// const otp = new mongoose.Schema(
//   {

//     otpCode: { type: String },
//     otpExpires: { type: Date },

//     user_id:{
//       type:mongoose.Types.ObjectId()
//     }
//   },

//   {
//     timestamps: true, // adds createdAt & updatedAt automatically
//   }
// );

module.exports = mongoose.model("User", userSchema);
