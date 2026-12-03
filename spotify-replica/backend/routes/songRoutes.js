const express = require("express");
const Song = require("../models/Song");

const router = express.Router();


// GET all songs
router.get("/", async (req, res) => {
  try {
    const songs = await Song.find();

    res.json(songs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get songs",
      error: error.message,
    });
  }
});


// GET one song
router.get("/:id", async (req, res) => {
  try {
    const song = await Song.findById(req.params.id);

    if (!song) {
      return res.status(404).json({
        message: "Song not found",
      });
    }

    res.json(song);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get song",
      error: error.message,
    });
  }
});


// ADD a song
router.post("/", async (req, res) => {
  try {
    const song = new Song(req.body);

    const savedSong = await song.save();

    res.status(201).json(savedSong);
  } catch (error) {
    res.status(400).json({
      message: "Failed to add song",
      error: error.message,
    });
  }
});


module.exports = router;