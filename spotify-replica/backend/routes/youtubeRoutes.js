const express = require("express");
const axios = require("axios");

const router = express.Router();

// YouTube search cache
const searchCache = new Map();

// Cache results for 30 minutes
const CACHE_TIME = 30 * 60 * 1000;

router.get("/search", async (req, res) => {
  try {
    const query = req.query.q;

    if (!query || !query.trim()) {
      return res.status(400).json({
        message: "Search query is required",
      });
    }

    // Clean the search query
    const cleanQuery = query.trim().toLowerCase();

    // Check cache first
    const cachedResult = searchCache.get(cleanQuery);

    if (cachedResult) {
      const cacheAge = Date.now() - cachedResult.timestamp;

      // If cache is still valid
      if (cacheAge < CACHE_TIME) {
        console.log(
          `YouTube cache used: "${cleanQuery}"`
        );

        return res.json(cachedResult.videos);
      }

      // Remove expired cache
      searchCache.delete(cleanQuery);
    }

    console.log(
      `YouTube API search: "${cleanQuery}"`
    );

    // Call YouTube API
    const response = await axios.get(
      "https://www.googleapis.com/youtube/v3/search",
      {
        params: {
          part: "snippet",
          q: cleanQuery,
          type: "video",
          maxResults: 10,
          videoEmbeddable: "true",
          key: process.env.YOUTUBE_API_KEY,
        },
      }
    );

    const videos = response.data.items.map((item) => ({
      videoId: item.id.videoId,

      title: item.snippet.title,

      channelTitle: item.snippet.channelTitle,

      description: item.snippet.description,

      thumbnail:
        item.snippet.thumbnails?.high?.url ||
        item.snippet.thumbnails?.medium?.url ||
        item.snippet.thumbnails?.default?.url,

      publishedAt: item.snippet.publishedAt,

      youtubeUrl:
        `https://www.youtube.com/watch?v=${item.id.videoId}`,
    }));

    // Save results in cache
    searchCache.set(cleanQuery, {
      videos: videos,
      timestamp: Date.now(),
    });

    console.log(
      `YouTube results cached: "${cleanQuery}"`
    );

    res.json(videos);

  } catch (error) {
    console.error(
      "YouTube search error:",
      error.response?.data || error.message
    );

    res.status(500).json({
      message: "YouTube search failed",
      error:
        error.response?.data ||
        error.message,
    });
  }
});

module.exports = router;