import express from "express";
import { createServer } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("chat.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sender TEXT,
    content TEXT,
    type TEXT, -- 'text' or 'image'
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT, -- e.g., 'preference', 'fact', 'schedule'
    content TEXT,
    importance INTEGER DEFAULT 1,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API to get message history
  app.get("/api/messages", (req, res) => {
    const messages = db.prepare("SELECT * FROM messages ORDER BY timestamp ASC").all();
    res.json(messages);
  });

  // API to get memories
  app.get("/api/memories", (req, res) => {
    const memories = db.prepare("SELECT * FROM memories ORDER BY timestamp DESC").all();
    res.json(memories);
  });

  // API to add a memory manually or via AI
  app.post("/api/memories", (req, res) => {
    const { category, content, importance } = req.body;
    const stmt = db.prepare("INSERT INTO memories (category, content, importance) VALUES (?, ?, ?)");
    const info = stmt.run(category, content, importance || 1);
    res.json({ id: info.lastInsertRowid, success: true });
  });

  // WebSocket connection handling
  wss.on("connection", (ws) => {
    console.log("Client connected");

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        // Save to DB
        const stmt = db.prepare("INSERT INTO messages (sender, content, type) VALUES (?, ?, ?)");
        const info = stmt.run(message.sender, message.content, message.type);
        
        const savedMessage = {
          id: info.lastInsertRowid,
          ...message,
          timestamp: new Date().toISOString()
        };

        // Broadcast to all clients
        const broadcastData = JSON.stringify(savedMessage);
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(broadcastData);
          }
        });
      } catch (err) {
        console.error("Error processing message:", err);
      }
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
