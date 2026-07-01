import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Shield, Zap, TrendingUp, Calculator, Flame } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  
  // Cutoff Calculator State
  const [marks, setMarks] = useState({ maths: '', physics: '', chemistry: '' });
  const [showFeatures, setShowFeatures] = useState(false);
  const [category, setCategory] = useState('OC');
  const [preferredBranch, setPreferredBranch] = useState('');

  // Load cached marks from localStorage on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem('quotafinder_cached_marks');
      if (cached) {
        setMarks(JSON.parse(cached));
      }
      const cachedCat = localStorage.getItem('quotafinder_category');
      if (cachedCat) {
        setCategory(cachedCat);
      }
      const cachedBranch = localStorage.getItem('quotafinder_preferred_branch');
      if (cachedBranch) {
        setPreferredBranch(cachedBranch);
      }
    } catch (e) {
      console.error('Error loading cached marks:', e);
    }
  }, []);

  // Lazy load feature cards after page paint
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFeatures(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let cleanValue = value;
    if (value !== '') {
      cleanValue = Math.min(100, Math.max(0, parseFloat(value) || 0));
    }
    const nextMarks = { ...marks, [name]: cleanValue };
    setMarks(nextMarks);
    
    // Cache calculation in localStorage
    try {
      localStorage.setItem('quotafinder_cached_marks', JSON.stringify(nextMarks));
    } catch (err) {
      console.error(err);
    }
  };

  // Live cutoff calculation helper
  const getLiveCutoff = () => {
    const m = parseFloat(marks.maths) || 0;
    const p = parseFloat(marks.physics) || 0;
    const c = parseFloat(marks.chemistry) || 0;
    return (m + p / 2 + c / 2).toFixed(2);
  };

  const hasEnteredAnyMark = marks.maths !== '' || marks.physics !== '' || marks.chemistry !== '';

  const handleSearchClick = (mVal, pVal, cVal) => {
    const nextMarks = { maths: mVal, physics: pVal, chemistry: cVal };
    setMarks(nextMarks);
    try {
      localStorage.setItem('quotafinder_cached_marks', JSON.stringify(nextMarks));
    } catch (err) {
      console.error(err);
    }
  };

  const handlePredictRedirect = (e) => {
    e.preventDefault();
    const m = marks.maths || '0';
    const p = marks.physics || '0';
    const c = marks.chemistry || '0';
    navigate(`/predict?maths=${m}&physics=${p}&chemistry=${c}&category=${category}`);
  };

  const recentRanges = [
    { label: '195-200 (CEG / MIT)', maths: 99, physics: 98, chemistry: 96 },
    { label: '190+ (Top Tier)', maths: 95, physics: 95, chemistry: 95 },
    { label: '180-185 (Target Colleges)', maths: 92, physics: 90, chemistry: 88 },
    { label: '170+ (Government Colleges)', maths: 87, physics: 84, chemistry: 82 }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] pt-28 pb-16 px-4 md:px-8 w-full transition-smooth animate-fade-in">
      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* Hero Grid Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
          
          {/* Left Column: Info & Copy */}
          <div className="lg:col-span-7 space-y-6 text-left animate-fade-in">
            
            {/* Tagline Badge */}
            <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-[12px] font-semibold text-white/90">
              <Zap className="h-3.5 w-3.5 fill-white text-white" />
              <span>TNEA Admissions Predictor & Analytics</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-[36px] md:text-[44px] font-bold text-white leading-[1.15] tracking-tight">
              Plan Your Engineering Journey in <span className="text-white relative border-b-2 border-white/55 pb-1">Tamil Nadu</span>
            </h1>

            {/* Description */}
            <p className="text-[15px] leading-[1.6] text-slate-400 max-w-xl">
              Predict matching engineering colleges dynamically based on your board marks, explore multi-year trends, and build your personalized choice list.
            </p>

            {/* Credibility Stats Bar */}
            <div className="py-4 border-y border-white/10 flex flex-wrap gap-6 items-center justify-between max-w-lg select-none">
              <div>
                <div className="text-[20px] font-bold text-white">500+</div>
                <div className="text-[12px] text-slate-500 font-medium uppercase tracking-wider">Colleges Tracked</div>
              </div>
              <div className="h-8 w-px bg-white/10 hidden sm:block"></div>
              <div>
                <div className="text-[20px] font-bold text-white">2000+</div>
                <div className="text-[12px] text-slate-500 font-medium uppercase tracking-wider">Cutoffs Listed</div>
              </div>
              <div className="h-8 w-px bg-white/10 hidden sm:block"></div>
              <div>
                <div className="text-[20px] font-bold text-white">100%</div>
                <div className="text-[12px] text-slate-500 font-medium uppercase tracking-wider">Official Data</div>
              </div>
            </div>

            {/* Recent Searches / Cutoff Ranges */}
            <div className="space-y-2">
              <span className="text-[12px] font-semibold text-slate-500 flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-white shrink-0" />
                Quick Cutoff Benchmarks:
              </span>
              <div className="flex flex-wrap gap-2">
                {recentRanges.map((range, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearchClick(range.maths, range.physics, range.chemistry)}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-slate-300 hover:text-white transition-smooth cursor-pointer"
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Column: Hero Calculator Card */}
          <div className="lg:col-span-5 relative w-full">
            <div className="app-card border-white/15 shadow-xl p-6 relative overflow-hidden bg-white/5 backdrop-blur-md z-10 transition-smooth">
              
              {/* Card Title */}
              <div className="flex items-center gap-2 mb-6">
                <Calculator className="h-5 w-5 text-white" />
                <h2 className="text-[18px] font-semibold text-white">Cutoff Calculator Preview</h2>
              </div>

              {/* Calculator Form */}
              <form onSubmit={handlePredictRedirect} className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="hero-maths" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Maths</label>
                    <input
                      id="hero-maths"
                      type="number"
                      name="maths"
                      value={marks.maths}
                      onChange={handleInputChange}
                      placeholder="100"
                      min="0"
                      max="100"
                      step="any"
                      className="form-input-number text-center font-bold text-white bg-white/5 border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-physics" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Physics</label>
                    <input
                      id="hero-physics"
                      type="number"
                      name="physics"
                      value={marks.physics}
                      onChange={handleInputChange}
                      placeholder="100"
                      min="0"
                      max="100"
                      step="any"
                      className="form-input-number text-center font-bold text-white bg-white/5 border-white/10"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="hero-chemistry" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Chemistry</label>
                    <input
                      id="hero-chemistry"
                      type="number"
                      name="chemistry"
                      value={marks.chemistry}
                      onChange={handleInputChange}
                      placeholder="100"
                      min="0"
                      max="100"
                      step="any"
                      className="form-input-number text-center font-bold text-white bg-white/5 border-white/10"
                      required
                    />
                  </div>
                </div>

                {/* Branch and Category Row */}
                <div className="grid grid-cols-2 gap-3 select-none">
                  <div>
                    <label htmlFor="hero-category" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                    <select
                      id="hero-category"
                      value={category}
                      onChange={(e) => {
                        setCategory(e.target.value);
                        localStorage.setItem('quotafinder_category', e.target.value);
                      }}
                      className="form-select text-xs h-10 cursor-pointer border-white/10 bg-white/5 text-white"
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
                  
                  <div>
                    <label htmlFor="hero-branch" className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pref. Branch</label>
                    <select
                      id="hero-branch"
                      value={preferredBranch}
                      onChange={(e) => {
                        setPreferredBranch(e.target.value);
                        localStorage.setItem('quotafinder_preferred_branch', e.target.value);
                      }}
                      className="form-select text-xs h-10 cursor-pointer border-white/10 bg-white/5 text-white"
                    >
                      <option value="">All Branches</option>
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="EEE">EEE</option>
                      <option value="IT">IT</option>
                      <option value="MECH">MECH</option>
                      <option value="CIVIL">CIVIL</option>
                      <option value="AIDS">AIDS</option>
                    </select>
                  </div>
                </div>

                {/* Calculation Visualizer */}
                <div className="p-4 bg-white/5 border border-white/10 rounded-lg flex flex-col items-center justify-center min-h-[90px] relative transition-smooth">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                    TNEA Formula: Maths + (Physics + Chemistry)/2
                  </span>
                  
                  {hasEnteredAnyMark ? (
                    <div className="text-center animate-fade-in">
                      <div className="text-[32px] font-bold text-white leading-tight">
                        {getLiveCutoff()}
                      </div>
                      <span className="text-[11px] font-medium text-slate-500">Calculated Cutoff</span>
                    </div>
                  ) : (
                    <span className="text-[13px] text-slate-500 italic text-center px-4">
                      Enter your subject marks to calculate cutoff instantly
                    </span>
                  )}
                </div>

                {/* Submit Predictions CTA */}
                <button
                  type="submit"
                  className="app-button w-full cursor-pointer font-bold text-sm bg-white hover:bg-slate-100 text-[#0a0a0a] border-white py-3 rounded-lg flex items-center justify-center gap-1.5 transition-smooth pulse-interactive shadow-sm"
                >
                  Check Matching Colleges
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
            
            {/* Background WebP Illustration Decorator */}
            <div className="absolute -top-12 -right-12 w-64 h-64 opacity-5 pointer-events-none select-none z-0 filter invert">
              <img 
                src="/hero_illustration.webp" 
                alt="Engineering illustration decorator"
                className="w-full h-full object-contain"
                loading="eager"
              />
            </div>
          </div>

        </div>

        {/* Section Divider */}
        <hr className="border-white/10" />

        {/* Features Section */}
        <div className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-[24px] font-semibold text-white">Explore TNEA Tools</h2>
            <p className="text-slate-500 text-[14px] max-w-xl mx-auto">
              Strategic utilities designed to help you construct the perfect college choice list.
            </p>
          </div>

          <div className="min-h-[180px] relative">
            {showFeatures ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
                
                {/* Feature Card 1 */}
                <div 
                  onClick={() => navigate('/predict')}
                  className="feature-card-micro cursor-pointer"
                >
                  <div className="feature-icon-container">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="feature-title">Smart Cutoff Predictor</h3>
                  <p className="feature-desc">
                    Find engineering colleges and dynamic branch paths matching your TNEA cutoff mark.
                  </p>
                </div>

                {/* Feature Card 2 */}
                <div 
                  onClick={() => navigate('/strategy-guide')}
                  className="feature-card-micro cursor-pointer"
                >
                  <div className="feature-icon-container">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <h3 className="feature-title">Counseling Strategy</h3>
                  <p className="feature-desc">
                    Review customized recommendations on ambitious choice ratios and counseling timelines.
                  </p>
                </div>

                {/* Feature Card 3 */}
                <div 
                  onClick={() => navigate('/colleges')}
                  className="feature-card-micro cursor-pointer"
                >
                  <div className="feature-icon-container">
                    <Shield className="h-5 w-5" />
                  </div>
                  <h3 className="feature-title">Explore Colleges</h3>
                  <p className="feature-desc">
                    Browse all engineering options, dynamic branch lines, and compare cutoffs side-by-side.
                  </p>
                </div>

              </div>
            ) : (
              <div className="flex items-center justify-center h-44 text-slate-500 italic">
                Loading features...
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
