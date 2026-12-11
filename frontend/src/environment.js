const IS_PROD = false; // Set to true for production deployment
const server = IS_PROD
  ? "https://apnacollegebackend.onrender.com"
  : process.env.REACT_APP_API_URL || "http://localhost:8000";

export default server;
