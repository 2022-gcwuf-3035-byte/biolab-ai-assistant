import { Router, type IRouter } from "express";
import { GoogleGenAI, Type } from "@google/genai";
import {
  GenerateLabReportBody,
  GenerateLabReportResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const reportResponseSchema = {
  type: Type.OBJECT,
  properties: {
    principle: { type: Type.STRING },
    procedure: { type: Type.STRING },
    precautions: { type: Type.STRING },
    conclusion: { type: Type.STRING },
    vivaQuestions: {
      type: Type.ARRAY,
      minItems: 5,
      maxItems: 5,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answer: { type: Type.STRING },
        },
        required: ["question", "answer"],
      },
    },
  },
  required: [
    "principle",
    "procedure",
    "precautions",
    "conclusion",
    "vivaQuestions",
  ],
};

router.post("/reports/generate", async (req, res): Promise<void> => {
  const parsed = GenerateLabReportBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Please complete all experiment fields before generating a report." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error:
        "Gemini is not configured yet. Add GEMINI_API_KEY to your project secrets, then try again.",
    });
    return;
  }

  const { experimentName, aim, materials, observations } = parsed.data;
  const prompt = `You are an expert university biochemistry laboratory instructor.
Generate a clear, accurate laboratory report from the student's notes below.
Use only the provided observations for the conclusion; do not invent measurements or results.
If a detail is missing, write a general, clearly worded explanation rather than fabricating a specific fact.
The procedure should be written as a concise numbered sequence in one string.
Precautions should be practical laboratory safety and technique guidance.
Generate exactly five viva questions, each with a concise answer.
Return only valid JSON matching the requested schema, with no markdown fences.

Experiment Name: ${experimentName}
Aim: ${aim}
Materials: ${materials}
Observations / Results: ${observations}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: reportResponseSchema,
        temperature: 0.3,
      },
    });

    const text = response.text;
    if (!text) {
      res.status(502).json({ error: "Gemini returned an empty report. Please try again." });
      return;
    }

    let report: unknown;
    try {
      report = JSON.parse(text);
    } catch {
      res.status(502).json({ error: "Gemini returned an unreadable report. Please try again." });
      return;
    }

    const validated = GenerateLabReportResponse.safeParse(report);
    if (!validated.success) {
      res.status(502).json({ error: "Gemini returned an incomplete report. Please try again." });
      return;
    }

    res.json(validated.data);
  } catch (error) {
    req.log.error({ err: error }, "Gemini report generation failed");
    res.status(502).json({
      error: "We couldn't generate the report right now. Please check your notes and try again.",
    });
  }
});

export default router;