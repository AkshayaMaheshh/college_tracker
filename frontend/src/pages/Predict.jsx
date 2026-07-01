import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calculator, Bookmark, AlertCircle, Sparkles, MapPin } from 'lucide-react';

export default function Predict() {
  const navigate = useNavigate();
  const [marks, setMarks] = useState({ maths: '', physics: '', chemistry: '' });
  const [category, setCategory] = useState('OC');
  const [calculatedCutoff, setCalculatedCutoff] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // Load existing bookmarks and query parameters or cache on mount
  useEffect(() => {
    // 1. Load bookmarked IDs
    try {
      const saved = localStorage.getItem('quotafinder_mylist');
      if (saved) {
        const list = JSON.parse(saved);
        setBookmarkedIds(list.map(item => `${item.college_code}_${item.branch_code}`));
      }
    } catch (e) {
      console.error('Error loading bookmarks:', e);
    }

    // 2. Load marks from URL or cache
    const params = new URLSearchParams(window.location.search);
    let m = params.get('maths');
    let p = params.get('physics');
    let c = params.get('chemistry');
    let cat = params.get('category') || 'OC';

    if (!m && !p && !c) {
      try {
        const cached = localStorage.getItem('quotafinder_cached_marks');
        if (cached) {
          const parsed = JSON.parse(cached);
          m = parsed.maths;
          p = parsed.physics;
          c = parsed.chemistry;
        }
      } catch (err) {
        console.error('Error parsing cached marks:', err);
      }
    }

    if (m && p && c) {
      setMarks({ maths: m, physics: p, chemistry: c });
      setCategory(cat);
      const score = parseFloat(m) + parseFloat(p) / 2 + parseFloat(c) / 2;
      setCalculatedCutoff(score);
      
      // Cache values
      localStorage.setItem('quotafinder_cached_marks', JSON.stringify({ maths: m, physics: p, chemistry: c }));
      localStorage.setItem('quotafinder_category', cat);
      
      // Auto-trigger predictions fetch
      const fetchPredictions = async () => {
        setLoading(true);
        setError(null);
        try {
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/predict`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              maths: m,
              physics: p,
              chemistry: c,
              category: cat,
              preferences: { regions: [], branches: [], search: '' }
            })
          });

          const resData = await response.json();
          if (resData.success) {
            setPredictions(resData.predictions);
          } else {
            setError(resData.error || 'Failed to fetch predictions');
          }
        } catch (err) {
          setError('Could not connect to the prediction server. Ensure the backend is running.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      };
      fetchPredictions();
    }
  }, []);

  const handleBookmarkToggle = (college) => {
    try {
      const saved = localStorage.getItem('quotafinder_mylist');
      let list = saved ? JSON.parse(saved) : [];
      const itemId = `${college.college_code}_${college.branch_code}`;
      
      const isBookmarked = bookmarkedIds.includes(itemId);
      if (isBookmarked) {
        list = list.filter(item => `${item.college_code}_${item.branch_code}` !== itemId);
        setBookmarkedIds(prev => prev.filter(id => id !== itemId));
      } else {
        list.push({
          college_code: college.college_code,
          college_name: college.college_name,
          district: college.district,
          branch_code: college.branch_code,
          branch_name: college.branch_name,
          cutoff: college.historic_cutoff
        });
        setBookmarkedIds(prev => [...prev, itemId]);
      }
      localStorage.setItem('quotafinder_mylist', JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }
  };

  // Split calculations
  const highChance = predictions.filter(p => p.tier === 'High Chance').slice(0, 5);
  const mediumChance = predictions.filter(p => p.tier === 'Medium Chance').slice(0, 5);
  const lowChance = predictions.filter(p => p.tier === 'Low Chance').slice(0, 5);

  const tiers = [
    { 
      title: 'High Chance', 
      description: 'Cutoff is 5+ points below your score', 
      data: highChance, 
      colorClass: 'border-white/40 text-white bg-white/5' 
    },
    { 
      title: 'Medium Chance', 
      description: 'Cutoff is within 5 points of your score', 
      data: mediumChance, 
      colorClass: 'border-white/20 text-white/80 bg-white/3' 
    },
    { 
      title: 'Low Chance', 
      description: 'Cutoff is 5-15 points above your score', 
      data: lowChance, 
      colorClass: 'border-white/10 text-white/60 bg-transparent' 
    }
  ];

  // Placeholder render if no mark is available
  if (calculatedCutoff === null && !loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-[#0a0a0a] w-full flex items-center justify-center">
        <div className="main-container max-w-md text-center space-y-6 animate-fade-in">
          <div className="p-6 bg-white/5 border border-white/15 text-slate-300 rounded-xl flex flex-col items-center justify-center space-y-4">
            <Calculator className="h-12 w-12 text-white" />
            <h2 className="text-[20px] font-semibold text-white">No Marks Found</h2>
            <p className="text-[14px] leading-relaxed text-slate-400">
              Please head back to the Home page and calculate your TNEA cutoff first to view personalized college matching options.
            </p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="app-button w-full cursor-pointer font-bold text-sm bg-white hover:bg-slate-100 text-[#0a0a0a] border-white py-3 rounded-lg shadow transition-smooth"
          >
            Go to Home Page
          </button>
        </div>
      </div>
    );
  }

  // Loading indicator
  if (loading) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-[#0a0a0a] w-full flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white mx-auto"></div>
          <p className="text-slate-400 font-semibold">Analyzing TNEA College Datasets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-16 bg-[#0a0a0a] w-full transition-smooth animate-fade-in">
      <div className="main-container max-w-5xl space-y-10">
        
        {/* Banner Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white/5 border border-white/15 rounded-xl shadow-sm gap-4">
          <div className="space-y-1">
            <h1 className="text-[24px] font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-white" />
              Personalized Admissions Strategy
            </h1>
            <p className="text-slate-400 text-sm">
              Predicted TNEA tier assignments for your category: <span className="font-semibold text-white">{category}</span>
            </p>
          </div>
          <div className="bg-white/5 border border-white/10 px-6 py-2.5 rounded-xl text-center shrink-0">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Your Cutoff Score</span>
            <span className="text-[28px] font-extrabold text-white leading-none">{calculatedCutoff.toFixed(2)}</span>
          </div>
        </div>

        {/* Choice List Banner Callout Flow */}
        {bookmarkedIds.length > 0 && (
          <div className="p-4 bg-white/5 border border-white/10 rounded-lg flex items-center justify-between transition-smooth shadow-sm animate-fade-in">
            <div className="flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-white shrink-0" />
              <span className="text-[14px] font-medium text-slate-300">
                You have <strong className="font-semibold text-white">{bookmarkedIds.length}</strong> college{bookmarkedIds.length > 1 ? 's' : ''} saved in your choice list.
              </span>
            </div>
            <button
              onClick={() => navigate('/my-list')}
              className="px-4 py-1.5 bg-white hover:bg-slate-100 text-[#0a0a0a] text-[12px] font-bold rounded-lg transition-smooth cursor-pointer"
            >
              View My Choice List
            </button>
          </div>
        )}

        {/* Status alerts */}
        {error && (
          <div className="error-alert-box flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tier Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {tiers.map((t, idx) => (
            <div key={idx} className="space-y-4">
              {/* Tier Header */}
              <div className={`p-4 rounded-lg border-l-4 ${t.colorClass} shadow-sm select-none`}>
                <h3 className="font-bold text-[16px]">{t.title}</h3>
                <p className="text-[12px] opacity-90 font-medium">{t.description}</p>
              </div>
              
              {/* Tier Cards */}
              <div className="space-y-4">
                {t.data.length > 0 ? (
                  t.data.map((college, colIdx) => {
                    const itemId = `${college.college_code}_${college.branch_code}`;
                    const isSaved = bookmarkedIds.includes(itemId);
                    const diffText = college.diff >= 0 ? `+${college.diff.toFixed(2)}` : college.diff.toFixed(2);
                    const diffColor = college.diff >= 5.0 ? 'text-white font-medium' : (college.diff >= 0 ? 'text-slate-300 font-medium' : 'text-slate-500 font-medium');
                    return (
                      <div key={colIdx} className="feature-card-micro border-white/10 rounded-lg p-4 flex flex-col justify-between min-h-[160px] shadow-sm hover:shadow-md transition-smooth">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-bold text-[14px] text-white line-clamp-2 leading-tight">
                              {college.college_name}
                            </h4>
                            <span className="text-[14px] font-bold text-white shrink-0">
                              {college.historic_cutoff.toFixed(1)}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 font-medium mt-1.5">
                            {college.branch_name} ({college.branch_code})
                          </p>
                        </div>
                        
                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-500">
                          <div className="space-y-0.5">
                            <span className="flex items-center gap-1 text-slate-400"><MapPin className="h-3 w-3" /> Code: {college.college_code} • {college.district}</span>
                            <span className={`block font-medium ${diffColor}`}>Diff: {diffText}</span>
                          </div>
                          <button
                            onClick={() => handleBookmarkToggle(college)}
                            className={`p-2 rounded-lg border transition-smooth cursor-pointer shrink-0 ${
                              isSaved 
                                ? 'bg-white/15 border-white/20 text-white' 
                                : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                            }`}
                            title={isSaved ? 'Remove from Choices' : 'Save to Choices'}
                          >
                            <Bookmark className="h-4 w-4 fill-current" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-6 bg-white/5 border border-white/10 rounded-lg text-slate-500 italic text-center text-xs">
                    No matching colleges in this range
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
