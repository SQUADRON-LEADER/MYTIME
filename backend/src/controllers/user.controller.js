import httpStatus from "http-status";
import mongoose from "mongoose";
import bcrypt from "bcrypt"
import crypto from "crypto"
import { User } from "../models/user.model.js";
import { Meeting } from "../models/meeting.model.js";

// Rejects objects such as {"$ne": null}, which MongoDB would run as a query.
const isText = (...values) => values.every((v) => typeof v === "string" && v.length > 0 && v.length <= 200)

const fail = (res, status, message) => res.status(status).json({ message })

// Every account route needs the database. Fail closed when it is down.
const withDb = (handler) => async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return fail(res, httpStatus.SERVICE_UNAVAILABLE, "Accounts are unavailable right now. You can still join a call as a guest.")
    }
    try {
        await handler(req, res)
    } catch (e) {
        console.error(`${req.path} failed:`, e.message)
        fail(res, httpStatus.INTERNAL_SERVER_ERROR, "Something went wrong")
    }
}

const login = withDb(async (req, res) => {
    const { username, password } = req.body ?? {};
    if (!isText(username, password)) return fail(res, httpStatus.BAD_REQUEST, "Please provide username and password")

    const user = await User.findOne({ username }).maxTimeMS(3000);
    if (!user || !(await bcrypt.compare(password, user.password))) {
        return fail(res, httpStatus.UNAUTHORIZED, "Invalid username or password")
    }

    user.token = crypto.randomBytes(20).toString("hex");
    await user.save();
    res.json({ token: user.token })
})

const register = withDb(async (req, res) => {
    const { name, username, password } = req.body ?? {};
    if (!isText(name, username, password)) return fail(res, httpStatus.BAD_REQUEST, "Please provide all required fields")

    if (await User.findOne({ username }).maxTimeMS(3000)) return fail(res, httpStatus.CONFLICT, "User already exists")

    await User.create({ name, username, password: await bcrypt.hash(password, 10) });
    fail(res, httpStatus.CREATED, "User Registered")
})

const getUserHistory = withDb(async (req, res) => {
    const { token } = req.query;
    if (!isText(token)) return fail(res, httpStatus.UNAUTHORIZED, "Please log in")

    const user = await User.findOne({ token }).maxTimeMS(3000);
    if (!user) return fail(res, httpStatus.UNAUTHORIZED, "Please log in")

    res.json(await Meeting.find({ user_id: user.username }).sort({ date: -1 }).limit(50).maxTimeMS(3000))
})

const addToHistory = withDb(async (req, res) => {
    const { token, meeting_code } = req.body ?? {};
    if (!isText(token)) return fail(res, httpStatus.UNAUTHORIZED, "Please log in")
    if (!isText(meeting_code)) return fail(res, httpStatus.BAD_REQUEST, "Missing meeting code")

    const user = await User.findOne({ token }).maxTimeMS(3000);
    if (!user) return fail(res, httpStatus.UNAUTHORIZED, "Please log in")

    await Meeting.create({ user_id: user.username, meetingCode: meeting_code })
    fail(res, httpStatus.CREATED, "Added code to history")
})

export { login, register, getUserHistory, addToHistory }
