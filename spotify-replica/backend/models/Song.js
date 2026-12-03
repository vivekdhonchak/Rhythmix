const mongoose = require("mongoose");

const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    artist: {
      type: String,
      required: true,
    },

    album: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    audioUrl: {
      type: String,
      default: "",
    },

    duration: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Song", songSchema);