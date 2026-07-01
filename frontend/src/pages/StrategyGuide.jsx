import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart2, ShieldCheck, Calendar, AlertTriangle } from 'lucide-react';

export default function StrategyGuide() {
  const navigate = useNavigate();
  const [cutoff, setCutoff] = useState(180);
  const [category, setCategory] = useState('OC');
  const [hasCutoff, setHasCutoff] = useState(false);

  useEffect(() => {
    try {
      const cached = localStorage.getItem('quotafinder_cached_marks');
      if (cached) {
        const parsed = JSON.parse(cached);
        const m = parseFloat(parsed.maths) || 0;
        const p = parseFloat(parsed.physics) || 0;
        const c = parseFloat(parsed.chemistry) || 0;
        setCutoff(m + p / 2 + c / 2);
        setHasCutoff(true);
      }
      const cachedCat = localStorage.getItem('quotafinder_category');
      if (cachedCat) {
        setCategory(cachedCat);
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  const ranges = [
    { label: '190-200', count: 12000, desc: 'High Competition - Top tier university branches', min: 190, max: 200 },
    { label: '180-190', count: 28000, desc: 'Mod-High Competition - Autonomous & reputed colleges', min: 180, max: 190 },
    { label: '160-180', count: 55000, desc: 'Moderate Competition - Reputed state colleges', min: 160, max: 180 },
    { label: '140-160', count: 75000, desc: 'Standard Competition - Regional colleges', min: 140, max: 160 },
    { label: '<140', count: 110000, desc: 'Low Competition - Affiliated campuses', min: 0, max: 140 }
  ];

  // Helper to check if user's score fits a range
  const isUserRange = (r) => {
    if (r.label === '<140') return cutoff < 140;
    return cutoff >= r.min && cutoff < r.max;
  };

  const getRoundRecommendation = () => {
    if (cutoff >= 190) {
      return {
        round: 'Round 1 (Starts July 15)',
        timeline: 'July 15 - July 20',
        priorities: 'CEG, MIT, PSG Tech, SSN. Focus on securing CSE/ECE/IT. Lock choices early as seats in these branches fill within the first 48 hours.',
        alert: 'Highly critical round. A single choice filing mistake can slide you down to general pools.'
      };
    } else if (cutoff >= 165) {
      return {
        round: 'Round 2 (Starts July 25)',
        timeline: 'July 25 - July 30',
        priorities: 'Top autonomous self-financing campuses (e.g. Coimbatore/Erode region autonomous colleges, Chennai tech parks). Lock 15-20 targets.',
        alert: 'Reputed branches like CSE/ECE in top autonomous colleges will close quickly in this round. Mix target and safe options.'
      };
    } else {
      return {
        round: 'Round 3 (Starts August 5)',
        timeline: 'August 5 - August 10',
        priorities: 'Lock in reputed district-level self-financing campuses. Prioritize branches over college brands if placements are your core goal.',
        alert: 'Almost all top-tier branches in metropolitan colleges will be filled. Target strong regional colleges.'
      };
    }
  };

  const advice = getRoundRecommendation();

  return (
    <div className="min-h-screen pt-28 pb-16 bg-[#0a0a0a] w-full transition-smooth animate-fade-in">
      <div className="main-container max-w-4xl space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-6 bg-white/5 border border-white/10 rounded-xl shadow-sm gap-4 text-left">
          <div className="space-y-1">
            <h1 className="text-[24px] font-bold text-white flex items-center gap-2">
              <BarChart2 className="h-5.5 w-5.5 text-white" />
              Your TNEA Strategy Guide
            </h1>
            <p className="text-slate-400 text-sm">
              Custom tactical guide compiled for cutoff: <span className="font-semibold text-slate-300">{cutoff.toFixed(2)} ({category})</span>
            </p>
          </div>
          
          {hasCutoff ? (
            <div className="bg-white/5 border border-white/10 px-6 py-2 rounded-xl text-center shrink-0">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Strategy</span>
              <span className="text-[22px] font-extrabold text-white leading-none">{cutoff.toFixed(2)}</span>
            </div>
          ) : (
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 border border-white/20 text-slate-300 bg-white/5 rounded-lg hover:border-white transition-smooth text-xs font-semibold cursor-pointer shrink-0"
            >
              Set Cutoff First
            </button>
          )}
        </div>

        {/* Section A: Competition Snapshot */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-md space-y-6 text-left">
          <div className="border-b border-white/10 pb-3 flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-white" />
            <h2 className="text-[18px] font-bold text-white">Section A: Competition Snapshot</h2>
          </div>
          
          <p className="text-xs text-slate-400 leading-relaxed">
            This snapshot shows the estimated count of students in each TNEA cutoff bracket annually. The highlighted bracket represents your competitive pool.
          </p>

          {/* Custom CSS Bar Chart */}
          <div className="space-y-4 pt-2">
            {ranges.map((r, idx) => {
              const active = isUserRange(r);
              const barWidth = Math.max(10, Math.round((r.count / 110000) * 100));
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      {r.label} Range {active && <span className="bg-white/15 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">You</span>}
                    </span>
                    <span>~{r.count.toLocaleString()} students</span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex-1 bg-white/5 rounded-full h-4 overflow-hidden border border-white/10">
                      <div 
                        className={`h-full rounded-full transition-smooth ${active ? 'bg-white' : 'bg-white/20'}`}
                        style={{ width: `${barWidth}%` }}
                      ></div>
                    </div>
                    <span className="text-[10px] text-slate-500 font-medium w-48 truncate hidden md:inline">{r.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section B: Safe vs Ambitious Choices */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-md space-y-6 text-left">
          <div className="border-b border-white/10 pb-3 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-white" />
            <h2 className="text-[18px] font-bold text-white">Section B: Choice List Strategy</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            {/* Visual breakdown percentages */}
            <div className="md:col-span-5 space-y-4">
              <h3 className="font-semibold text-sm text-slate-400 uppercase tracking-wider">Recommended Allocation</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Ambitious (20%)</span>
                  <span className="font-bold text-white">3 - 4 Choices</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-white/80" style={{ width: '20%' }}></div>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">Target Match (50%)</span>
                  <span className="font-bold text-slate-300">8 - 10 Choices</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-white/40" style={{ width: '50%' }}></div>
                </div>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-400">Safe Choices (30%)</span>
                  <span className="font-bold text-slate-400">5 - 6 Choices</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-white/15" style={{ width: '30%' }}></div>
                </div>
              </div>
            </div>

            {/* Strategy copy block */}
            <div className="md:col-span-7 p-4 bg-white/5 border border-white/10 rounded-xl space-y-3">
              <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-white animate-pulse-slow" />
                Risk Check Alert!
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                If you construct your TNEA choice list filled only with Ambitious (Reach) colleges, your chance of getting zero allocations is **85%**. 
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                Adding at least 5 **Safe choices** (colleges with cutoffs 5+ points below your score) reduces this risk to **0%**, guaranteeing you secure an allocation in the primary allotment phase.
              </p>
            </div>

          </div>
        </div>

        {/* Section C: Counseling Timeline */}
        <div className="bg-white/5 border border-white/10 rounded-xl p-6 shadow-md space-y-6 text-left">
          <div className="border-b border-white/10 pb-3 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-white" />
            <h2 className="text-[18px] font-bold text-white">Section C: Counseling Timeline</h2>
          </div>

          <div className="space-y-4">
            
            {/* Round info block */}
            <div className="p-4 bg-white/5 border border-white/10 rounded-xl space-y-2">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <span className="text-sm font-bold text-white">Your Assigned Window: {advice.round}</span>
                <span className="bg-white/15 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">{advice.timeline}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                Strategic Action: {advice.priorities}
              </p>
            </div>

            {/* General Timeline Sequence */}
            <div className="relative border-l border-white/10 ml-3 pl-6 space-y-6 pt-2">
              
              {/* Round 1 node */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0.5 rounded-full h-4 w-4 border-2 bg-[#0a0a0a] ${cutoff >= 190 ? 'border-white' : 'border-white/20'}`}></div>
                <div className="space-y-0.5 text-xs text-left">
                  <strong className="text-white">Round 1 (Cutoff 190 - 200)</strong>
                  <p className="text-slate-500">Choice locking window: July 15 - July 20</p>
                  <p className="text-slate-500 leading-normal">CEG Campus, MIT Campus, PSG Tech ECE/CSE/IT seats fill up completely.</p>
                </div>
              </div>

              {/* Round 2 node */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0.5 rounded-full h-4 w-4 border-2 bg-[#0a0a0a] ${(cutoff >= 165 && cutoff < 190) ? 'border-white' : 'border-white/20'}`}></div>
                <div className="space-y-0.5 text-xs text-left">
                  <strong className="text-white">Round 2 (Cutoff 165 - 190)</strong>
                  <p className="text-slate-500">Choice locking window: July 25 - July 30</p>
                  <p className="text-slate-500 leading-normal">Reputed autonomous self-financing CSE/ECE options fill out in Coimbatore and Chennai circles.</p>
                </div>
              </div>

              {/* Round 3 node */}
              <div className="relative">
                <div className={`absolute -left-[31px] top-0.5 rounded-full h-4 w-4 border-2 bg-[#0a0a0a] ${cutoff < 165 ? 'border-white' : 'border-white/20'}`}></div>
                <div className="space-y-0.5 text-xs text-left">
                  <strong className="text-white">Round 3 (Cutoff &lt; 165)</strong>
                  <p className="text-slate-500">Choice locking window: August 5 - August 10</p>
                  <p className="text-slate-500 leading-normal">All remaining seats in regional affiliated self-financing colleges are allocated.</p>
                </div>
              </div>

            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
