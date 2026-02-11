const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.use(cors());

app.get("/", (req, res) => {
  res.send("WebOS backend running");
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  const interval = setInterval(() => {
    socket.emit("systemStats", {
      uptime: os.uptime(),          // seconds
      freeMem: os.freemem(),        // bytes
      totalMem: os.totalmem(),      // bytes
      loadAvg: os.loadavg(),        // 1, 5, 15 min
      platform: os.platform(),
    });
  }, 1000);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    clearInterval(interval);
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
