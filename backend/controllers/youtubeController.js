const axios = require("axios");
const schemes = require("../data/schemes");

const VIDEO_ID_PATTERN = /^[a-zA-Z0-9_-]{11}$/;
const toVideo = (video) => ({
  videoId: video.videoId,
  title: video.title,
  description: video.description || "",
  thumbnail: `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`,
  watchUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
  scheme: video.scheme || "",
  category: video.category || ""
});

const configuredVideos = (query) => {
  const configured = process.env.YOUTUBE_SCHEME_VIDEOS;
  if (!configured) return [];

  const entries = JSON.parse(configured);
  const normalizedQuery = query.toLowerCase();
  return Object.entries(entries)
    .filter(([key]) => key.toLowerCase().includes(normalizedQuery) || normalizedQuery.includes(key.toLowerCase()))
    .flatMap(([key, videos]) => (Array.isArray(videos) ? videos : []).map((video) => ({
      ...video,
      scheme: video.scheme || key
    })))
    .filter((video) => VIDEO_ID_PATTERN.test(video.videoId || ""))
    .slice(0, 6)
    .map(toVideo);
};

exports.getSchemeVideos = async (req, res) => {
  const schemeId = String(req.query.schemeId || "").trim();
  const scheme = schemeId ? schemes.find((entry) => entry.id === schemeId) : null;
  if (schemeId && !scheme) {
    return res.status(404).json({
      success: false,
      message: "Scheme not found",
      videos: []
    });
  }

  const query = String(scheme?.youtubeSearchQuery || req.query.query || "").trim();
  if (query.length < 2 || query.length > 200) {
    return res.status(400).json({
      success: false,
      message: "Provide a valid scheme or category search.",
      videos: []
    });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    try {
      const videos = configuredVideos(query);
      return res.json({
        success: true,
        configured: videos.length > 0,
        message: videos.length ? undefined : "Related videos are currently unavailable.",
        videos
      });
    } catch (err) {
      console.error("Invalid YOUTUBE_SCHEME_VIDEOS configuration:", err.message);
      return res.status(500).json({
        success: false,
        message: "Video configuration is invalid. Please check the backend environment.",
        videos: []
      });
    }
  }

  try {
    const response = await axios.get("https://www.googleapis.com/youtube/v3/search", {
      params: {
        key: apiKey,
        part: "snippet",
        type: "video",
        maxResults: 6,
        q: `${query} official government`
      },
      timeout: 8000
    });

    const videos = (response.data.items || [])
      .filter((item) => VIDEO_ID_PATTERN.test(item.id?.videoId || ""))
      .map((item) => ({
        ...toVideo({
          videoId: item.id.videoId,
          title: item.snippet.title,
          description: item.snippet.description
        }),
        thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url || toVideo({ videoId: item.id.videoId }).thumbnail
      }));

    return res.json({ success: true, configured: true, videos });
  } catch (err) {
    console.error("YouTube scheme video lookup failed:", err.message);
    return res.status(502).json({
      success: false,
      message: "Related videos are currently unavailable.",
      videos: []
    });
  }
};
