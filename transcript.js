// This is a serverless function, designed to be deployed on a service like Vercel.
// It should be placed in a file like `/api/transcript.js` in your project folder.

// We import the library that can fetch transcripts directly from YouTube.
import { YoutubeTranscript } from 'youtube-transcript';

// This is the main function that will be executed when someone accesses the URL.
export default async function handler(req, res) {
  // --- Security and CORS Headers ---
  // These headers are important for security and allowing your website to talk to this backend.
  res.setHeader('Access-Control-Allow-Credentials', true);
  // Ideally, you should replace '*' with your website's actual domain once it's deployed.
  res.setHeader('Access-Control-Allow-Origin', '*'); 
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version');
  
  // Handle pre-flight requests for CORS
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // --- Main Logic ---
  try {
    // 1. Get the video ID from the URL query (e.g., /api/transcript?videoID=xxxx)
    const { videoID } = req.query;

    if (!videoID) {
      // If no videoID is provided, send a 400 Bad Request error.
      return res.status(400).json({ error: 'videoID query parameter is required' });
    }

    // 2. Fetch the transcript using the library.
    // This returns an array of objects, where each object has a 'text' property.
    const transcriptData = await YoutubeTranscript.fetchTranscript(videoID);

    if (!transcriptData || transcriptData.length === 0) {
        // If the library returns nothing, it means no transcript was found.
        return res.status(404).json({ error: 'No transcript found for this video.' });
    }
    
    // 3. Send the successful response back to the website.
    // We send the data in JSON format.
    res.status(200).json(transcriptData);

  } catch (error) {
    // If anything goes wrong (e.g., invalid video ID, YouTube error),
    // we log the error on the server and send a generic 500 Internal Server Error message.
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch transcript.' });
  }
}
