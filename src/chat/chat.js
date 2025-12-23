import { GoogleGenerativeAI } from "@google/generative-ai";
import data from "@/chat/data.json";

let genAI = null;
let model = null;
let useLocalFallback = false;

// Product data
const products = data.items;

// Local fallback - smart keyword matching
function localFallback(query) {
  const q = query.toLowerCase();
  
  // Price-based queries
  const priceMatch = q.match(/under\s*(\d+)/);
  if (priceMatch) {
    const maxPrice = parseInt(priceMatch[1]);
    const affordable = products.filter(p => p.price <= maxPrice);
    if (affordable.length > 0) {
      const pick = affordable[Math.floor(Math.random() * affordable.length)];
      return {
        id: pick.id,
        reply: `I found ${pick.name} at ₹${pick.price.toLocaleString()} - great value for your budget!`
      };
    }
    return { id: null, reply: `Sorry, I couldn't find products under ₹${maxPrice}. Our most affordable option starts at ₹${Math.min(...products.map(p => p.price)).toLocaleString()}.` };
  }
  
  // Category-based queries
  const categories = {
    phone: "Phones", mobile: "Phones", iphone: "Phones", samsung: "Phones", 
    laptop: "Laptops", macbook: "Laptops", computer: "Laptops",
    headphone: "Headphones", earphone: "Headphones", airpods: "Headphones", audio: "Headphones",
    speaker: "Speakers", sound: "Speakers", music: "Speakers",
    tv: "Television", television: "Television", screen: "Television",
    gaming: "Gaming Consoles", playstation: "Gaming Consoles", ps5: "Gaming Consoles", console: "Gaming Consoles"
  };
  
  for (const [keyword, category] of Object.entries(categories)) {
    if (q.includes(keyword)) {
      const matches = products.filter(p => p.category === category);
      if (matches.length > 0) {
        const pick = matches[Math.floor(Math.random() * matches.length)];
        return {
          id: pick.id,
          reply: `Check out the ${pick.name}! It's one of our best ${category.toLowerCase()} at ₹${pick.price.toLocaleString()}.`
        };
      }
    }
  }
  
  // Brand-specific queries
  const brands = ["apple", "samsung", "sony", "lenovo", "hp", "bose", "jbl", "nokia", "xiaomi", "jabra", "skullcandy", "panasonic", "lg"];
  for (const brand of brands) {
    if (q.includes(brand)) {
      const matches = products.filter(p => p.name.toLowerCase().includes(brand));
      if (matches.length > 0) {
        const pick = matches[Math.floor(Math.random() * matches.length)];
        return {
          id: pick.id,
          reply: `We have the ${pick.name} for ₹${pick.price.toLocaleString()}. Excellent choice!`
        };
      }
    }
  }
  
  // General/greeting queries
  if (q.includes("hello") || q.includes("hi") || q.includes("hey")) {
    return { id: null, reply: "Hello! Welcome to Metamart! I can help you find phones, laptops, headphones, speakers, TVs, and gaming consoles. What are you looking for?" };
  }
  
  if (q.includes("help") || q.includes("suggest") || q.includes("recommend")) {
    const pick = products[Math.floor(Math.random() * products.length)];
    return {
      id: pick.id,
      reply: `I recommend the ${pick.name} - it's a fantastic ${pick.category.toLowerCase().slice(0, -1)} at ₹${pick.price.toLocaleString()}!`
    };
  }
  
  // Default - suggest a random product
  const pick = products[Math.floor(Math.random() * products.length)];
  return {
    id: pick.id,
    reply: `You might like the ${pick.name} (₹${pick.price.toLocaleString()}). Looking for something specific? Try asking about phones, laptops, headphones, speakers, TVs, or gaming consoles!`
  };
}

// Try to initialize Gemini
async function tryGemini(query) {
  if (!process.env.NEXT_PUBLIC_GEMINI_API_KEY || useLocalFallback) {
    return null;
  }
  
  try {
    if (!genAI) {
      genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);
    }
    
    if (!model) {
      const productList = products.map(p => ({ id: p.id, name: p.name, price: p.price, category: p.category }));
      const systemPrompt = `You are Metamart's AI assistant. Products: ${JSON.stringify(productList)}. Always respond with JSON: {"id":"product_id or null","reply":"message"}`;
      
      model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction: systemPrompt,
        generationConfig: { maxOutputTokens: 150 },
      });
    }
    
    const result = await model.generateContent(query);
    const text = result.response.text().trim();
    
    let cleanText = text;
    if (cleanText.startsWith("```")) cleanText = cleanText.replace(/```json?\n?/g, "").replace(/```/g, "");
    
    return JSON.parse(cleanText.trim());
  } catch (error) {
    console.error("Gemini error:", error.message);
    useLocalFallback = true; // Switch to local fallback for future requests
    return null;
  }
}

export async function resolveQuery(query) {
  // Try Gemini first
  const geminiResult = await tryGemini(query);
  if (geminiResult) {
    return geminiResult;
  }
  
  // Use local fallback
  console.log("Using local fallback for:", query);
  return localFallback(query);
}
