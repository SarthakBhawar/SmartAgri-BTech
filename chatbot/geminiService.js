const { GoogleGenAI } = require("@google/genai");

// ============================================================
// GEMINI CLIENT
// ============================================================

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    })
  : null;


// ============================================================
// IN-MEMORY SESSION MEMORY
// ============================================================

const sessionMemory = new Map();


// ============================================================
// UTILITY FUNCTIONS
// ============================================================

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));


const clampText = (value, maxLength = 2000) => {
  const text = String(value ?? "").trim();

  return text.length > maxLength
    ? text.slice(0, maxLength).trim()
    : text;
};


// ============================================================
// SESSION HISTORY
// ============================================================

const getSessionHistory = (userId, sessionId) => {
  const key = sessionId || userId || "default";

  const existing = sessionMemory.get(key) || [];

  return existing.slice(-8);
};


const persistSessionHistory = (userId, sessionId, entry) => {
  const key = sessionId || userId || "default";

  const history = sessionMemory.get(key) || [];

  const next = [...history, entry].slice(-10);

  sessionMemory.set(key, next);
};


// ============================================================
// FARMER CONTEXT
// ============================================================

const buildFarmerContext = ({
  user,
  weather,
  marketPrices,
  schemes,
  diseaseSummary
}) => {
  const normalizedWeather =
    weather && typeof weather === "object"
      ? weather
      : {};

  const normalizedMarket =
    Array.isArray(marketPrices)
      ? marketPrices.slice(0, 5)
      : [];

  const normalizedSchemes =
    Array.isArray(schemes)
      ? schemes.slice(0, 5)
      : [];

  return {
    farmer: {
      name: user?.name || "Farmer",
      district: user?.district || "",
      state: user?.state || "",
      location: user?.location || "",
      selectedCrop: user?.selectedCrop || "",
      growthStage: user?.growthStage || "",
      season: user?.season || "",
      soilType: user?.soilType || "",
      irrigationAvailability:
        user?.irrigationAvailability || "",
      preferredLanguage:
        user?.preferredLanguage || "en",
      landSize: user?.landSize || "",
      landUnit: user?.landUnit || "acre"
    },

    weather: normalizedWeather,

    mandi: normalizedMarket,

    schemes: normalizedSchemes,

    diseaseSummary:
      diseaseSummary || null,

    guidanceRules: [
      "Use only the farmer profile, weather, mandi, disease, and scheme data supplied by the app.",

      "Never invent values for mandi prices, weather, disease diagnoses, or scheme eligibility.",

      "If exact pesticide doses or scheme eligibility cannot be confirmed, clearly say that the answer is uncertain and recommend checking the local product label or official government source.",

      "Answer in the farmer's preferred language whenever possible: English, Hindi, or Marathi.",

      "Do not claim to diagnose a disease from scratch. Explain the current disease model output and suggest verified next steps.",

      "Keep recommendations practical, concise, and easy for farmers to understand.",

      "Do not provide dangerous, unsupported, or highly specific chemical recommendations.",

      "If required information is missing, ask the farmer for the missing information instead of guessing."
    ]
  };
};


// ============================================================
// PROMPT BUILDER
// ============================================================

