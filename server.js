const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs");

const app = express();
const port = 3000;

const cors = require("cors");
const path = require("path");

app.use(bodyParser.json());
app.use(express.static("public"));
app.use(cors());

const levelsDir = path.join(__dirname, "levels");

app.get("/levels", (req, res) => {
    fs.readdir(levelsDir, (err, files) => {
        if (err) {
            console.log("Error reading levels folder", err);
            return res.status(500).json({ error: "server error" });
        }

        const levelIds = [];
        for (let i = 0; i < files.length; i++) {
            if (files[i].endsWith(".json")) {
                levelIds.push(files[i].replace(".json", ""));
            }
        }
        levelIds.sort();

        res.json(levelIds);
    });
});

app.get("/level/:id", (req, res) => {
    const levelId = req.params.id;
    const filePath = path.join(levelsDir, `${levelId}.json`)

    fs.readFile(filePath, "utf-8", (err, data) => {
        if (err) {
            console.log("error reading level data", err);
            return res.status(404).json({ error: "level not found" });
        }
        res.send(data);
    });

});

app.post("/level/:id", (req, res) => {
    const levelId = req.params.id;
    const filePath = path.join(levelsDir, `${levelId}.json`);
    const levelData = req.body;

    if (!levelData.elements) {
        return res.status(400).json({ error: "Level must have elements" });
    }

    fs.writeFile(filePath, JSON.stringify(levelData), (err) => {
        if (err) {
            console.log("Error saving level data", err);
            return res.status(500).json({ error: "Server error" });
        }
        res.json({ message: "Level saved successfully", level: levelData });
    });
});

app.listen(port, () => {
    console.log(`Servers is running at http://localhost:${port}`);
});