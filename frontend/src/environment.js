const IS_PROD = process.env.NODE_ENV === "production";
const server =
  process.env.REACT_APP_API_URL ||
  (IS_PROD ? window.location.origin : "http://localhost:8000");

export default server;
