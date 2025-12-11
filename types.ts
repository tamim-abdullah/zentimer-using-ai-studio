export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  DONE = 'DONE',
}

export interface Subtask {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  estimatedHours: number;
  subtasks: Subtask[];
  createdAt: number;
}

export interface TimeEntry {
  id: string;
  taskId: string;
  startTime: number; // timestamp
  endTime: number | null; // timestamp, null if currently running
}

export interface AIAnalysisResponse {
  summary: string;
  suggestions: string[];
  productivityScore: number;
}