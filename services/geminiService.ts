import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Book } from '../types';

// Initialize the Gemini Client
// IMPORTANT: The API key is injected via process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const bookSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Book title in Chinese" },
    author: { type: Type.STRING, description: "Author name in Chinese" },
    description: { type: Type.STRING, description: "A short, engaging summary of the book (approx 30-50 words) in Chinese." },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "2-3 genre tags (e.g., 科幻, 悬疑)"
    },
    color: { type: Type.STRING, description: "A vibrant hex color code matching the book's mood (e.g. #FF5733)" },
    coverPrompt: { type: Type.STRING, description: "A short English description of the book cover for visualization purposes." }
  },
  required: ["title", "author", "description", "tags", "color", "coverPrompt"]
};

const responseSchema: Schema = {
  type: Type.ARRAY,
  items: bookSchema,
  description: "A list of recommended books."
};

export const fetchBooks = async (query: string = "science fiction"): Promise<Book[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a list of 5 popular and highly-rated books that match the topic, genre, or search term: "${query}". 
      Ensure the output is in Chinese. 
      Make the descriptions intriguing.
      Provide a variety of tones.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      return data as Book[];
    }
    return [];
  } catch (error) {
    console.error("Failed to fetch books from Gemini:", error);
    // Fallback data in case of API failure or quota limits
    return [
      {
        title: "三体",
        author: "刘慈欣",
        description: "在文化大革命的疯狂岁月中，一名天体物理学家向宇宙深处发出的信号，被一个正处于毁灭边缘的三体文明截获。人类文明的命运从此改变。",
        tags: ["科幻", "史诗", "外星文明"],
        color: "#3B82F6",
        coverPrompt: "Three body problem sci-fi abstract geometric"
      },
      {
        title: "北京折叠",
        author: "郝景芳",
        description: "未来的北京被折叠成三个空间，不同阶层的人占据不同的空间和时间。老刀为了女儿的未来，在折叠的城市中冒险穿梭。",
        tags: ["反乌托邦", "社会", "折叠城市"],
        color: "#EF4444",
        coverPrompt: "Futuristic city folding upside down cyber"
      },
       {
        title: "球状闪电",
        author: "刘慈欣",
        description: "一个关于痴迷与探索的故事。由于球状闪电，少年的命运被彻底改变，他穷尽一生去追寻这个自然界中最神秘的幽灵。",
        tags: ["科幻", "探索", "物理"],
        color: "#F59E0B",
        coverPrompt: "Ball lightning electric storm blue night"
      }
    ];
  }
};