import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bookmark, MapPin, SlidersHorizontal, AlertCircle, Info } from 'lucide-react';

export default function Colleges() {
  const navigate = useNavigate();
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Stored state
  const [studentCutoff, setStudentCutoff] = useState(null);
  const [category, setCategory] = useState('OC');
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [cutoffRange, setCutoffRange] = useState('');
  const [branch, setBranch] = useState('');
  const [selectedRegions, setSelectedRegions] = useState([]);
  
  // Pagination State
  const [displayLimit, setDisplayLimit] = useState(15);

  const topRegions = ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Kanyakumari', 'Erode', 'Tiruchirappalli'];
  
  const branchesList = [
    { code: 'CSE', name: 'Computer Science' },
    { code: 'ECE', name: 'Electronics & Communication' },
    { code: 'EEE', name: 'Electrical & Electronics' },
    { code: 'IT', name: 'Information Technology' },
    { code: 'MECH', name: 'Mechanical Engineering' },
    { code: 'CIVIL', name: 'Civil Engineering' },
    { code: 'AIDS', name: 'Artificial Intelligence & Data Science' },
    { code: 'AIML', name: 'AI & Machine Learning' },
    { code: 'CSBS', name: 'Computer Science & Business System' },
    { code: 'BIOTECH', name: 'Bio Technology' }
  ];

  const ranges = [
    { label: 'All Cutoffs', value: '' },
    { label: '190+', value: '190+' },
    { label: '180-190', value: '180-190' },
    { label: '170-180', value: '170-180' },
    { label: '160-170', value: '160-170' },
    { label: '<160', value: '<160' }
  ];

  // Load cache and filters on mount
  useEffect(() => {
    // 1. Load marks & category
    try {
      const cachedMarks = localStorage.getItem('quotafinder_cached_marks');
      if (cachedMarks) {
        const parsed = JSON.parse(cachedMarks);
        const m = parseFloat(parsed.maths) || 0;
        const p = parseFloat(parsed.physics) || 0;
        const c = parseFloat(parsed.chemistry) || 0;
        setStudentCutoff(m + p / 2 + c / 2);
      }
      
      const cachedCat = localStorage.getItem('quotafinder_category');
      if (cachedCat) {
        setCategory(cachedCat);
      }

      const cachedBranch = localStorage.getItem('quotafinder_preferred_branch');
      if (cachedBranch) {
        setBranch(cachedBranch);
      }
    } catch (e) {
      console.error('Error loading marks cache:', e);
    }

    // 2. Load bookmarks
    try {
      const saved = localStorage.getItem('quotafinder_mylist');
      if (saved) {
        const list = JSON.parse(saved);
        setBookmarkedIds(list.map(item => `${item.college_code}_${item.branch_code}`));
      }
    } catch (e) {
      console.error('Error loading bookmarks:', e);
    }
  }, []);

  // Fetch filtered colleges
  const fetchFilteredColleges = async () => {
    setLoading(true);
    setError(null);
    try {
      const regionsStr = selectedRegions.join(',');
      const url = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/colleges?search=${encodeURIComponent(search)}&branch=${encodeURIComponent(branch)}&regions=${encodeURIComponent(regionsStr)}&cutoffRange=${encodeURIComponent(cutoffRange)}&category=${encodeURIComponent(category)}`;
      const response = await fetch(url);
      const resData = await response.json();
      if (resData.success) {
        setColleges(resData.data);
      } else {
        setError(resData.error || 'Failed to fetch colleges');
      }
    } catch (err) {
      setError('Could not connect to the API server. Ensure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters change (and reset display limit)
  useEffect(() => {
    setDisplayLimit(15);
    fetchFilteredColleges();
  }, [search, cutoffRange, branch, selectedRegions, category]);

  const handleRegionToggle = (region) => {
    setSelectedRegions(prev => {
      if (prev.includes(region)) {
        return prev.filter(r => r !== region);
      } else {
        return [...prev, region];
      }
    });
  };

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
          cutoff: college[category.toLowerCase()] || 0
        });
        setBookmarkedIds(prev => [...prev, itemId]);
      }
      localStorage.setItem('quotafinder_mylist', JSON.stringify(list));
    } catch (e) {
      console.error(e);
    }
  };

  // Match percentage helper
  const getMatchPercentage = (collegeCutoff) => {
    if (studentCutoff === null || !collegeCutoff) return null;
    const diff = studentCutoff - collegeCutoff;
    return Math.max(0, Math.min(100, Math.round(100 + (diff * 5))));
  };

  const displayedColleges = colleges.slice(0, displayLimit);

  return (
    <div className="min-h-screen pt-28 pb-16 bg-[#0a0a0a] w-full transition-smooth animate-fade-in">
      <div className="main-container max-w-5xl space-y-8">
        
        {/* Header Title Block */}
        <div className="space-y-1 text-left">
          <h1 className="text-[26px] font-bold text-white">Colleges Strategy Hub</h1>
          <p className="text-slate-400 text-sm">
            Inspect TNEA engineering institutions, compare historic cutoffs, and save bookmarks.
          </p>
        </div>

        {/* Filters and Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start text-left">
          
          {/* Filters Sidebar */}
          <div className="md:col-span-4 space-y-6 bg-white/5 p-5 border border-white/10 rounded-xl shadow-md select-none">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <SlidersHorizontal className="h-4.5 w-4.5 text-white" />
              <h2 className="font-bold text-[16px] text-white">Smart Filters</h2>
            </div>

            {/* Cutoff Range Buttons */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">By Cutoff Range ({category})</label>
              <div className="grid grid-cols-2 gap-2">
                {ranges.map((r, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCutoffRange(r.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border text-center transition-smooth cursor-pointer ${
                      cutoffRange === r.value
                        ? 'bg-white border-white text-[#0a0a0a]'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Branch Preset Selector */}
            <div className="space-y-2">
              <label htmlFor="branch-filter" className="block text-xs font-bold text-slate-400 uppercase tracking-wider">By Branch</label>
              <select
                id="branch-filter"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="form-select text-xs h-10 border-white/10 bg-white/5 text-white"
              >
                <option value="">All Branches</option>
                {branchesList.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Region Checkboxes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">By Region / District</label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {topRegions.map((region) => {
                  const isChecked = selectedRegions.includes(region);
                  return (
                    <label key={region} className="flex items-center space-x-2 text-slate-300 text-xs font-medium cursor-pointer py-0.5 hover:text-white">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleRegionToggle(region)}
                        className="rounded border-white/20 bg-white/5 text-white focus:ring-white h-3.5 w-3.5 cursor-pointer"
                      />
                      <span>{region}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Category Indicator */}
            <div className="p-3 bg-white/5 border border-white/10 rounded-lg text-[11px] text-slate-400 flex items-start gap-1.5 leading-normal">
              <Info className="h-4 w-4 text-white shrink-0 mt-0.5" />
              <span>
                Filters evaluate TNEA closing scores for category <strong>{category}</strong>. You can change this on the home page.
              </span>
            </div>

          </div>

          {/* Results Area */}
          <div className="md:col-span-8 space-y-5">
            
            {/* Relocated and Centered Search Bar */}
            <div className="relative flex items-center shadow-md rounded-lg overflow-hidden">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by college name, code, or branch description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input-number pl-12 h-11 text-xs bg-white/5 border-white/10 w-full"
              />
            </div>

            {/* Loading / Empty States */}
            {loading && (
              <div className="text-center py-16">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p className="text-slate-500 text-xs font-semibold">Querying database...</p>
              </div>
            )}

            {error && (
              <div className="error-alert-box flex items-center gap-2">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {!loading && !error && colleges.length === 0 && (
              <div className="bg-white/5 border border-white/10 rounded-xl p-8 text-center text-slate-400 text-sm">
                No colleges found matching these search criteria. Try loosening your filters.
              </div>
            )}

            {/* Cards List Grid */}
            {!loading && !error && colleges.length > 0 && (
              <div className="space-y-4">
                <div className="flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider px-1">
                  <span>Results</span>
                  <span>Showing {displayedColleges.length} of {colleges.length} matches</span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {displayedColleges.map((college, idx) => {
                    const itemId = `${college.college_code}_${college.branch_code}`;
                    const isSaved = bookmarkedIds.includes(itemId);
                    const val2025 = college[category.toLowerCase()];
                    const val2024 = college[`${category.toLowerCase()}_2024`];
                    
                    const matchPercent = getMatchPercentage(val2025);
                    const diffText = val2024 && val2025 ? (val2025 - val2024).toFixed(1) : null;
                    const isDiffUp = diffText && parseFloat(diffText) > 0;
                    
                    return (
                      <div 
                        key={idx} 
                        className="feature-card-micro border-white/10 rounded-xl p-5 flex flex-col justify-between shadow-sm hover:shadow-md transition-smooth relative overflow-hidden"
                      >
                        {/* Top corner Match Badge */}
                        {matchPercent !== null && (
                          <div className={`absolute top-4 right-4 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            matchPercent >= 80 
                              ? 'bg-white/15 border-white/20 text-white' 
                              : (matchPercent >= 40 ? 'bg-white/10 border-white/15 text-slate-200' : 'bg-white/5 border-white/10 text-slate-400')
                          }`}>
                            Match: {matchPercent}%
                          </div>
                        )}

                        <div className="space-y-2 pr-20">
                          {/* Code & Region */}
                          <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1 select-none">
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Code {college.college_code} • {college.district}</span>
                          </div>

                          {/* College Name */}
                          <h3 className="font-bold text-[15px] text-white leading-snug line-clamp-2">
                            {college.college_name}
                          </h3>

                          {/* Branch Name */}
                          <p className="text-xs text-slate-400 font-semibold">
                            {college.branch_name} ({college.branch_code})
                          </p>
                        </div>

                        {/* Cutoffs Comparison Footer */}
                        <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap gap-4 items-center justify-between">
                          <div className="flex gap-6 text-xs select-none">
                            <div>
                              <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">2025 Cutoff</span>
                              <strong className="text-[14px] text-white font-bold">{val2025 ? val2025.toFixed(1) : '—'}</strong>
                            </div>
                            <div>
                              <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">2024 Cutoff</span>
                              <strong className="text-[14px] text-white font-bold">{val2024 ? val2024.toFixed(1) : '—'}</strong>
                            </div>
                            
                            {diffText && (
                              <div>
                                <span className="block text-slate-500 font-bold uppercase tracking-wider text-[9px]">Change</span>
                                <span className={`text-[12px] font-bold ${isDiffUp ? 'text-white/90' : 'text-white/40'}`}>
                                  {isDiffUp ? `▲ +${diffText}` : `▼ ${diffText}`}
                                </span>
                              </div>
                            )}
                          </div>

                          <button
                            onClick={() => handleBookmarkToggle(college)}
                            className={`px-4 py-2 rounded-lg border text-xs font-bold transition-smooth cursor-pointer flex items-center gap-1.5 ${
                              isSaved
                                ? 'bg-white/15 border-white/20 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                            {isSaved ? 'Saved Choice' : 'Save to List'}
                          </button>
                        </div>

                      </div>
                    );
                  })}
                </div>

                {/* Frontend Load More Pagination */}
                {colleges.length > displayLimit && (
                  <div className="flex justify-center pt-6 pb-4 select-none">
                    <button
                      onClick={() => setDisplayLimit(prev => prev + 15)}
                      className="app-button px-8 py-2.5 text-xs font-bold bg-white hover:bg-slate-100 text-[#0a0a0a] border-white transition-smooth shadow-sm"
                    >
                      Load More Colleges
                    </button>
                  </div>
                )}

              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
