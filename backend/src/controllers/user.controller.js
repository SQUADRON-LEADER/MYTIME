import httpStatus from "http-status";
import mongoose from "mongoose";
import bcrypt from "bcrypt"
import crypto from "crypto"
import { User } from "../models/user.model.js";
import { Meeting } from "../models/meeting.model.js";
import { limiter } from "../middleware.js";

const ROUNDS = 12
const MAX_SESSIONS = 5
const DAY = 24 * 60 * 60 * 1000
const COMMON = new Set(["password", "password1", "password123", "12345678", "123456789", "1234567890", "qwerty123", "qwertyuiop", "iloveyou", "11111111", "abc12345", "admin123", "welcome1"])
// Unknown usernames are compared against this, so they take as long as wrong passwords.
const DUMMY_HASH = bcrypt.hashSync(crypto.randomBytes(16).toString("hex"), ROUNDS)

const failures = limiter(5, 15 * 60 * 1000)      // wrong passwords per address and username
const attempts = limiter(50, 15 * 60 * 1000)     // password checks per address
const signups = limiter(10, 60 * 60 * 1000)      // new accounts per address

// Rejects objects such as {"$ne": null}, which MongoDB would run as a query.
const isText = (...values) => values.every((v) => typeof v === "string" && v.length > 0 && v.length <= 200)

const fail = (res, status, message) => res.status(status).json({ message })
const tooMany = (res) => fail(res, httpStatus.TOO_MANY_REQUESTS, "Too many attempts. Wait 15 minutes and try again.")

// bcrypt reads only the first 72 bytes, so longer passwords are refused rather than silently cut.
export function passwordProblem(password, username) {
    if (password.length < 8) return "Use at least 8 characters"
    if (Buffer.byteLength(password) > 72) return "Use a shorter password (72 bytes at most)"
    if (!/[a-z]/i.test(password) || !/[^a-z]/i.test(password)) return "Mix letters with numbers or symbols"
    if (COMMON.has(password.toLowerCase())) return "That password is too common"
    if (password.toLowerCase().includes(username.toLowerCase())) return "Do not put your username in your password"
    return ""
}

const sha = (algorithm, text) => crypto.createHash(algorithm).update(text).digest("hex")

// Have I Been Pwned: only the first 5 characters of the SHA-1 leave the server, never the password.
async function breached(password) {
    const hash = sha("sha1", password).toUpperCase()
    try {
        const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, { headers: { "Add-Padding": "true" }, signal: AbortSignal.timeout(2000) })
        if (!res.ok) return false
        return (await res.text()).split("\n").some((line) => {
            const [suffix, count] = line.trim().split(":")
            return suffix === hash.slice(5) && Number(count) > 0 // padding rows have count 0
        })
    } catch {
        return false // the service being down must not stop sign-ups
    }
}

const newPasswordProblem = async (password, username) =>
    passwordProblem(password, username) || (await breached(password) ? "This password appeared in a data breach. Choose another." : "")

// Shown to the user once. 128 random bits, so a plain hash is enough to store it.
function setRecoveryCode(user) {
    const code = crypto.randomBytes(16).toString("hex").match(/.{8}/g).join("-")
    user.recovery = sha("sha256", code)
    return code
}
const readCode = (text) => text.trim().toLowerCase()

// Exact match first, then ignoring case: registration already treats "Priya" and "priya" as one name.
const findByName = async (username) =>
    await User.findOne({ username }).maxTimeMS(3000)
    ?? await User.findOne({ username }).collation({ locale: "en", strength: 2 }).maxTimeMS(3000)

// Every account route needs the database. Fail closed when it is down.
const withDb = (handler) => async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return fail(res, httpStatus.SERVICE_UNAVAILABLE, "Accounts are unavailable right now. You can still join a call as a guest.")
    }
    try {
        await handler(req, res)
    } catch (e) {
        if (e.code === 11000) return fail(res, httpStatus.CONFLICT, "User already exists")
        console.error(`${req.path} failed:`, e.message)
        fail(res, httpStatus.INTERNAL_SERVER_ERROR, "Something went wrong")
    }
}

