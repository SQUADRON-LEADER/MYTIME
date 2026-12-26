// An in-memory stand-in for the two Mongoose models, so account routes can run without MongoDB.
import mongoose from 'mongoose'
import { User } from '../src/models/user.model.js'
import { Meeting } from '../src/models/meeting.model.js'

export function fakeDb() {
    const users = [], meetings = []
    const query = (value) => ({ collation() { value = this.loose(); return this }, sort() { return this }, limit() { return this }, maxTimeMS: async () => value, loose: () => value })
    Object.defineProperty(mongoose.connection, 'readyState', { get: () => 1, configurable: true })

    User.findOne = (filter) => {
        const hash = filter['sessions.hash']
        const q = query(users.find((u) => (hash ? u.sessions.some((s) => s.hash === hash) : u.username === filter.username)) ?? null)
        q.loose = () => users.find((u) => u.username.toLowerCase() === filter.username.toLowerCase()) ?? null
        return q
    }
    User.create = async (data) => {
        const user = new User(data)
        user.save = async () => user
        users.push(user)
        return user
    }
    User.deleteOne = async ({ _id }) => { users.splice(users.findIndex((u) => u._id === _id), 1) }
    Meeting.find = ({ user_id }) => query(meetings.filter((m) => m.user_id === user_id))
    Meeting.create = async (data) => { meetings.push({ _id: String(meetings.length + 1), date: new Date(), ...data }) }
    Meeting.deleteMany = async ({ user_id }) => { for (let i = meetings.length - 1; i >= 0; i--) if (meetings[i].user_id === user_id) meetings.splice(i, 1) }
    return { users, meetings }
}