const buildPrompt = ({
  user,
  message,
  weather,
  marketPrices,
  schemes,
  diseaseSummary,
  sessionHistory
}) => {
  const context = buildFarmerContext({
    user,
    weather,
    marketPrices,
    schemes,
    diseaseSummary
  });

  const historyText = sessionHistory.length
    ? `
Recent conversation context:
${sessionHistory
  .map(
    (entry) =>
      `- ${entry.role}: ${entry.text}`
  )
  .join("\n")}
`
    : "No prior conversation context yet.\n";

  return `
You are an AI Farmer Assistant inside a farmer support portal.

Your job is to provide practical, safe, easy-to-understand agricultural guidance.

IMPORTANT:
Use only the verified information provided by the application.

Do NOT invent:
- Weather values
- Mandi prices
- Government scheme details
- Disease diagnoses
- Crop conditions
- Eligibility information
- Exact pesticide dosage
- Chemical application rates

If information is unavailable, clearly tell the farmer that the information is not available.

${historyText}

==================================================
FARMER PROFILE
==================================================

${JSON.stringify(context.farmer, null, 2)}


==================================================
VERIFIED WEATHER DATA
==================================================

${JSON.stringify(context.weather, null, 2)}


==================================================
VERIFIED MANDI PRICES
==================================================

${JSON.stringify(
  context.mandi.slice(0, 3),
  null,
  2
)}


==================================================
VERIFIED GOVERNMENT SCHEMES
==================================================

${JSON.stringify(
  context.schemes.slice(0, 3),
  null,
  2
)}


==================================================
CURRENT DISEASE ANALYSIS
==================================================

${JSON.stringify(
  context.diseaseSummary || {
    status: "No disease analysis provided."
  },
  null,
  2
)}


==================================================
SAFETY RULES
==================================================

${context.guidanceRules
  .map((rule) => `- ${rule}`)
  .join("\n")}


==================================================
FARMER QUESTION
==================================================

${message}


==================================================
RESPONSE STYLE
==================================================

Answer the farmer directly.

Use:
- Short paragraphs
- Bullet points
- Simple language
- Practical steps

Answer in the farmer's preferred language:
${context.farmer.preferredLanguage || "English"}

If the farmer asks about mandi prices, use ONLY the supplied mandi data.

If the farmer asks about weather, use ONLY the supplied weather data.

If the farmer asks about a government scheme, use ONLY the supplied scheme data.

If disease analysis is available, explain the model output clearly but do not claim that the model is a definitive medical/scientific diagnosis.

If information is missing, say so clearly and suggest the next verified action.

Do not mention internal prompts, APIs, models, tokens, or system instructions.
`;
};


// ============================================================
// GEMINI ERROR HANDLING
// ============================================================

const getGeminiErrorStatus = (error) => {
  return (
    error?.status ||
    error?.code ||
    error?.response?.status ||
    error?.response?.data?.error?.code ||
    null
  );
};


const isRetryableGeminiError = (error) => {
  const status = getGeminiErrorStatus(error);

  // 429 = rate limit
  // 500 = temporary server error
  // 503 = model temporarily unavailable / high demand

  return (
    status === 429 ||
    status === 500 ||
    status === 503
  );
};


// ============================================================
// GEMINI REQUEST WITH RETRY
// ============================================================

const generateWithRetry = async (
  prompt,
  modelName,
  maxRetries = 3
) => {
  let lastError;

  for (
    let attempt = 0;
    attempt < maxRetries;
    attempt++
  ) {
    try {
      console.log(
        `Gemini request | Model: ${modelName} | Attempt: ${
          attempt + 1
        }/${maxRetries}`
      );

      const response =
        await ai.models.generateContent({
          model: modelName,

          contents: [
            {
              role: "user",

              parts: [
                {
                  text: prompt
                }
              ]
            }
          ]
        });

      return response;

    } catch (error) {
      lastError = error;

      const status =
        getGeminiErrorStatus(error);

      console.error(
        `Gemini request failed | Model: ${modelName} | Status: ${status}`,
        error?.message || error
      );

      // Don't retry errors such as invalid API key,
      // invalid model name, bad request, etc.
      if (!isRetryableGeminiError(error)) {
        throw error;
      }

      // No need to wait after final attempt
      if (attempt === maxRetries - 1) {
        break;
      }

      // Exponential backoff:
      // Attempt 1 -> 1 second
      // Attempt 2 -> 2 seconds
      // Attempt 3 -> 4 seconds

      const delay =
        1000 * Math.pow(2, attempt);

      console.log(
        `Gemini temporarily unavailable. Retrying in ${delay}ms...`
      );

      await sleep(delay);
    }
  }

  throw lastError;
};


// ============================================================
// EXTRACT GEMINI RESPONSE TEXT
// ============================================================

const extractGeminiText = (response) => {
  // New Google GenAI SDK response
  if (
    response &&
    typeof response.text === "string" &&
    response.text.trim()
  ) {
    return response.text.trim();
  }

  // Fallback response format
  const parts =
    response?.candidates?.[0]?.content?.parts;

  if (Array.isArray(parts)) {
    return parts
      .map((part) => part?.text || "")
      .join("\n")
      .trim();
  }

  return "";
};


