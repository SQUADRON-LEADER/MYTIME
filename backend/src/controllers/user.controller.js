import httpStatus from "http-status";
import { User } from "../models/user.model.js";
import bcrypt, { hash } from "bcrypt"

import crypto from "crypto"
import { Meeting } from "../models/meeting.model.js";
const login = async (req, res) => {

    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please Provide username and password" })
    }

    try {
        // Check if database is connected
        if (!global.mongoose || global.mongoose.connection.readyState !== 1) {
            console.log("⚠️  Database not connected - allowing guest access");
            // Generate a token for guest mode
            let token = crypto.randomBytes(20).toString("hex");
            return res.status(httpStatus.OK).json({ 
                token: token,
                message: "Logged in as guest (database unavailable)",
                guestMode: true
            });
        }

        const user = await User.findOne({ username }).maxTimeMS(3000); // 3 second timeout
        if (!user) {
            return res.status(httpStatus.NOT_FOUND).json({ message: "User Not Found" })
        }

        let isPasswordCorrect = await bcrypt.compare(password, user.password)

        if (isPasswordCorrect) {
            let token = crypto.randomBytes(20).toString("hex");

            user.token = token;
            await user.save();
            return res.status(httpStatus.OK).json({ token: token })
        } else {
            return res.status(httpStatus.UNAUTHORIZED).json({ message: "Invalid Username or password" })
        }

    } catch (e) {
        console.error("Login error:", e.message);
        // If it's a timeout or connection error, allow guest access
        if (e.name === 'MongooseError' || e.name === 'MongoServerError') {
            let token = crypto.randomBytes(20).toString("hex");
            return res.status(httpStatus.OK).json({ 
                token: token,
                message: "Logged in as guest (database temporarily unavailable)",
                guestMode: true
            });
        }
        return res.status(500).json({ message: `Login failed: ${e.message}` })
    }
}


const register = async (req, res) => {
    const { name, username, password } = req.body;

    if (!name || !username || !password) {
        return res.status(400).json({ message: "Please provide all required fields" });
    }

    try {
        // Check if database is connected
        if (!global.mongoose || global.mongoose.connection.readyState !== 1) {
            console.log("⚠️  Database not connected - allowing guest registration");
            // Generate a token for guest mode
            let token = crypto.randomBytes(20).toString("hex");
            return res.status(httpStatus.OK).json({ 
                token: token,
                message: "Registered as guest (database unavailable)",
                guestMode: true
            });
        }

        const existingUser = await User.findOne({ username }).maxTimeMS(3000); // 3 second timeout
        if (existingUser) {
            return res.status(httpStatus.CONFLICT).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name,
            username: username,
            password: hashedPassword
        });

        await newUser.save();

        res.status(httpStatus.CREATED).json({ message: "User Registered" })

    } catch (e) {
        console.error("Registration error:", e.message);
        // If it's a timeout or connection error, allow guest registration
        if (e.name === 'MongooseError' || e.name === 'MongoServerError') {
            let token = crypto.randomBytes(20).toString("hex");
            return res.status(httpStatus.OK).json({ 
                token: token,
                message: "Registered as guest (database temporarily unavailable)",
                guestMode: true
            });
        }
        res.status(500).json({ message: `Registration failed: ${e.message}` })
    }

}


const getUserHistory = async (req, res) => {
    const { token } = req.query;

    try {
        // Check if database is connected
        if (!global.mongoose || global.mongoose.connection.readyState !== 1) {
            return res.json({ meetings: [], message: "Guest mode - history not available" });
        }

        const user = await User.findOne({ token: token }).maxTimeMS(3000);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const meetings = await Meeting.find({ user_id: user.username }).maxTimeMS(3000);
        res.json(meetings)
    } catch (e) {
        console.error("Get history error:", e.message);
        res.json({ meetings: [], message: "History temporarily unavailable" })
    }
}

const addToHistory = async (req, res) => {
    const { token, meeting_code } = req.body;

    try {
        // Check if database is connected
        if (!global.mongoose || global.mongoose.connection.readyState !== 1) {
            return res.status(httpStatus.OK).json({ 
                message: "Guest mode - history not saved",
                guestMode: true
            });
        }

        const user = await User.findOne({ token: token }).maxTimeMS(3000);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const newMeeting = new Meeting({
            user_id: user.username,
            meetingCode: meeting_code
        })

        await newMeeting.save();

        res.status(httpStatus.CREATED).json({ message: "Added code to history" })
    } catch (e) {
        console.error("Add to history error:", e.message);
        res.status(httpStatus.OK).json({ 
            message: "Meeting joined but history not saved",
            guestMode: true
        })
    }
}


export { login, register, getUserHistory, addToHistory }