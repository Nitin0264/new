
import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema(
  {
    // User who sends the connection request
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // User who receives the connection request
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Connection request status
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate requests in the same direction
connectionSchema.index(
  { requester: 1, recipient: 1 },
  { unique: true }
);

// Prevent users from sending requests to themselves
connectionSchema.pre("validate", function (next) {
  if (this.requester.equals(this.recipient)) {
    return next(new Error("Users cannot connect with themselves."));
  }

  next();
});

const Connection = mongoose.model("Connection", connectionSchema);

export default Connection;
