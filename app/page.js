"use client";

import { useState, useEffect } from "react";

function formatURL(raw) {
  const trimmed = raw.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isValidURL(url) {
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

async function checkWebsite(url) {
  try {
    const res = await fetch(`/api/check?url=${encodeURIComponent(url)}`);
    const data = await res.json();
    return data.exists === true;
  } catch {
    return false;
  }
}

async function callRoastAPI(url, type) {
  const res = await fetch("/api/roast", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, type }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || "API error.");
  return data.text;
}

function parseInsights(text) {
  if (!text) return null;
  
  const lines = text.split('\n');
  let currentSection = '';
  const sections = {
    insight: [],
    fix: [],
    idea: []
  };
  
  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    
    if (trimmed.includes('🧠') || trimmed.toLowerCase().includes('insight:')) {
      currentSection = 'insight';
      continue;
    } else if (trimmed.includes('🛠') || trimmed.toLowerCase().includes('fix:')) {
      currentSection = 'fix';
      continue;
    } else if (trimmed.includes('💡') || trimmed.toLowerCase().includes('idea:')) {
      currentSection = 'idea';
      continue;
    }
    
    if (currentSection) {
      const cleanLine = trimmed.replace(/^\*\*.*?\*\*\s*/g, '').trim();
      sections[currentSection].push(cleanLine);
    }
  }
  
  const insight = sections.insight.join(' ');
  const fix = sections.fix.join(' ');
  const idea = sections.idea.join(' ');
  
  if (!insight && !fix && !idea) {
    return { fallback: text };
  }
  
  return { insight, fix, idea };
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [skyState, setSkyState] = useState("idle");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState("");

  const [roastText, setRoastText] = useState("");
  const [insightsText, setInsightsText] = useState("");
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [declinedInsights, setDeclinedInsights] = useState(false);

  // Tracks the formatted URL so the insights call uses the same one
  const [submittedURL, setSubmittedURL] = useState("");
  const [loadingMessage, setLoadingMessage] = useState("Analyzing website design...");

  useEffect(() => {
    if (!isLoading) return;
    const messages = [
      "Scanning landing page structure...",
      "Evaluating typography hierarchy...",
      "Checking for 2005-era gradient abuse...",
      "Sighing at generic hero images...",
      "Critiquing color contrast ratios...",
      "Locating spacer GIFs and absolute positions...",
      "Measuring amount of stock photography...",
      "Consulting the design gods...",
      "Formulating a brutal response..."
    ];
    let index = 0;
    setLoadingMessage(messages[0]);
    const interval = setInterval(() => {
      index = (index + 1) % messages.length;
      setLoadingMessage(messages[index]);
    }, 1800);
    return () => clearInterval(interval);
  }, [isLoading]);

  function resetResponse() {
    setRoastText("");
    setInsightsText("");
    setDeclinedInsights(false);
    setSkyState("idle");
    setSubmittedURL("");
  }

  function handleInputChange(e) {
    setUrl(e.target.value);
    if (errorText) setErrorText("");
    if (roastText) resetResponse();
  }

  async function handleSubmit() {
    setErrorText("");
    resetResponse();

    if (!url.trim()) {
      setErrorText("At least give me a URL to work with.");
      return;
    }

    if (!url.trim().includes(".")) {
      setErrorText("That's not even a domain… try again.");
      return;
    }

    const formattedURL = formatURL(url);

    if (!isValidURL(formattedURL)) {
      setErrorText("That doesn't look like a real URL.");
      return;
    }

    setIsLoading(true);
    setSkyState("thinking");

    const exists = await checkWebsite(formattedURL);
    if (!exists) {
      setErrorText("That site doesn't exist… even I can't roast ghosts.");
      setSkyState("idle");
      setIsLoading(false);
      return;
    }

    try {
      const text = await callRoastAPI(formattedURL, "roast");
      setRoastText(text);
      setSubmittedURL(formattedURL);
      setSkyState("roast");
    } catch {
      setSkyState("idle");
      setErrorText("Something went sideways on my end. Try again in a sec.");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleInsightsYes() {
    setInsightsLoading(true);
    try {
      const text = await callRoastAPI(submittedURL, "insights");
      setInsightsText(text);
      setSkyState("excited");
    } catch {
      setInsightsText("Couldn't load insights. Even SKY has bad days.");
    } finally {
      setInsightsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-mesh text-white flex items-center justify-center p-4 md:p-12 relative overflow-hidden">
      {/* Dynamic ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -z-10 pointer-events-none" />

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-16 max-w-6xl w-full">
        
        {/* Left column: Animated Sky Character */}
        <div className="flex flex-col items-center justify-center md:w-[380px] select-none">
          <div className="animate-float relative">
            <img
              src={`/sky/sky-${skyState}.png`}
              width="360"
              alt="Sky Character"
              className="transition-all duration-500 ease-in-out drop-shadow-[0_15px_30px_rgba(115,103,240,0.2)]"
            />
            {/* Shadow below character */}
            <div className="w-[80%] h-4 bg-black/45 rounded-full blur-md mx-auto mt-4" />
          </div>
        </div>

        {/* Right column: Floating Window (Card) */}
        <div className="w-full max-w-2xl bg-[#0f0f11]/85 backdrop-blur-xl border border-white/10 rounded-[40px] glow-card p-6 md:p-10 flex flex-col justify-between min-h-[580px] relative transition-all duration-300">
          
          {/* Top Header inside Card */}
          <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
            <div className="flex items-center gap-3">
              <img src="/sky/sky-logo.svg" alt="SKY" className="h-8 md:h-10 w-auto" />
            </div>
            
            {skyState !== "idle" && (
              <button
                onClick={resetResponse}
                className="text-gray-400 hover:text-white transition-colors duration-200 text-xs md:text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/5"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
                </svg>
                Back
              </button>
            )}
          </div>

          {/* Core Interactive Body */}
          <div className="flex-1 flex flex-col justify-center">
            {skyState === "idle" && (
              <div className="animate-fade-in flex flex-col items-center text-center">
                <div className="mb-4 inline-flex items-center gap-2 border border-purple-500/20 bg-purple-500/5 rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider text-purple-300 uppercase">
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
                  AI-POWERED CRITIC
                </div>

                <h1 className="text-5xl md:text-6xl font-black mb-1 bg-gradient-to-r from-white via-gray-200 to-purple-400 bg-clip-text text-transparent">
                  SKY
                </h1>
                <p className="text-gray-400 text-lg font-medium mb-6">The Website Critic</p>

                <div className="relative mb-6 max-w-lg bg-white/5 border border-white/10 rounded-2xl p-4 italic text-gray-300">
                  <span className="absolute -top-3 left-4 text-3xl text-purple-500 font-serif leading-none">“</span>
                  <p className="px-2 text-sm md:text-base">Hey. I&apos;m SKY. I review websites and hurt feelings professionally.</p>
                  <span className="absolute -bottom-6 right-4 text-3xl text-purple-500 font-serif leading-none">”</span>
                </div>

                <p className="text-gray-400 text-xs md:text-sm mb-6">
                  Drop a website URL below and get a brutally honest design review.
                </p>

                {/* Input form */}
                <div className="w-full max-w-xl bg-black/40 border border-white/10 focus-within:border-purple-500/50 rounded-2xl p-1.5 flex items-center shadow-inner transition-all duration-200">
                  <input
                    type="url"
                    value={url}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === "Enter" && !isLoading && handleSubmit()}
                    placeholder="https://yourwebsite.com"
                    disabled={isLoading}
                    className="flex-1 bg-transparent px-4 py-3 text-sm md:text-base outline-none text-gray-200 placeholder:text-gray-600 disabled:opacity-50"
                  />

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-5 py-3 text-sm font-bold text-white transition-all duration-200 rounded-xl bg-[#7367F0] hover:bg-[#5E50EE] glow-primary disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    Roast My Website
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                    </svg>
                  </button>
                </div>

                {errorText && (
                  <p className="mt-4 text-red-400 text-xs md:text-sm font-medium border border-red-500/20 bg-red-500/5 px-4 py-2 rounded-lg">{errorText}</p>
                )}
              </div>
            )}

            {skyState === "thinking" && (
              <div className="animate-fade-in flex flex-col items-center justify-center py-10 text-center">
                {/* Loader animation */}
                <div className="relative w-24 h-24 mb-8">
                  <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 border-t-purple-500 animate-spin" />
                  <div className="absolute inset-2 rounded-full border-4 border-indigo-500/10 border-b-indigo-400 animate-spin [animation-duration:1.5s] [animation-direction:reverse]" />
                  <div className="absolute inset-4 bg-purple-600/10 rounded-full blur-sm flex items-center justify-center">
                    <span className="text-xl">🔥</span>
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2">SKY is analyzing...</h3>
                <p className="text-purple-300 font-medium text-sm animate-pulse min-h-[20px] max-w-sm px-4">
                  {loadingMessage}
                </p>
              </div>
            )}

            {(skyState === "roast" || skyState === "excited") && (
              <div className="animate-fade-in flex flex-col h-[420px] justify-between">
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-5">
                  
                  {/* Roast Content */}
                  {roastText && (
                    <div className="bg-purple-950/20 border border-purple-500/15 rounded-2xl p-5 relative overflow-hidden">
                      <div className="absolute -right-6 -bottom-6 text-7xl opacity-5 pointer-events-none select-none">🔥</div>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">🔥</span>
                        <h4 className="text-xs font-black uppercase tracking-widest text-purple-400">SKY&apos;s Verdict</h4>
                      </div>
                      <p className="text-gray-200 text-sm md:text-base leading-relaxed whitespace-pre-line font-medium">
                        {roastText}
                      </p>
                    </div>
                  )}

                  {/* Insights Loader */}
                  {insightsLoading && (
                    <div className="bg-indigo-950/20 border border-indigo-500/15 rounded-2xl p-5 flex items-center gap-4">
                      <div className="w-5 h-5 rounded-full border-2 border-indigo-400/20 border-t-indigo-400 animate-spin" />
                      <p className="text-indigo-300 text-sm font-medium">SKY is digging deeper for insights...</p>
                    </div>
                  )}

                  {/* Insights Cards */}
                  {insightsText && (
                    <div className="space-y-4">
                      {(() => {
                        const parsed = parseInsights(insightsText);
                        if (!parsed) return null;
                        if (parsed.fallback) {
                          return (
                            <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-5">
                              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                                {parsed.fallback}
                              </p>
                            </div>
                          );
                        }
                        return (
                          <>
                            {parsed.insight && (
                              <div className="bg-indigo-950/20 border border-indigo-500/15 rounded-2xl p-5 transition-all duration-300 hover:border-indigo-500/30">
                                <div className="flex items-center gap-2.5 mb-2.5">
                                  <span className="text-lg">🧠</span>
                                  <h4 className="text-xs font-black uppercase tracking-widest text-indigo-400">Design Insight</h4>
                                </div>
                                <p className="text-gray-200 text-sm leading-relaxed">{parsed.insight}</p>
                              </div>
                            )}

                            {parsed.fix && (
                              <div className="bg-emerald-950/20 border border-emerald-500/15 rounded-2xl p-5 transition-all duration-300 hover:border-emerald-500/30">
                                <div className="flex items-center gap-2.5 mb-2.5">
                                  <span className="text-lg">🛠</span>
                                  <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400">Actionable Fix</h4>
                                </div>
                                <p className="text-gray-200 text-sm leading-relaxed">{parsed.fix}</p>
                              </div>
                            )}

                            {parsed.idea && (
                              <div className="bg-amber-950/20 border border-amber-500/15 rounded-2xl p-5 transition-all duration-300 hover:border-amber-500/30">
                                <div className="flex items-center gap-2.5 mb-2.5">
                                  <span className="text-lg">💡</span>
                                  <h4 className="text-xs font-black uppercase tracking-widest text-amber-400">Bold Idea</h4>
                                </div>
                                <p className="text-gray-200 text-sm leading-relaxed">{parsed.idea}</p>
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Bottom Interactive Panel */}
                <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between gap-4">
                  {roastText && !insightsText && !declinedInsights && !insightsLoading ? (
                    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                      <p className="text-gray-300 text-xs md:text-sm font-semibold pl-2">
                        Want the insights and actionable advice too?
                      </p>
                      <div className="flex gap-2 w-full sm:w-auto">
                        <button
                          onClick={handleInsightsYes}
                          className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl bg-[#7367F0] hover:bg-[#5E50EE] text-white transition-all duration-200"
                        >
                          Yes, give it to me
                        </button>
                        <button
                          onClick={() => setDeclinedInsights(true)}
                          className="flex-1 sm:flex-none px-4 py-2 text-xs font-bold rounded-xl border border-white/10 text-gray-400 hover:border-white/20 hover:text-gray-300 transition-all duration-200"
                        >
                          No, I&apos;m good
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={resetResponse}
                      className="w-full py-3 text-center font-bold text-xs md:text-sm text-gray-400 hover:text-white transition-colors duration-200 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5"
                    >
                      Roast Another Website
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Footer inside Card */}
          <div className="mt-6 border-t border-white/5 pt-4 text-center text-[10px] text-gray-600 font-medium">
            SKY has roasted thousands of websites. Yours could be next.
          </div>
        </div>

      </div>
    </main>
  );
}