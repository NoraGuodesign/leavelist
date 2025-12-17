import { ExtractedStudent } from "../types";

// Note: This file replaces the previous AI service with local regex logic
// to improve speed and remove API dependencies while keeping the file structure intact.

export const extractLeaveData = async (rawText: string): Promise<ExtractedStudent[]> => {
  const students: ExtractedStudent[] = [];
  
  // Split text into lines/paragraphs to handle distinct messages
  // This assumes Mammoth separates paragraphs with newlines
  const lines = rawText.split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Pattern matching strategy:
    // Look for "我是" followed immediately by Name+ID or ID+Name.
    // \u4e00-\u9fa5 matches Chinese characters.
    
    // Pattern 1: "我是" + Name + ID 
    // Example: 我是何悦晴2023080199
    const nameIdPattern = /我是\s*([\u4e00-\u9fa5]{2,5})\s*(\d{6,})/;
    
    // Pattern 2: "我是" + ID + Name
    // Example: 我是2023080105余颖
    const idNamePattern = /我是\s*(\d{6,})\s*([\u4e00-\u9fa5]{2,5})/;

    let match = trimmed.match(nameIdPattern);
    if (match) {
      students.push({ name: match[1], studentId: match[2] });
      continue; 
    }

    match = trimmed.match(idNamePattern);
    if (match) {
      students.push({ name: match[2], studentId: match[1] });
      continue;
    }
  }

  return Promise.resolve(students);
};
