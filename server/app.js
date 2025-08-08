import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./db.js";
import UserRoute from "./routes/UserRoutes.js";
import MessageRoute from "./routes/messageRoutes.js";
import GroupRoute from "./routes/GroupRoutes.js";
import { createServer } from "http";
import { Server } from "socket.io";
import { setupSocket } from "./sockets/socket.js";
dotenv.config();

const app = express();

// CORS configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://192.168.2.54:5173",
      /^http:\/\/192\.168\.\d+\.\d+:5173$/, // Any local network IP
    ],
    credentials: true,
  })
);

app.use(express.json());
const server = createServer(app);
setupSocket(server);

connectDB();

app.use("/user", UserRoute);
app.use("/message", MessageRoute);
app.use("/group", GroupRoute);

app.get("/", (req, res) => {
  res.send("h");
});

server.listen(process.env.PORT, "0.0.0.0", () => {
  console.log(`App are running on port number ${process.env.PORT}`);
  console.log(`Network access: http://0.0.0.0:${process.env.PORT}`);
});