// Only a hash of each session token is stored: a leaked database cannot be used to sign in.
const hashToken = (token) => sha("sha256", token)

async function startSession(user, remember) {
    const token = crypto.randomBytes(32).toString("base64url")
    const live = user.sessions.filter((s) => s.expires > new Date())
    user.sessions = [...live.slice(1 - MAX_SESSIONS), { hash: hashToken(token), expires: new Date(Date.now() + (remember ? 30 : 1) * DAY) }]
    user.set("token", undefined, { strict: false }) // drops the old plain-text token
    await user.save()
    return token
}

// The token travels in a header, never in the URL, where it would end up in logs.
const withUser = (handler) => withDb(async (req, res) => {
    const token = /^Bearer ([\w-]{20,100})$/.exec(req.headers?.authorization ?? "")?.[1]
    const hash = token && hashToken(token)
    const user = hash && await User.findOne({ "sessions.hash": hash }).maxTimeMS(3000)
    if (!user || !user.sessions.some((s) => s.hash === hash && s.expires > new Date())) {
        return fail(res, httpStatus.UNAUTHORIZED, "Please log in")
    }
    await handler(req, res, user, hash)
})

// Checks a password with a limit on wrong guesses. Answers the request itself when it fails.
async function passwordOk(req, res, user, username, password) {
    const key = `${req.ip} ${username.toLowerCase()}`
    if (failures.blocked(key) || attempts.blocked(req.ip)) return void tooMany(res)
    attempts.add(req.ip)
    const match = await bcrypt.compare(password, user?.password ?? DUMMY_HASH)
    if (!user || !match) {
        failures.add(key)
        return void fail(res, httpStatus.UNAUTHORIZED, "Invalid username or password")
    }
    failures.clear(key)
    return true
}

const login = withDb(async (req, res) => {
    const { username, password, remember } = req.body ?? {};
    if (!isText(username, password)) return fail(res, httpStatus.BAD_REQUEST, "Please provide username and password")

    const user = await findByName(username);
    if (!await passwordOk(req, res, user, username, password)) return
    const token = await startSession(user, remember === true)
    res.json({ token, breached: await breached(password) })
})

const register = withDb(async (req, res) => {
    const { name, username, password } = req.body ?? {};
    if (!isText(name, username, password)) return fail(res, httpStatus.BAD_REQUEST, "Please provide all required fields")
    if (!/^[\w.-]{3,32}$/.test(username)) return fail(res, httpStatus.BAD_REQUEST, "Username: 3 to 32 letters, numbers, dots, dashes or underscores")
    if (signups.blocked(req.ip)) return tooMany(res)
    const problem = await newPasswordProblem(password, username)
    if (problem) return fail(res, httpStatus.BAD_REQUEST, problem)
    signups.add(req.ip)

    // Case-insensitive, so "Priya" cannot be registered next to "priya".
    const taken = await User.findOne({ username }).collation({ locale: "en", strength: 2 }).maxTimeMS(3000)
    if (taken) return fail(res, httpStatus.CONFLICT, "User already exists")

    const user = new User({ name: name.trim().slice(0, 80), username, password: await bcrypt.hash(password, ROUNDS) })
    const recoveryCode = setRecoveryCode(user)
    await user.save()
    res.status(httpStatus.CREATED).json({ message: "User Registered", recoveryCode })
})

const me = withUser(async (req, res, user) => {
    res.json({ name: user.name, username: user.username, sessions: user.sessions.filter((s) => s.expires > new Date()).length })
})

const logout = withUser(async (req, res, user, hash) => {
    user.sessions = user.sessions.filter((s) => s.hash !== hash)
    await user.save()
    fail(res, httpStatus.OK, "Logged out")
})

