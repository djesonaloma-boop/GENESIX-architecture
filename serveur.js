// Serveur local de développement : npm start
import express from "express";
import handler from "./app.js";
const app = express();
app.use(express.json({ limit: "1mb" }));
app.all("/api/*", (req, res) => handler(req, res));
app.get("/health", (req, res) => res.json({ ok: true, service: "GENESIX API" }));
const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`GENESIX API disponible sur http://localhost:${port}`));
