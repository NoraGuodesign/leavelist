import { LeaveRecord } from "../types";

// We declare the global mammoth variable loaded from CDN
declare const mammoth: any;

export const extractTextFromDocx = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      const arrayBuffer = event.target?.result;
      
      if (!arrayBuffer) {
        reject(new Error("Failed to read file."));
        return;
      }

      mammoth.extractRawText({ arrayBuffer: arrayBuffer })
        .then((result: any) => {
          resolve(result.value);
        })
        .catch((err: any) => {
          console.error("Mammoth error:", err);
          reject(new Error("Could not parse Word document. Please ensure it is a valid .docx file."));
        });
    };

    reader.onerror = () => {
      reject(new Error("Error reading file."));
    };

    reader.readAsArrayBuffer(file);
  });
};

export const exportToCSV = (data: LeaveRecord[]) => {
  // Add BOM for Excel Chinese character support
  const BOM = "\uFEFF";
  const headers = "姓名,学号,请假次数";
  
  const rows = data.map(row => {
    // Sanitize fields to prevent CSV breakage
    const name = row.name.replace(/,/g, '');
    const id = row.studentId.replace(/,/g, '');
    return `${name},${id},${row.count}`;
  });

  const csvContent = BOM + [headers, ...rows].join("\n");
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', '请假统计表.csv'); // Use .csv which Excel opens natively
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
