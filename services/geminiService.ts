import { GoogleGenAI, Type } from "@google/genai";
import { Task, TimeEntry } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found. AI features will be disabled.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeSchedule = async (
  tasks: Task[],
  timeEntries: TimeEntry[]
): Promise<{ summary: string; suggestion: string } | null> => {
  const client = getAiClient();
  if (!client) return null;

  // Prepare data for the model
  const now = Date.now();
  const activeTask = tasks.find(t => 
    timeEntries.some(e => e.taskId === t.id && e.endTime === null)
  );

  const completedTasks = tasks.filter(t => t.status === 'DONE').length;
  const totalEstimated = tasks.reduce((acc, t) => acc + t.estimatedHours, 0);
  
  // Calculate actual time spent per task
  const taskDurations = tasks.map(t => {
    const duration = timeEntries
      .filter(e => e.taskId === t.id)
      .reduce((acc, e) => {
        const end = e.endTime || now;
        return acc + (end - e.startTime);
      }, 0);
    return { title: t.title, durationMinutes: Math.round(duration / 1000 / 60), estimated: t.estimatedHours * 60 };
  });

  const prompt = `
    Analyze this user's work day based on the following data:
    Current Time: ${new Date(now).toLocaleTimeString()}
    Active Task: ${activeTask ? activeTask.title : 'None'}
    Tasks Completed: ${completedTasks} / ${tasks.length}
    Total Estimated Work: ${totalEstimated} hours
    
    Task Performance (Actual vs Estimated Minutes):
    ${JSON.stringify(taskDurations, null, 2)}

    Provide a concise, minimalist, and accountability-focused analysis. 
    1. A brief summary of progress.
    2. A single high-impact suggestion for the rest of the day.
    
    Keep the tone professional, stoic, and focused.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            suggestion: { type: Type.STRING },
          },
          required: ["summary", "suggestion"],
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text);
  } catch (error) {
    console.error("Error analyzing schedule:", error);
    return null;
  }
};