const logoutAll = withUser(async (req, res, user) => {
    user.sessions = []
    await user.save()
    fail(res, httpStatus.OK, "Logged out on every device")
})

const changePassword = withUser(async (req, res, user) => {
    const { password, newPassword, remember } = req.body ?? {};
    if (!isText(password, newPassword)) return fail(res, httpStatus.BAD_REQUEST, "Please provide both passwords")
    if (password === newPassword) return fail(res, httpStatus.BAD_REQUEST, "Choose a password different from the current one")
    const problem = await newPasswordProblem(newPassword, user.username)
    if (problem) return fail(res, httpStatus.BAD_REQUEST, problem)
    if (!await passwordOk(req, res, user, user.username, password)) return

    user.password = await bcrypt.hash(newPassword, ROUNDS)
    user.sessions = [] // every other device has to sign in again
    res.json({ token: await startSession(user, remember === true) })
})

// Forgotten password: the recovery code stands in for it, once.
const resetPassword = withDb(async (req, res) => {
    const { username, recoveryCode, newPassword } = req.body ?? {};
    if (!isText(username, recoveryCode, newPassword)) return fail(res, httpStatus.BAD_REQUEST, "Please fill in every field")
    const key = `${req.ip} ${username.toLowerCase()}`
    if (failures.blocked(key) || attempts.blocked(req.ip)) return tooMany(res)
    attempts.add(req.ip)

    const user = await findByName(username)
    if (!user?.recovery || user.recovery !== sha("sha256", readCode(recoveryCode))) {
        failures.add(key)
        return fail(res, httpStatus.UNAUTHORIZED, "Invalid username or recovery code")
    }
    const problem = await newPasswordProblem(newPassword, user.username)
    if (problem) return fail(res, httpStatus.BAD_REQUEST, problem)

    user.password = await bcrypt.hash(newPassword, ROUNDS)
    user.sessions = [] // whoever was signed in is signed out
    const next = setRecoveryCode(user)
    await user.save()
    failures.clear(key)
    res.json({ recoveryCode: next })
})

const newRecoveryCode = withUser(async (req, res, user) => {
    const { password } = req.body ?? {};
    if (!isText(password)) return fail(res, httpStatus.BAD_REQUEST, "Enter your password")
    if (!await passwordOk(req, res, user, user.username, password)) return

    const recoveryCode = setRecoveryCode(user)
    await user.save()
    res.json({ recoveryCode })
})

const deleteAccount = withUser(async (req, res, user) => {
    const { password } = req.body ?? {};
    if (!isText(password)) return fail(res, httpStatus.BAD_REQUEST, "Enter your password to delete the account")
    if (!await passwordOk(req, res, user, user.username, password)) return

    await Meeting.deleteMany({ user_id: user.username })
    await User.deleteOne({ _id: user._id })
    fail(res, httpStatus.OK, "Account deleted")
})

const getUserHistory = withUser(async (req, res, user) => {
    res.json(await Meeting.find({ user_id: user.username }).sort({ date: -1 }).limit(50).maxTimeMS(3000))
})

const addToHistory = withUser(async (req, res, user) => {
    const { meeting_code } = req.body ?? {};
    if (!isText(meeting_code)) return fail(res, httpStatus.BAD_REQUEST, "Missing meeting code")

    // Rejoining a room moves it to the top instead of listing it twice.
    await Meeting.updateOne({ user_id: user.username, meetingCode: meeting_code }, { date: new Date() }, { upsert: true })
    fail(res, httpStatus.CREATED, "Added code to history")
})

const clearHistory = withUser(async (req, res, user) => {
    await Meeting.deleteMany({ user_id: user.username })
    fail(res, httpStatus.OK, "History cleared")
})

export { login, register, me, logout, logoutAll, changePassword, deleteAccount, resetPassword, newRecoveryCode, getUserHistory, addToHistory, clearHistory }
