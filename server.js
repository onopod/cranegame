import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let broadcaster;

io.on("connection", (socket) => {
  console.log(`🟢 New client connected: ${socket.id}`);

  // 配信者が接続した時
  socket.on("broadcaster", () => {
    broadcaster = socket.id;
    socket.broadcast.emit("broadcaster");
    console.log(`🎥 broadcaster connected: ${socket.id}`);
  });

  // 視聴者が接続した時
  socket.on("watcher", () => {
    if (broadcaster) {
      socket.to(broadcaster).emit("watcher", socket.id);
      console.log(`👀 viewer connected: ${socket.id}`);
    } else {
      console.log(`⚠ viewer tried to connect but no broadcaster active`);
    }
  });

  // シグナリング中継
  socket.on("offer", (id, message) => {
    socket.to(id).emit("offer", socket.id, message);
  });

  socket.on("answer", (id, message) => {
    socket.to(id).emit("answer", socket.id, message);
  });

  socket.on("candidate", (id, message) => {
    socket.to(id).emit("candidate", socket.id, message);
  });

  // 切断時
  socket.on("disconnect", () => {
    socket.broadcast.emit("disconnectPeer", socket.id);
    console.log(`🔴 client disconnected: ${socket.id}`);
  });
});

server.listen(3000, () => console.log("✅ Server running → http://localhost:3000"));
