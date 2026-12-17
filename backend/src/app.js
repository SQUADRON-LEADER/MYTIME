import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') });
import express from 'express';
import {createServer} from 'node:http';
import {Server} from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import { connectToSocket } from './controllers/socketManager.js';
import userRoutes from './routes/users.routes.js';
const app = express();
const server = createServer(app);
const io = connectToSocket(server);
app.set("port", (process.env.PORT || 8000));
app.use(cors());
app.use(express.json());


// Logging middleware to debug routes
app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.path}`);
    next();
});

app.use("/api/v1/users",userRoutes);




app.get("/home", (req, res) => {
    res.json({ status: "ok", app: "MyTime" });
});

app.get("/api/v1/health", (req, res) => {
    res.json({
        status: "ok",
        app: "MyTime",
        database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
});

const start = async () => {
    // Setup mongoose connection event listeners
    mongoose.connection.on('connected', () => {
        console.log('✅ Mongoose connected to MongoDB');
        console.log('✅ Authentication will use database storage');
    });
    
    mongoose.connection.on('error', (err) => {
        console.error('❌ Mongoose connection error:', err.message);
        console.log('⚠️  Accounts unavailable');
    });
    
    mongoose.connection.on('disconnected', () => {
        console.log('⚠️  Mongoose disconnected from MongoDB');
        console.log('⚠️  Login and signup unavailable until reconnected');
    });
    
    // Start server immediately, connect to DB in background
    server.listen(app.get("port"), () => {
        console.log(`✅ Server started on port ${app.get("port")}`);
        console.log(`🌐 Server ready at http://localhost:${app.get("port")}`);
    });
    
    // Connect to database with proper configuration
    const connectToDatabase = async () => {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri) {
            console.log("⚠️  MONGODB_URI is not configured - calls work, accounts are unavailable");
            return;
        }

        try {
            console.log("🔄 Connecting to MongoDB...");
            
            const connectionDb = await mongoose.connect(
                mongoUri,
                {
                    serverSelectionTimeoutMS: 10000,
                    socketTimeoutMS: 45000,
                }
            );
            
            console.log(`✅ Database connected successfully: ${connectionDb.connection.host}`);
            console.log(`📊 Database name: ${connectionDb.connection.name}`);
            
        } catch (error) {
            console.error("❌ Database connection failed:");
            console.error(`   Error: ${error.message}`);
            console.log("⚠️  Continuing without database - video calls will work, accounts are unavailable");
            
            // Retry connection after 30 seconds
            setTimeout(() => {
                console.log("🔄 Retrying database connection...");
                connectToDatabase();
            }, 30000);
        }
    };
    
    // Don't wait for database - connect in background
    connectToDatabase();
}
start();