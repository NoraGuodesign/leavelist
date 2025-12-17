import React, { useState, useCallback } from 'react';
import { UploadZone } from './components/UploadZone';
import { ResultsTable } from './components/ResultsTable';
import { Button } from './components/Button';
import { extractTextFromDocx, exportToCSV } from './services/fileService';
import { extractLeaveData } from './services/geminiService'; // Now points to local regex parser
import { LeaveRecord, ParsingStatus, ExtractedStudent } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<ParsingStatus>(ParsingStatus.IDLE);
  const [data, setData] = useState<LeaveRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setStatus(ParsingStatus.READING_FILE);
    setError(null);
    setData([]);

    try {
      // 1. Extract raw text from docx locally
      const text = await extractTextFromDocx(file);
      
      setStatus(ParsingStatus.ANALYZING_AI); // Keeping enum name but it's now local processing
      
      // 2. Parse text locally using Regex
      // Artificial small delay to show UI state change if it's too fast
      await new Promise(r => setTimeout(r, 500));
      const rawRecords = await extractLeaveData(text);
      
      // 3. Aggregate data (count occurrences)
      const aggregated = aggregateRecords(rawRecords);
      
      setData(aggregated);
      setStatus(ParsingStatus.COMPLETE);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setStatus(ParsingStatus.ERROR);
    }
  }, []);

  const aggregateRecords = (records: ExtractedStudent[]): LeaveRecord[] => {
    const map = new Map<string, LeaveRecord>();

    records.forEach((record) => {
      // Create a unique key based on Student ID. 
      const key = record.studentId ? record.studentId : record.name;
      
      if (map.has(key)) {
        const existing = map.get(key)!;
        existing.count += 1;
      } else {
        map.set(key, {
          name: record.name,
          studentId: record.studentId,
          count: 1,
        });
      }
    });

    return Array.from(map.values());
  };

  const handleExport = () => {
    if (data.length > 0) {
      exportToCSV(data);
    }
  };

  const handleReset = () => {
    setData([]);
    setStatus(ParsingStatus.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-black py-6 px-8 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
        <h1 className="text-2xl font-bold tracking-tight">Leave Tracker</h1>
        <div className="text-sm text-gray-500 font-mono">Local V2</div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-4xl mx-auto w-full p-8">
        
        {/* Intro Text */}
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-light mb-4 text-black">请假统计 (Leave Statistics)</h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            上传包含请假记录的 Word 文档。我们将自动提取姓名和学号，并生成 Excel 表格。
          </p>
        </div>

        {/* Upload Section (Only show if no data) */}
        {data.length === 0 && (
          <div className="mb-8">
            <UploadZone 
              onFileSelect={handleFileSelect} 
              isProcessing={status === ParsingStatus.READING_FILE || status === ParsingStatus.ANALYZING_AI}
            />
          </div>
        )}

        {/* Status Indicators */}
        <div className="flex justify-center mb-6">
          {status === ParsingStatus.READING_FILE && (
            <div className="flex items-center space-x-2 animate-pulse">
              <span className="w-2 h-2 bg-black rounded-full"></span>
              <span className="text-sm font-medium">读取文件中 (Reading File)...</span>
            </div>
          )}
          {status === ParsingStatus.ANALYZING_AI && (
            <div className="flex items-center space-x-2 animate-pulse">
              <span className="w-2 h-2 bg-black rounded-full"></span>
              <span className="text-sm font-medium">正在处理数据 (Processing)...</span>
            </div>
          )}
          {error && (
            <div className="text-red-600 border border-red-600 px-4 py-2 text-sm bg-red-50">
              Error: {error}
            </div>
          )}
        </div>

        {/* Results */}
        {data.length > 0 && (
          <div className="animate-fade-in-up">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">统计结果 (Results)</h3>
              <div className="flex space-x-3">
                <Button onClick={handleReset} variant="secondary">重新上传</Button>
                <Button onClick={handleExport} variant="primary">下载 Excel 表格</Button>
              </div>
            </div>
            <ResultsTable data={data} />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        Powered by React & Mammoth.js (Local Processing)
      </footer>
    </div>
  );
};

export default App;
