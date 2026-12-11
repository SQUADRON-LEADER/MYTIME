import axios from "axios";
import httpStatus from "http-status";
import { createContext, useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import server from "../environment";


export const AuthContext = createContext({});

const client = axios.create({
    baseURL: `${server}/api/v1/users`
})


export const AuthProvider = ({ children }) => {

    const authContext = useContext(AuthContext);


    const [userData, setUserData] = useState(authContext);


    const router = useNavigate();

    const handleRegister = async (name, username, password) => {
        try {
            let request = await client.post("/register", {
                name: name,
                username: username,
                password: password
            }, {
                timeout: 5000 // 5 second timeout
            })

            if (request.status === httpStatus.CREATED || request.status === httpStatus.OK) {
                // Handle guest mode registration
                if (request.data.guestMode && request.data.token) {
                    console.log("⚠️  Registered as guest:", request.data.message);
                    localStorage.setItem("token", request.data.token);
                }
                return request.data.message;
            }
        } catch (err) {
            console.error("Registration error:", err.message);
            throw err;
        }
    }

    const handleLogin = async (username, password) => {
        try {
            let request = await client.post("/login", {
                username: username,
                password: password
            }, {
                timeout: 5000 // 5 second timeout
            });

            console.log(username, password)
            console.log(request.data)

            if (request.status === httpStatus.OK) {
                localStorage.setItem("token", request.data.token);
                
                // Show guest mode message if applicable
                if (request.data.guestMode) {
                    console.log("⚠️  Logged in as guest:", request.data.message);
                }
                
                router("/home")
            }
        } catch (err) {
            console.error("Login error:", err.message);
            throw err;
        }
    }

    const getHistoryOfUser = async () => {
        try {
            let request = await client.get("/get_all_activity", {
                params: {
                    token: localStorage.getItem("token")
                }
            });
            return Array.isArray(request.data) ? request.data : [];
        } catch
         (err) {
            throw err;
        }
    }

    const addToUserHistory = async (meetingCode) => {
        try {
            let request = await client.post("/add_to_activity", {
                token: localStorage.getItem("token"),
                meeting_code: meetingCode
            }, {
                timeout: 3000 // 3 second timeout
            });
            return request;
        } catch (e) {
            console.warn("Could not save activity:", e.message);
            return null;
        }
    }


    const data = {
        userData, setUserData, addToUserHistory, getHistoryOfUser, handleRegister, handleLogin
    }

    return (
        <AuthContext.Provider value={data}>
            {children}
        </AuthContext.Provider>
    )

}