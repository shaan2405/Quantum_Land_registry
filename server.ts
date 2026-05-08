import express from "express";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import cors from "cors";
import crypto from "crypto";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

console.log("QuantumShield Server: Initializing MERN Stack...");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/quantumshield";

mongoose.connect(MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch(err => {
    console.error("MongoDB connection error:", err);
    // In a real MERN app, we might want to exit, but for demo we'll log
  });

// Mongoose Schemas
const PropertySchema = new mongoose.Schema({
  property_id: { type: String, required: true, unique: true },
  property_address: { type: String, required: true, unique: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  current_owner: { type: String, required: true },
  document_hash: { type: String, required: true, index: true },
  ai_score: { type: Number, default: 99.8 },
  ai_status: { type: String, default: "SECURE" },
  signature: { type: String, required: true },
  public_key: { type: String, required: true },
  registration_date: { type: Date, default: Date.now }
});

const TransactionSchema = new mongoose.Schema({
  transaction_id: { type: String, required: true, unique: true },
  property_id: { type: String, required: true },
  seller: { type: String, required: true },
  buyer: { type: String, required: true },
  bond_hash: { type: String, required: true },
  status: { type: String, enum: ["PENDING_BUYER", "COMPLETED"], default: "PENDING_BUYER" },
  seller_signature: { type: String, required: true },
  buyer_signature: { type: String },
  timestamp: { type: Date, default: Date.now }
});

const BlockchainSchema = new mongoose.Schema({
  block_index: { type: Number, required: true, unique: true },
  timestamp: { type: String, required: true },
  property_id: { type: String, required: true },
  previous_owner: { type: String },
  new_owner: { type: String, required: true },
  bond_hash: { type: String, required: true },
  previous_hash: { type: String, required: true },
  hash: { type: String, required: true }
});

const PropertyModel = mongoose.model("Property", PropertySchema);
const TransactionModel = mongoose.model("Transaction", TransactionSchema);
const BlockchainModel = mongoose.model("Blockchain", BlockchainSchema);

// Simple Blockchain Implementation
class Block {
  index: number;
  timestamp: string;
  property_id: string;
  previous_owner: string | null;
  new_owner: string;
  bond_hash: string;
  previous_hash: string;
  hash: string;

  constructor(
    index: number,
    timestamp: string,
    property_id: string,
    previous_owner: string | null,
    new_owner: string,
    bond_hash: string,
    previous_hash: string
  ) {
    this.index = index;
    this.timestamp = timestamp;
    this.property_id = property_id;
    this.previous_owner = previous_owner;
    this.new_owner = new_owner;
    this.bond_hash = bond_hash;
    this.previous_hash = previous_hash;
    this.hash = this.calculateHash();
  }

  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(
        this.index +
        this.timestamp +
        this.property_id +
        (this.previous_owner || "") +
        this.new_owner +
        this.bond_hash +
        this.previous_hash
      )
      .digest("hex");
  }
}

const getLatestBlock = async () => {
  try {
    return await BlockchainModel.findOne().sort({ block_index: -1 });
  } catch (err) {
    console.error("Error getting latest block:", err);
    return null;
  }
};

const addBlock = async (
  propertyId: string,
  previousOwner: string | null,
  newOwner: string,
  bondHash: string
) => {
  try {
    const latestBlock = await getLatestBlock();
    const index = latestBlock ? latestBlock.block_index + 1 : 0;
    const previousHash = latestBlock ? latestBlock.hash : "0";
    const timestamp = new Date().toISOString();
    const newBlock = new Block(
      index,
      timestamp,
      propertyId,
      previousOwner,
      newOwner,
      bondHash,
      previousHash
    );

    await BlockchainModel.create({
      block_index: newBlock.index,
      timestamp: newBlock.timestamp,
      property_id: newBlock.property_id,
      previous_owner: newBlock.previous_owner,
      new_owner: newBlock.new_owner,
      bond_hash: newBlock.bond_hash,
      previous_hash: newBlock.previous_hash,
      hash: newBlock.hash
    });
    console.log(`Block #${index} added to blockchain for ${propertyId}`);
  } catch (err) {
    console.error("Error adding block to blockchain:", err);
  }
};

// AI Fraud Detection Mock (CNN Simulation)
const runAIAnalysis = (fileBuffer: Buffer) => {
  // In a real project, this would call a TFLite/Tensorflow model
  // For the hackathon, we simulate a deep analysis based on file structure
  const hashPrefix = crypto.createHash("md5").update(fileBuffer).digest("hex").substring(0, 2);
  const scoreBase = parseInt(hashPrefix, 16);

  // High score usually, but small chance of "suspicion" for demo
  const confidence = 95 + (scoreBase % 5);
  let status = "SECURE";

  if (confidence < 96) status = "WARNING";
  if (confidence < 95.5) status = "SUSPICIOUS";

  return { confidence, status };
};

// PQC Mock Implementation (Dilithium-like using Ed25519)
const generatePQCKeypair = () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  return {
    publicKey: publicKey.export({ type: "spki", format: "pem" }).toString(),
    privateKey: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  };
};

