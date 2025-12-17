export interface LeaveRecord {
  name: string;
  studentId: string;
  count: number;
}

export interface ExtractedStudent {
  name: string;
  studentId: string;
}

export enum ParsingStatus {
  IDLE = 'IDLE',
  READING_FILE = 'READING_FILE',
  ANALYZING_AI = 'ANALYZING_AI',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}
