
import mongoose from "mongoose";
import Connection from "../models/connection.js";
import User from "../models/user.js";

// Send a connection request
export const sendConnectionRequest = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const requesterId = req.user._id;

    if (!recipientId || !mongoose.isValidObjectId(recipientId)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid recipient ID.",
      });
    }

    if (requesterId.toString() === recipientId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a connection request to yourself.",
      });
    }

    const recipientExists = await User.exists({
      _id: recipientId,
      role: { $ne: "admin" },
    });

    if (!recipientExists) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const existingConnection = await Connection.findOne({
      $or: [
        { requester: requesterId, recipient: recipientId },
        { requester: recipientId, recipient: requesterId },
      ],
    });

    if (existingConnection) {
      if (existingConnection.status === "accepted") {
        return res.status(409).json({
          success: false,
          message: "You are already connected with this user.",
        });
      }

      if (existingConnection.status === "pending") {
        const isIncoming =
          existingConnection.recipient.toString() ===
          requesterId.toString();

        return res.status(409).json({
          success: false,
          message: isIncoming
            ? "This user has already sent you a connection request."
            : "Connection request already sent.",
        });
      }

      // Allow the original requester to resend a rejected request
      if (
        existingConnection.requester.toString() ===
        requesterId.toString()
      ) {
        existingConnection.status = "pending";
        await existingConnection.save();

        return res.status(200).json({
          success: true,
          message: "Connection request sent again successfully.",
          connection: existingConnection,
        });
      }

      // Reuse the existing rejected request in the opposite direction
      existingConnection.requester = requesterId;
      existingConnection.recipient = recipientId;
      existingConnection.status = "pending";
      await existingConnection.save();

      return res.status(200).json({
        success: true,
        message: "Connection request sent successfully.",
        connection: existingConnection,
      });
    }

    const connection = await Connection.create({
      requester: requesterId,
      recipient: recipientId,
    });

    return res.status(201).json({
      success: true,
      message: "Connection request sent successfully.",
      connection,
    });
  } catch (error) {
    console.error("Send connection request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send connection request.",
    });
  }
};

// Search CareerAI users
export const searchUsers = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    const searchTerm = q?.trim();

    if (!searchTerm || searchTerm.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Please enter at least 2 characters to search.",
      });
    }

    const escapedSearch = searchTerm.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const searchRegex = new RegExp(escapedSearch, "i");

    const currentPage = Math.max(1, parseInt(page, 10) || 1);
    const resultsPerPage = Math.min(
      50,
      Math.max(1, parseInt(limit, 10) || 10)
    );

    const filter = {
      _id: { $ne: req.user._id },
      role: { $ne: "admin" },
      $or: [
        { name: searchRegex },
        { headline: searchRegex },
        { location: searchRegex },
        { skills: searchRegex },
      ],
    };

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select("name profilePicture headline location skills role")
        .sort({ name: 1 })
        .skip((currentPage - 1) * resultsPerPage)
        .limit(resultsPerPage)
        .lean(),

      User.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Users fetched successfully.",
      users,
      pagination: {
        currentPage,
        resultsPerPage,
        totalUsers,
        totalPages: Math.ceil(totalUsers / resultsPerPage),
      },
    });
  } catch (error) {
    console.error("Search users error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to search users.",
    });
  }
};

// Get incoming connection requests
export const getIncomingRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      recipient: req.user._id,
      status: "pending",
    })
      .populate(
        "requester",
        "name profilePicture headline location role"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get incoming requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch incoming requests.",
    });
  }
};

// Get outgoing connection requests
export const getOutgoingRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      requester: req.user._id,
      status: "pending",
    })
      .populate(
        "recipient",
        "name profilePicture headline location role"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get outgoing requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch outgoing requests.",
    });
  }
};

// Accept or reject a connection request
export const respondToConnectionRequest = async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { action } = req.body;

    if (!mongoose.isValidObjectId(connectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid connection request ID.",
      });
    }

    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be either accept or reject.",
      });
    }

    const connection = await Connection.findOne({
      _id: connectionId,
      recipient: req.user._id,
      status: "pending",
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Pending connection request not found.",
      });
    }

    connection.status = action === "accept" ? "accepted" : "rejected";

    await connection.save();

    return res.status(200).json({
      success: true,
      message:
        action === "accept"
          ? "Connection request accepted successfully."
          : "Connection request rejected successfully.",
      connection,
    });
  } catch (error) {
    console.error("Respond to connection request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process connection request.",
    });
  }
};

// Get all accepted connections
export const getConnections = async (req, res) => {
  try {
    const connections = await Connection.find({
      $or: [
        { requester: req.user._id },
        { recipient: req.user._id },
      ],
      status: "accepted",
    })
      .populate(
        "requester",
        "name profilePicture headline location role"
      )
      .populate(
        "recipient",
        "name profilePicture headline location role"
      )
      .sort({ updatedAt: -1 });

    const users = connections.map((connection) => {
      const requester = connection.requester;
      const recipient = connection.recipient;

      const connectedUser =
        requester._id.toString() === req.user._id.toString()
          ? recipient
          : requester;

      return {
        connectionId: connection._id,
        connectedAt: connection.updatedAt,
        user: connectedUser,
      };
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      connections: users,
    });
  } catch (error) {
    console.error("Get connections error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch your connections.",
    });
  }
};

// Remove an accepted connection
export const removeConnection = async (req, res) => {
  try {
    const { connectionId } = req.params;

    if (!mongoose.isValidObjectId(connectionId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid connection ID.",
      });
    }

    const connection = await Connection.findOneAndDelete({
      _id: connectionId,
      status: "accepted",
      $or: [
        { requester: req.user._id },
        { recipient: req.user._id },
      ],
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Connection not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Connection removed successfully.",
    });
  } catch (error) {
    console.error("Remove connection error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to remove connection.",
    });
  }
};
