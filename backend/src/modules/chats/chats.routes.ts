import { GoogleGenAI } from "@google/genai";
import { Router, type Request, type Response } from "express";

export const chatsRouter = Router();

export const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY});

chatsRouter.get("/general", async (req: Request, res: Response) => {
  const stream = await ai.interactions.create({
    model: process.env.GEMINI_AI_MODEL as string,
    input: "Explain to me how a baby born?",
    stream: true
  });
 
  for await (const event of stream) {
    console.log(event);
    // res.send(event)
  }
  res.send({ message: 'streaming is complited!' });
});
