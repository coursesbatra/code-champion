import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ROLES, permissionsOf } from "../config/roles.js";

const SALT_ROUNDS = 12;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      maxlength: [50, "Name must be 50 characters or less."],
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true, // creates a unique index: two users can't share an email
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Email is not valid."],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [8, "Password must be at least 8 characters."],
      select: false, // never loaded unless a query asks for it with .select("+password")
    },
    role: {
      type: String,
      enum: { values: Object.values(ROLES), message: "Role must be user, manager or admin." },
      default: ROLES.USER,
    },
    // Raised on logout: every refresh token with an older version stops working.
    tokenVersion: { type: Number, default: 0, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        delete ret._id;
        delete ret.password;
        delete ret.tokenVersion;
        ret.permissions = permissionsOf(ret.role);
        return ret;
      },
    },
  },
);

// Schema validation runs first (so minlength checks the plain password), then this hook hashes it.
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

/** Compares a typed password with the stored hash. */
userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model("User", userSchema);
