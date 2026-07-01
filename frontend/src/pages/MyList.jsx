import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Plus, Trash2, Download, Check } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function MyList() {
  const navigate = useNavigate();
  const [mylist, setMylist] = useState([]);
  const [downloading, setDownloading] = useState(false);
  const [category, setCategory] = useState('OC');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('quotafinder_mylist');
      if (saved) {
        setMylist(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleRemove = (college_code, branch_code) => {
    try {
      const updated = mylist.filter(
        item => !(item.college_code === college_code && item.branch_code === branch_code)
      );
      setMylist(updated);
      localStorage.setItem('quotafinder_mylist', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDownloadPDF = () => {
    if (mylist.length === 0) return;
    setDownloading(true);

    try {
      const doc = new jsPDF();
      
      // Title Block
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.setTextColor(10, 10, 10);
      doc.text('QuotaFinder - TNEA Choice List', 20, 24);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleDateString()}  |  Category: ${category}`, 20, 32);
      
      doc.setLineWidth(0.5);
      doc.setDrawColor(200, 200, 200);
      doc.line(20, 36, 190, 36);
      
      let y = 48;
      mylist.forEach((item, idx) => {
        // Page break checker (page size is 297mm high)
        if (y > 260) {
          doc.addPage();
          y = 24;
        }

        const score = getCutoffValue(item, category);
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(10, 10, 10);
        
        // Wrap text to fit page width
        const nameText = `${idx + 1}. Code ${item.college_code} - ${item.college_name}`;
        const nameLines = doc.splitTextToSize(nameText, 170);
        doc.text(nameLines, 20, y);
        y += (nameLines.length * 5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(80, 80, 80);
        doc.text(`Branch: ${item.branch_name} (${item.branch_code})`, 20, y);
        y += 4.5;
        
        doc.text(`District: ${item.district}  |  ${category} 2025 Cutoff: ${score}`, 20, y);
        y += 9.5;
      });

      doc.save('TNEA_Choice_List.pdf');
    } catch (err) {
      console.error('Error generating PDF:', err);
    } finally {
      setTimeout(() => setDownloading(false), 1500);
    }
  };

  const getCutoffValue = (item, cat) => {
    const key = cat.toLowerCase();
    return item[key] !== undefined && item[key] !== null ? item[key] : 'N/A';
  };

  if (mylist.length === 0) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-[#0a0a0a] w-full flex flex-col items-center justify-center text-center">
        <div className="main-container max-w-md w-full space-y-6">
          <div className="app-card flex flex-col items-center justify-center p-8 space-y-4">
            <div className="p-4 bg-white/5 rounded-full text-white">
              <Bookmark className="h-8 w-8" />
            </div>
            <h2 className="text-[18px] font-semibold text-white">No choices added yet</h2>
            <p className="text-slate-400 text-[14px] leading-[1.6]">
              Keep track of your favored colleges! Use the cutoff predictor or browse the colleges list to bookmark your preferences.
            </p>
            <button
              onClick={() => navigate('/predict')}
              className="app-button w-full cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First College
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-12 bg-[#0a0a0a] w-full transition-smooth animate-fade-in">
      <div className="main-container max-w-5xl space-y-8 text-left">
        
        {/* Header Block */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-[28px] font-semibold text-white flex items-center gap-2">
              <Bookmark className="h-6 w-6 text-white" />
              My Choice List
            </h1>
            <p className="text-slate-400 text-sm">
              Review, arrange, and export your curated choice list of engineering colleges in PDF format.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="form-select min-w-[90px] border-white/10 bg-white/5 text-white text-xs h-10"
              >
                <option value="OC">OC</option>
                <option value="BC">BC</option>
                <option value="BCM">BCM</option>
                <option value="MBC">MBC</option>
                <option value="SC">SC</option>
                <option value="SCA">SCA</option>
                <option value="ST">ST</option>
              </select>
            </div>

            <button
              onClick={handleDownloadPDF}
              className="h-10 px-4 font-semibold rounded-lg border border-white/10 bg-white/5 text-white hover:bg-white/10 flex items-center gap-2 transition-smooth cursor-pointer text-xs"
            >
              {downloading ? (
                <>
                  <Check className="h-4 w-4 text-white animate-pulse-slow" />
                  Downloading...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Download PDF
                </>
              )}
            </button>
          </div>
        </div>

        {/* Choice List Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mylist.map((item, idx) => {
            const cutoffVal = getCutoffValue(item, category);
            return (
              <div key={idx} className="feature-card-micro border-white/10 flex flex-col justify-between min-h-[160px] shadow-sm hover:shadow-md transition-smooth">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-bold text-white">Cutoff: {cutoffVal}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      Code: {item.college_code}
                    </span>
                  </div>
                  
                  <h4 className="font-bold text-[14px] text-white mt-3 line-clamp-2 leading-tight">
                    {item.college_name}
                  </h4>
                  
                  <p className="text-slate-400 text-[12px] mt-1.5 font-medium">
                    {item.branch_name} ({item.branch_code})
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{item.district}</span>
                  <button
                    onClick={() => handleRemove(item.college_code, item.branch_code)}
                    className="p-1.5 rounded bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-smooth cursor-pointer"
                    title="Remove choice"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