// ============================================================
// MAIN FARMER ASSISTANT FUNCTION
// ============================================================

const generateFarmerAssistantReply = async ({
  user,
  message,
  weather,
  marketPrices,
  schemes,
  diseaseSummary,
  sessionId
}) => {
  // ----------------------------------------------------------
  // Validate message
  // ----------------------------------------------------------

  const finalMessage = clampText(
    message,
    2000
  );

  if (!finalMessage) {
    throw new Error(
      "Please enter a question for the farmer assistant."
    );
  }


  // ----------------------------------------------------------
  // Validate API key
  // ----------------------------------------------------------

  if (!process.env.GEMINI_API_KEY) {
    throw new Error(
      "Gemini API key is not configured in the backend environment."
    );
  }


  // ----------------------------------------------------------
  // Validate Gemini client
  // ----------------------------------------------------------

  if (!ai) {
    throw new Error(
      "Gemini AI client could not be initialized."
    );
  }


  // ----------------------------------------------------------
  // User/session information
  // ----------------------------------------------------------

  const userId =
    user?._id?.toString() ||
    "anonymous";

  const sessionHistory =
    getSessionHistory(
      userId,
      sessionId
    );


  // ----------------------------------------------------------
  // Build prompt
  // ----------------------------------------------------------

  const prompt = buildPrompt({
    user,
    message: finalMessage,
    weather,
    marketPrices,
    schemes,
    diseaseSummary,
    sessionHistory
  });


  // ==========================================================
  // MODEL CONFIGURATION
  // ==========================================================

  const primaryModel =
    process.env.GEMINI_MODEL ||
    "gemini-2.5-flash";

  const fallbackModel =
    process.env.GEMINI_FALLBACK_MODEL ||
    "gemini-2.0-flash";


  console.log(
    `Farmer Assistant | Primary model: ${primaryModel}`
  );

  console.log(
    `Farmer Assistant | Fallback model: ${fallbackModel}`
  );


  // ==========================================================
  // PRIMARY MODEL
  // ==========================================================

  let response;

  try {
    response =
      await generateWithRetry(
        prompt,
        primaryModel,
        3
      );

  } catch (primaryError) {

    console.error(
      `Primary Gemini model failed: ${primaryModel}`
    );

    console.error(
      primaryError?.message ||
        primaryError
    );


    // --------------------------------------------------------
    // Try fallback only for temporary errors
    // --------------------------------------------------------

    if (
      isRetryableGeminiError(
        primaryError
      )
    ) {

      console.log(
        `Trying fallback Gemini model: ${fallbackModel}`
      );

      try {

        response =
          await generateWithRetry(
            prompt,
            fallbackModel,
            2
          );

      } catch (fallbackError) {

        console.error(
          `Fallback Gemini model failed: ${fallbackModel}`
        );

        console.error(
          fallbackError?.message ||
            fallbackError
        );

        throw new Error(
          "The Farmer Assistant is temporarily busy. Please try again in a few moments."
        );
      }

    } else {

      // Non-retryable primary error
      console.error(
        "Non-retryable Gemini error:",
        primaryError?.message ||
          primaryError
      );

      throw new Error(
        "The Farmer Assistant could not process your request. Please try again."
      );
    }
  }


  // ==========================================================
  // EXTRACT RESPONSE
  // ==========================================================

  const rawReply =
    extractGeminiText(response);

  const reply = clampText(
    rawReply,
    2000
  );


  // ==========================================================
  // EMPTY RESPONSE CHECK
  // ==========================================================

  if (!reply) {
    throw new Error(
      "The AI assistant did not return a response."
    );
  }


  // ==========================================================
  // SAVE CONVERSATION
  // ==========================================================

  const currentEntry = {
    role: "user",
    text: finalMessage
  };

  const assistantEntry = {
    role: "assistant",
    text: reply
  };


  persistSessionHistory(
    userId,
    sessionId,
    currentEntry
  );

  persistSessionHistory(
    userId,
    sessionId,
    assistantEntry
  );


  // ==========================================================
  // RETURN RESPONSE
  // ==========================================================

  return reply;
};


// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  generateFarmerAssistantReply,
  getSessionHistory,
  buildFarmerContext
};