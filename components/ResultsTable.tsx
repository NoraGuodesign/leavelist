import React from 'react';
import { LeaveRecord } from '../types';

interface ResultsTableProps {
  data: LeaveRecord[];
}

export const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
  if (data.length === 0) return null;

  return (
    <div className="w-full overflow-hidden border border-black mt-8">
      <table className="w-full text-left text-sm">
        <thead className="bg-black text-white">
          <tr>
            <th className="px-6 py-4 font-medium uppercase tracking-wider">姓名 (Name)</th>
            <th className="px-6 py-4 font-medium uppercase tracking-wider">学号 (Student ID)</th>
            <th className="px-6 py-4 font-medium uppercase tracking-wider text-right">请假次数 (Count)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 bg-white">
          {data.map((record, index) => (
            <tr key={`${record.studentId}-${index}`} className="hover:bg-gray-50 transition-colors">
              <td className="px-6 py-4 font-medium text-gray-900">{record.name}</td>
              <td className="px-6 py-4 text-gray-500 font-mono">{record.studentId}</td>
              <td className="px-6 py-4 text-right font-medium">{record.count}</td>
            </tr>
          ))}
          <tr className="bg-gray-50 font-bold border-t-2 border-black">
             <td className="px-6 py-4">总计 (Total)</td>
             <td className="px-6 py-4"></td>
             <td className="px-6 py-4 text-right">
                {data.reduce((acc, curr) => acc + curr.count, 0)}
             </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