const signPQC = (data: string, privateKeyPem: string) => {
  const privateKey = crypto.createPrivateKey(privateKeyPem);
  const signature = crypto.sign(undefined, Buffer.from(data), privateKey);
  return signature.toString("base64");
};

const verifyPQC = (data: string, signatureBase64: string, publicKeyPem: string) => {
  try {
    const publicKey = crypto.createPublicKey(publicKeyPem);
    return crypto.verify(undefined, Buffer.from(data), publicKey, Buffer.from(signatureBase64, "base64"));
  } catch (e) {
    console.error("PQC Verification Error:", e);
    return false;
  }
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Debug logger
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
  });

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === "application/pdf") {
        cb(null, true);
      } else {
        cb(new Error("Only PDF files are allowed"));
      }
    },
  });

  const apiRouter = express.Router();

  // Middleware to check DB connection
  const checkDb = (req: any, res: any, next: any) => {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: "Database not connected. Please set your MONGODB_URI in the AI Studio Secrets panel to use the MERN stack."
      });
    }
    next();
  };

  apiRouter.get("/health", (req, res) => {
    res.json({
      status: "ok",
      db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
      timestamp: new Date().toISOString()
    });
  });

  // 1. Document Registration API
  apiRouter.post("/register", checkDb, upload.single("file"), async (req: any, res) => {
    try {
      const { owner, property_id, property_address, latitude, longitude } = req.body;
      const file = req.file;

      if (!owner || !file || !property_id || !property_address || !latitude || !longitude) {
        return res.status(400).json({ error: "Owner, Property ID, Address, GPS and file are required" });
      }

      // Check if property ID already exists
      const existingId = await PropertyModel.findOne({ property_id });
      if (existingId) {
        return res.status(400).json({ error: "Property ID already registered" });
      }

      // Check if physical address is already registered (The New Fix)
      const existingAddress = await PropertyModel.findOne({ property_address });
      if (existingAddress) {
        return res.status(400).json({
          error: "This physical location is already registered",
          property_id: existingAddress.property_id
        });
      }

      const fileHash = crypto.createHash("sha256").update(file.buffer).digest("hex");

      // Check if document already exists (The Fix)
      const existingDoc = await PropertyModel.findOne({ document_hash: fileHash });
      if (existingDoc) {
        return res.status(400).json({
          error: "This document is already registered to another property",
          property_id: existingDoc.property_id
        });
      }

      const { publicKey, privateKey } = generatePQCKeypair();
      const signature = signPQC(fileHash, privateKey);

      // Run AI Scan
      const aiResults = runAIAnalysis(file.buffer);

      const newProperty = await PropertyModel.create({
        property_id,
        property_address,
        latitude,
        longitude,
        current_owner: owner,
        document_hash: fileHash,
        ai_score: aiResults.confidence,
        ai_status: aiResults.status,
        signature,
        public_key: publicKey
      });

      console.log(`Property registered with AI Scan. Score: ${aiResults.confidence}%`);

      // Genesis block for this property
      await addBlock(property_id, null, owner, fileHash);

      res.json({
        status: "Registered",
        owner,
        property_id,
        ai_score: aiResults.confidence,
        ai_status: aiResults.status
      });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(500).json({ error: `Server error: ${error.message}` });
    }
  });

  // 2. Ownership Transfer API (Two-Stage Multi-Sig)
  apiRouter.post("/transfer/initiate", checkDb, async (req: any, res) => {
    try {
      const { property_id, seller, buyer } = req.body;

      if (!property_id || !seller || !buyer) {
        return res.status(400).json({ error: "Property ID, Seller and Buyer are required" });
      }

      const property = await PropertyModel.findOne({ property_id });
      if (!property) return res.status(404).json({ error: "Property not found" });
      if (property.current_owner.toLowerCase() !== seller.toLowerCase()) {
        return res.status(403).json({ error: "You do not currently own this property" });
      }

      const transaction_id = `TX-${Date.now()}`;
      const bondPayload = `${property_id}-${seller}-${buyer}-${Date.now()}-${property.document_hash}`;
      const bond_hash = crypto.createHash("sha256").update(bondPayload).digest("hex");

      const { privateKey } = generatePQCKeypair();
      const seller_signature = signPQC(bond_hash, privateKey);

      await TransactionModel.create({
        transaction_id,
        property_id,
        seller,
        buyer,
        bond_hash,
        seller_signature,
        status: "PENDING_BUYER"
      });

      res.json({ message: "Transfer initiated. Awaiting buyer signature.", transaction_id, bond_hash });
    } catch (error: any) {
      console.error("Initiation error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.post("/transfer/complete", checkDb, async (req: any, res) => {
    try {
      const { transaction_id, buyer_name } = req.body;

      const tx = await TransactionModel.findOne({ transaction_id, status: "PENDING_BUYER" });
      if (!tx) return res.status(404).json({ error: "Pending transaction not found" });
      if (tx.buyer.toLowerCase() !== buyer_name.toLowerCase()) return res.status(403).json({ error: "Buyer mismatch" });

      const { privateKey } = generatePQCKeypair();
      const buyer_signature = signPQC(tx.bond_hash, privateKey);

      tx.status = "COMPLETED";
      tx.buyer_signature = buyer_signature;
      await tx.save();

      // Update property owner
      const property = await PropertyModel.findOne({ property_id: tx.property_id });
      if (property) {
        const previousOwner = property.current_owner;
        property.current_owner = tx.buyer;
        await property.save();
        // Add to Blockchain
        await addBlock(tx.property_id, previousOwner, tx.buyer, tx.bond_hash);
      }

      res.json({ message: "Transfer completed and added to blockchain!", transaction_id: tx.transaction_id });
    } catch (error: any) {
      console.error("Completion error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  apiRouter.get("/transfer/pending/:buyer", checkDb, async (req: any, res) => {
    try {
      const pending = await TransactionModel.find({ buyer: req.params.buyer, status: "PENDING_BUYER" });
      res.json(pending);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pending" });
    }
  });

  apiRouter.get("/properties", checkDb, async (req: any, res) => {
    try {
      const properties = await PropertyModel.find().sort({ registration_date: -1 });
      res.json(properties);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch properties" });
    }
  });

  // 3. Ownership History API
  apiRouter.get("/history/:property_id", checkDb, async (req, res) => {
    try {
      const { property_id } = req.params;

      // Get initial registration from Property model
      const property = await PropertyModel.findOne({ property_id });
      if (!property) {
        return res.status(404).json({ error: "Property not found" });
      }

      // Get all transfers from Transaction model
      const transfers = await TransactionModel.find({ property_id }).sort({ timestamp: 1 });

      res.json({
        property_id,
        initial_registration: {
          owner: property.current_owner, // Note: This shows current, might need genesis store if we want historical initial
          date: property.registration_date,
          hash: property.document_hash
        },
        transfers
      });
    } catch (error: any) {
      console.error("History error:", error);
      res.status(500).json({ error: "Could not retrieve property history" });
    }
  });

  // 4. Document Verification API
  apiRouter.post("/verify", checkDb, upload.single("file"), async (req: any, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: "File is required" });
      }

      const fileHash = crypto.createHash("sha256").update(file.buffer).digest("hex");
      const prop = await PropertyModel.findOne({ document_hash: fileHash }).sort({ registration_date: -1 });

      if (!prop) {
        return res.json({ result: "TAMPERED", detail: "Document not found in registry" });
      }

      const isValid = verifyPQC(fileHash, prop.signature, prop.public_key);
      if (isValid) {
        res.json({ result: "VALID", owner: prop.current_owner, timestamp: prop.registration_date });
      } else {
        res.json({ result: "TAMPERED", detail: "Signature verification failed" });
      }
    } catch (error: any) {
      console.error("Verification error:", error);
      res.status(500).json({ error: `Server error: ${error.message}` });
    }
  });

  // 3. Blockchain Explorer API
  apiRouter.get("/blockchain", checkDb, async (req, res) => {
    try {
      const blocks = await BlockchainModel.find().sort({ block_index: 1 });
      res.json(blocks);
    } catch (error: any) {
      console.error("Blockchain fetch error:", error);
      res.status(500).json({ error: "Could not retrieve blockchain ledger" });
    }
  });

  // 5. Statistics API for Dashboard
  apiRouter.get("/stats", checkDb, async (req, res) => {
    try {
      const propertyCount = await PropertyModel.countDocuments();
      const transferCount = await TransactionModel.countDocuments();
      const blockCount = await BlockchainModel.countDocuments();

      // Simulated metrics
      res.json({
        totalProperties: propertyCount,
        totalTransfers: transferCount,
        totalBlocks: blockCount,
        threatsBlocked: Math.floor(propertyCount * 0.2), // Mock threat data
        pqcStability: "99.99%",
        systemHealth: "Optimal"
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.use("/api", apiRouter);

  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Global Error Handler:", err);
    res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`QuantumShield MERN Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => console.error("Failed to start server:", err));
