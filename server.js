import express from "express";
import cors from "cors";
import dns from "dns";

const app = express();
app.use(cors());
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false })); 

let urls = [];
let nextId = 1;

app.get("/", (req, res) => {
  res.sendFile(process.cwd() + "/public/index.html");
});

app.post("/api/shorturl", (req, res) => {
  const input = req.body.url;

  try {
    const parsed = new URL(input);
    if (!/^https?:$/.test(parsed.protocol)) {
      throw new Error("Invalid protocol");
    }
    dns.lookup(parsed.hostname, (err) => {
      if (err) return res.json({ error: "invalid url" });

      const id = nextId++;
      urls[id] = parsed.href;
      res.json({ original_url: parsed.href, short_url: id });
    });
  } catch (e) {
    return res.json({ error: "invalid url" });
  }
});

app.get("/api/shorturl/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const original = urls[id];
  if (!original) return res.json({ error: "No short URL found" });
  res.redirect(original);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 URL Shortener running on http://localhost:${PORT}`)
);
