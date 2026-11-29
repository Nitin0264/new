
import express from "express";

import authMiddleware from "../middleware/authMiddleware.js";

import {
  sendConnectionRequest,
  getIncomingRequests,
  getOutgoingRequests,
  respondToConnectionRequest,
  getConnections,
  removeConnection,
} from "../controllers/connectionController.js";

const router = express.Router();

// All connection routes require authentication
router.use(authMiddleware);

// Send a connection request
router.post("/send", sendConnectionRequest);

// Get incoming requests
router.get("/incoming", getIncomingRequests);

// Get outgoing requests
router.get("/outgoing", getOutgoingRequests);

// Accept or reject a request
router.patch("/:connectionId/respond", respondToConnectionRequest);

// Get accepted connections
router.get("/", getConnections);

// Remove an existing connection
router.delete("/:connectionId", removeConnection);

export default router;
