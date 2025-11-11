// import React, { useState, useCallback } from 'react';
// import toast from 'react-hot-toast';

// // --- Configuration Constants ---
// const TIME_IN_RANGE_TARGETS = {
//   low: 70,  // mg/dL
//   high: 180, // mg/dL
// };

// // --- Helper Functions for Calculations ---
// const calculateAverage = (data) => {
//   if (data.length === 0) return 0;
//   const sum = data.reduce((acc, entry) => acc + entry.sgv, 0);
//   return Math.round(sum / data.length);
// };

// const calculateTimeInRange = (data) => {
//   if (data.length === 0) return { inRange: 0, low: 0, high: 0 };
//   let inRangeCount = 0;
//   let lowCount = 0;
//   let highCount = 0;
//   data.forEach(entry => {
//     if (entry.sgv < TIME_IN_RANGE_TARGETS.low) {
//       lowCount++;
//     } else if (entry.sgv > TIME_IN_RANGE_TARGETS.high) {
//       highCount++;
//     } else {
//       inRangeCount++;
//     }
//   });
//   const total = data.length;
//   return {
//     inRange: Math.round((inRangeCount / total) * 100),
//     low: Math.round((lowCount / total) * 100),
//     high: Math.round((highCount / total) * 100),
//   };
// };

// const calculateGMI = (averageGlucose) => {
//   if (averageGlucose === 0) return "N/A";
//   // Formula: GMI(%) = 3.31 + 0.02392 × [mean glucose in mg/dL]
//   return (3.31 + 0.02392 * averageGlucose).toFixed(1) + "%";
// };

// const calculateStandardDeviation = (data, average) => {
//     if(data.length < 2) return 0;
//     const squaredDiffs = data.map(entry => Math.pow(entry.sgv - average, 2));
//     const avgSquaredDiff = squaredDiffs.reduce((sum, val) => sum + val, 0) / data.length;
//     return Math.round(Math.sqrt(avgSquaredDiff));
// }


// export default function Analysis({ apiEndpoint, apiSecret, setApiEndpoint, setApiSecret }) {
//   const [analysisData, setAnalysisData] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [days, setDays] = useState(7); // Default to 7 days of analysis

//     // --- HIGHLIGHT: Add state for Charting, File Upload, and Data Source Toggle ---
//   const [chartData, setChartData] = useState([]);
//   const [fileName, setFileName] = useState("");
//   const [dataSource, setDataSource] = useState('nightscout'); // Can be 'nightscout' or 'csv'

//   // --- HIGHLIGHT: Create a shared function to process any data source ---
//   const processData = (data) => {
//       // Sort data chronologically to ensure the chart is correct
//       const sortedData = data.sort((a, b) => a.date - b.date);
//       const average = calculateAverage(sortedData);
      
//       // Set the state for both the metric cards and the chart
//       setAnalysisData({
//           average,
//           tir: calculateTimeInRange(sortedData),
//           gmi: calculateGMI(average),
//           stdDev: calculateStandardDeviation(sortedData, average),
//       });
//       setChartData(sortedData);
//   }

//   // This function is now renamed and simplified
//   const runNightscoutAnalysis = useCallback(async () => {
//     if (!apiEndpoint || !apiSecret) {
//       toast.error("Please provide your Nightscout URL and API Secret.");
//       return;
//     }

//     setIsLoading(true);
//     setAnalysisData(null);
//     setChartData([]); // Clear previous chart data
//     // Fetch data for the selected number of days. Nightscout entries are every 5 mins.
//     // 1 day = 288 entries.
//     const count = days * 288;
//     const fetchUrl = `${apiEndpoint.replace(/\/$/, "")}/api/v1/entries.json?count=${count}`;

//     try {
//       const response = await fetch(fetchUrl, {
//         method: 'GET',
//         headers: { 'api-secret': apiSecret, 'Accept': 'application/json' },
//       });
//       if (!response.ok) throw new Error(`Failed to fetch data: ${response.statusText}`);
//       const data = await response.json();
//       if(data.length === 0) {
//         toast.error("No data found for the selected period.");
//         return;
//       }

//       // // --- Perform Calculations ---
//       // const average = calculateAverage(data);
//       // const tir = calculateTimeInRange(data);
//       // const gmi = calculateGMI(average);
//       // const stdDev = calculateStandardDeviation(data, average);

//       // setAnalysisData({ average, tir, gmi, stdDev, entryCount: data.length });
      
//       // --- HIGHLIGHT: Use the shared processData function ---
//       processData(data);
//       toast.success(`Analysis complete based on ${data.length} readings.`);

//     } catch (err) {
//       toast.error(err.message);
//     } finally {
//       setIsLoading(false);
//     }
//   }, [apiEndpoint, apiSecret, days]);

//    // --- HIGHLIGHT: Add logic for File Upload and Parsing ---
//   const handleFileDrop = (event) => {
//     event.preventDefault();
//     const file = event.dataTransfer.files[0];
//     if (file) processFile(file);
//   };

//   const handleFileSelect = (event) => {
//     const file = event.target.files[0];
//     if (file) processFile(file);
//   };

//   const processFile = (file) => {
//     if (file && file.type === "text/csv") {
//       setFileName(file.name);
//       setIsLoading(true); // Show loading feedback
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const parsedReadings = parseDexcomCSV(e.target.result);
//         if (parsedReadings.length > 0) {
//           toast.success(`${parsedReadings.length} readings parsed from ${file.name}`);
//           processData(parsedReadings); // Use the same shared processor
//         } else {
//           toast.error("Could not parse any valid readings from the file.");
//         }
//         setIsLoading(false);
//       };
//       reader.readAsText(file);
//     } else {
//       toast.error("Please select a valid CSV file.");
//     }
//   };
  
//   const parseDexcomCSV = (csvText) => {
//     const readings = [];
//     // Handle potential carriage returns (\r) in CSV files
//     const lines = csvText.replace(/\r/g, "").split('\n').slice(2);
//     for (const line of lines) {
//       const parts = line.split(',');
//       if (parts.length >= 3) {
//         const timestamp = new Date(parts[1]);
//         const sgv = parseInt(parts[2], 10);
//         if (!isNaN(timestamp.getTime()) && !isNaN(sgv)) {
//           // Ensure data format matches what the chart and metrics expect
//           readings.push({ sgv, date: timestamp.getTime() });
//         }
//       }
//     }
//     return readings;
//   };

//   return (
//     <div>
//       <div className="glass-card rounded-2xl p-6 mb-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//         {/* --- HIGHLIGHT: Add a toggle to switch between data sources --- */}
//         <div className="flex justify-between items-center mb-4">
//             <h2 className="text-2xl font-semibold text-cyan-600 dark:text-cyan-400">Health Analysis</h2>
//             <div className="flex p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
//                 <button onClick={() => setDataSource('nightscout')} className={`px-3 py-1 text-sm font-semibold rounded-md transition ${dataSource === 'nightscout' ? 'bg-white dark:bg-gray-900 text-cyan-600' : 'text-gray-600 dark:text-gray-300'}`}>Nightscout</button>
//                 <button onClick={() => setDataSource('csv')} className={`px-3 py-1 text-sm font-semibold rounded-md transition ${dataSource === 'csv' ? 'bg-white dark:bg-gray-900 text-cyan-600' : 'text-gray-600 dark:text-gray-300'}`}>CSV File</button>
//             </div>
//         </div>

//         {/* --- HIGHLIGHT: Conditionally render the correct input UI --- */}
//         {dataSource === 'nightscout' ? (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//               <input className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white" placeholder="Nightscout URL" value={apiEndpoint} onChange={(e) => setApiEndpoint(e.target.value)} />
//               <input type="password" className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white" placeholder="Nightscout API Secret" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} />
//               <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white">
//                 <option value={7}>Last 7 Days</option><option value={14}>Last 14 Days</option><option value={30}>Last 30 Days</option><option value={90}>Last 90 Days</option>
//               </select>
//             </div>
//             <button onClick={runNightscoutAnalysis} disabled={isLoading} className="mt-4 w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500">{isLoading ? 'Analyzing...' : `Analyze Last ${days} Days`}</button>
//           </>
//         ) : (
//           <label htmlFor="csv-upload" className="cursor-pointer">
//             <div className="border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg p-8 text-center text-gray-500 dark:text-gray-400 hover:bg-gray-500/10 transition" onDragOver={(e) => e.preventDefault()} onDrop={handleFileDrop}>
//               <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
//               <p className="mt-2 font-semibold">{fileName || "Drag & drop your CSV file here"}</p>
//               <p className="text-xs mt-1">or click to select</p>
//             </div>
//             <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
//           </label>
//         )}
//       </div>

//       {/* The result section is now a single block for better conditional rendering */}
//       {analysisData ? (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
//                 <MetricCard title="Average Glucose" value={analysisData.average} unit="mg/dL" />
//                 <MetricCard title="Time in Range" value={analysisData.tir.inRange} unit="%" />
//                 <MetricCard title="Std. Deviation" value={analysisData.stdDev} unit="mg/dL" />
//                 <MetricCard title="GMI (Est. A1c)" value={analysisData.gmi} unit="" />
//             </div>
            
//             {/* --- HIGHLIGHT: The Glucose Chart will now be displayed here --- */}
//             <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//                 <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Glucose Trend</h3>
//                 <GlucoseChart data={chartData} />
//             </div>
//           </>
//       ) : (
//           <div className="col-span-full text-center p-8 text-gray-500">
//             {isLoading ? 'Fetching and analyzing data...' : 'Select a data source and begin analysis to see your health summary.'}
//           </div>
//       )}

//       <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700 mt-6">
//         <h3 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Model Explainability</h3>
//         <div className="mt-3 text-sm text-gray-500">Feature importance, SHAP, etc. (plug your model outputs)</div>
//       </div>
//     </div>
//   );
// }

// // A reusable component for displaying a metric card
// const MetricCard = ({ title, value, unit }) => {
//   return (
//     <div className="glass-card rounded-2xl p-6 text-center shadow-lg bg-white/50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
//       <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">{title}</h4>
//       <p className="text-4xl font-bold text-cyan-600 dark:text-cyan-300 mt-2">
//         {value}
//         <span className="text-2xl text-gray-500 dark:text-gray-400 ml-1">{unit}</span>
//       </p>
//     </div>
//   )
// }

// // --- HIGHLIGHT: A new, robust component for the chart ---
// const GlucoseChart = ({ data }) => {
//     // This check prevents the app from crashing if the Recharts script hasn't loaded.
//     if (!window.Recharts) {
//         return <div className="flex items-center justify-center h-[300px] text-red-500">Charting library is loading or failed to load. Please refresh.</div>;
//     }
    
//     // Destructuring is now safely inside the component.
//     const { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } = window.Recharts;

//     const formatXAxis = (tickItem) => new Date(tickItem).toLocaleDateString([], { month: 'short', day: 'numeric' });

//     return (
//         <div style={{ width: '100%', height: 300 }}>
//             <ResponsiveContainer>
//                 <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
//                     <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
//                     <XAxis dataKey="date" tickFormatter={formatXAxis} stroke="rgb(107 114 128)" />
//                     <YAxis stroke="rgb(107 114 128)" domain={[40, 400]} />
//                     <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(4px)', border: '1px solid rgba(209, 213, 219, 0.5)', borderRadius: '0.75rem' }}/>
//                     <Legend />
//                     <ReferenceArea y1={TIME_IN_RANGE_TARGETS.high} y2={400} fill="#fecaca" strokeOpacity={0.5} />
//                     <ReferenceArea y1={TIME_IN_RANGE_TARGETS.low} y2={TIME_IN_RANGE_TARGETS.high} fill="#dcfce7" strokeOpacity={0.5} />
//                     <ReferenceArea y1={0} y2={TIME_IN_RANGE_TARGETS.low} fill="#fef9c3" strokeOpacity={0.5} />
//                     <Line type="monotone" dataKey="sgv" name="Glucose" stroke="#0891b2" strokeWidth={2} dot={false} />
//                 </LineChart>
//             </ResponsiveContainer>
//         </div>
//     );
// };

import React, { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
// --- HIGHLIGHT: Import the chart components ---
// This is necessary for the graph to render.
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceArea } from 'recharts';


// --- Configuration Constants & Helper functions (unchanged) ---
const TIME_IN_RANGE_TARGETS = { low: 70, high: 180 };
const calculateAverage = (data) => { if (data.length === 0) return 0; const sum = data.reduce((acc, entry) => acc + entry.sgv, 0); return Math.round(sum / data.length); };
const calculateTimeInRange = (data) => { if (data.length === 0) return { inRange: 0, low: 0, high: 0 }; let i=0, l=0, h=0; data.forEach(e => { if(e.sgv < TIME_IN_RANGE_TARGETS.low) l++; else if(e.sgv > TIME_IN_RANGE_TARGETS.high) h++; else i++; }); const t = data.length; return { inRange: Math.round((i/t)*100), low: Math.round((l/t)*100), high: Math.round((h/t)*100) }; };
const calculateGMI = (avg) => { if (avg === 0) return "N/A"; return (3.31 + 0.02392 * avg).toFixed(1) + "%"; };
const calculateStandardDeviation = (data, avg) => { if(data.length < 2) return 0; const sqDiffs = data.map(e => Math.pow(e.sgv - avg, 2)); return Math.round(Math.sqrt(sqDiffs.reduce((s,v) => s+v, 0) / data.length)); };


export default function Analysis({ apiEndpoint, apiSecret, setApiEndpoint, setApiSecret }) {
  const [analysisData, setAnalysisData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [days, setDays] = useState(7);
  const [chartData, setChartData] = useState([]);
  const [fileName, setFileName] = useState("");
  const [dataSource, setDataSource] = useState('nightscout');

  const processData = (data) => {
      const sortedData = data.sort((a, b) => a.date - b.date);
      const average = calculateAverage(sortedData);
      setAnalysisData({
          average,
          tir: calculateTimeInRange(sortedData),
          gmi: calculateGMI(average),
          stdDev: calculateStandardDeviation(sortedData, average),
      });
      setChartData(sortedData);
  }

  const runNightscoutAnalysis = useCallback(async () => {
    // ... (This function remains the same as before)
    if (!apiEndpoint || !apiSecret) { toast.error("Please provide Nightscout details."); return; }
    setIsLoading(true); setAnalysisData(null); setChartData([]);
    const count = days * 288;
    const fetchUrl = `${apiEndpoint.replace(/\/$/, "")}/api/v1/entries.json?count=${count}`;
    try {
        const response = await fetch(fetchUrl, { headers: { 'api-secret': apiSecret } });
        if (!response.ok) throw new Error(`Fetch failed: ${response.statusText}`);
        const data = await response.json();
        if (data.length === 0) { toast.error("No data found for this period."); return; }
        // The Nightscout API returns `dateString`, we need to convert it to `date`
        const formattedData = data.map(item => ({...item, date: new Date(item.dateString).getTime()}));
        processData(formattedData);
        toast.success(`Analyzed ${data.length} readings.`);
    } catch(err) { toast.error(err.message); }
    finally { setIsLoading(false); }
  }, [apiEndpoint, apiSecret, days]);

  const handleFileDrop = (event) => {
    event.preventDefault();
    if (event.dataTransfer.files[0]) processFile(event.dataTransfer.files[0]);
  };

  const handleFileSelect = (event) => {
    if (event.target.files[0]) processFile(event.target.files[0]);
  };

  const processFile = (file) => {
    if (file && file.type === "text/csv") {
      setFileName(file.name);
      setIsLoading(true);
      const reader = new FileReader();
      reader.onload = (e) => {
        // --- HIGHLIGHT: Use the new, smarter parser function ---
        const parsedReadings = parsePredictionHistoryCSV(e.target.result);
        if (parsedReadings.length > 0) {
          toast.success(`Parsed ${parsedReadings.length} readings from ${file.name}`);
          processData(parsedReadings);
        } else {
          toast.error("Could not parse any valid readings from this file.");
        }
        setIsLoading(false);
      };
      reader.readAsText(file);
    } else {
      toast.error("Please select a valid CSV file.");
    }
  };
  
  // --- HIGHLIGHT: This function is now corrected to read your file format ---
  const parsePredictionHistoryCSV = (csvText) => {
    const readings = [];
    const lines = csvText.replace(/\r/g, "").split('\n');
    
    // 1. Check if there is enough data
    if (lines.length < 2) return [];
    
    // 2. Find the column positions dynamically from the header row
    const header = lines[0].split(',');
    const timestampIndex = header.indexOf('id');
    const glucoseIndex = header.indexOf('glucose');

    // 3. Check if the required columns 'id' and 'glucose' exist
    if (timestampIndex === -1 || glucoseIndex === -1) {
        toast.error("CSV format is incorrect. It must contain 'id' and 'glucose' columns.");
        return [];
    }
    
    // 4. Loop through the data rows (starting from the second line)
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue; // Skip any empty lines

        const parts = line.split(',');
        if (parts.length > Math.max(timestampIndex, glucoseIndex)) {
            // 5. Parse the correct columns as numbers
            const timestamp = parseInt(parts[timestampIndex], 10);
            const sgv = parseInt(parts[glucoseIndex], 10);
            
            // 6. Add to our list if the data is valid
            if (!isNaN(timestamp) && !isNaN(sgv)) {
                readings.push({ sgv, date: timestamp });
            }
        }
    }
    return readings;
  };

  return (
    <div>
      {/* ... (The rest of your component's JSX is exactly the same as before) ... */}
      <div className="glass-card rounded-2xl p-6 mb-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-cyan-600 dark:text-cyan-400">Health Analysis</h2>
            <div className="flex p-1 bg-gray-200 dark:bg-gray-700 rounded-lg">
                <button onClick={() => setDataSource('nightscout')} className={`px-3 py-1 text-sm font-semibold rounded-md transition ${dataSource === 'nightscout' ? 'bg-white dark:bg-gray-900 text-cyan-600 dark:text-cyan-400' : 'text-gray-600 dark:text-gray-300'}`}>Nightscout</button>
                <button onClick={() => setDataSource('csv')} className={`px-3 py-1 text-sm font-semibold rounded-md transition ${dataSource === 'csv' ? 'bg-white dark:bg-gray-900 text-cyan-600 dark:text-cyan-400' : 'text-gray-600 dark:text-gray-300'}`}>CSV File</button>
            </div>
        </div>
        {dataSource === 'nightscout' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white" placeholder="Nightscout URL" value={apiEndpoint} onChange={(e) => setApiEndpoint(e.target.value)} />
              <input type="password" className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white" placeholder="Nightscout API Secret" value={apiSecret} onChange={(e) => setApiSecret(e.target.value)} />
              <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="p-3 rounded-xl border bg-white/50 dark:bg-gray-700/50 dark:border-gray-600 dark:text-white">
                <option value={7}>Last 7 Days</option><option value={14}>Last 14 Days</option><option value={30}>Last 30 Days</option><option value={90}>Last 90 Days</option>
              </select>
            </div>
            <button onClick={runNightscoutAnalysis} disabled={isLoading} className="mt-4 w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500">{isLoading ? 'Analyzing...' : `Analyze Last ${days} Days`}</button>
          </>
        ) : (
          <label htmlFor="csv-upload" className="cursor-pointer">
            <div className="border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg p-8 text-center text-gray-500 dark:text-gray-400 hover:bg-gray-500/10 transition" onDragOver={(e) => e.preventDefault()} onDrop={handleFileDrop}>
              <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <p className="mt-2 font-semibold">{fileName || "Drag & drop your CSV file here"}</p>
              <p className="text-xs mt-1">or click to select</p>
            </div>
            <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
          </label>
        )}
      </div>
      {isLoading ? (
        <div className="text-center p-8 text-gray-500">Analyzing data...</div>
      ) : analysisData && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <MetricCard title="Average Glucose" value={analysisData.average} unit="mg/dL" />
                <MetricCard title="Time in Range" value={analysisData.tir.inRange} unit="%" />
                <MetricCard title="Std. Deviation" value={analysisData.stdDev} unit="mg/dL" />
                <MetricCard title="GMI (Est. HBA1c)" value={analysisData.gmi} unit="" />
            </div>
            <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Glucose Trend</h3>
                <GlucoseChart data={chartData} />
            </div>
          </>
      )}
      <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700 mt-6">
        <h3 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Model Explainability</h3>
        <div className="mt-3 text-sm text-gray-500">Feature importance, SHAP, etc. (plug your model outputs)</div>
      </div>
    </div>
  );
}

const MetricCard = ({ title, value, unit }) => ( 
    <div className="glass-card rounded-2xl p-6 text-center shadow-lg bg-white/50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700">
      <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">{title}</h4>
      <p className="text-4xl font-bold text-cyan-600 dark:text-cyan-300 mt-2">{value}<span className="text-2xl text-gray-500 dark:text-gray-400 ml-1">{unit}</span></p>
    </div>
);

const GlucoseChart = ({ data }) => {
    const formatXAxis = (tickItem) => new Date(tickItem).toLocaleDateString([], { month: 'short', day: 'numeric' });
    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                    <XAxis dataKey="date" tickFormatter={formatXAxis} stroke="rgb(107 114 128)" />
                    <YAxis stroke="rgb(107 114 128)" domain={[40, 400]} />
                    <Tooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(4px)', border: '1px solid rgba(209, 213, 219, 0.5)', borderRadius: '0.75rem' }}/>
                    <Legend />
                    <ReferenceArea y1={TIME_IN_RANGE_TARGETS.high} y2={400} fill="#fecaca" strokeOpacity={0.5} />
                    <ReferenceArea y1={TIME_IN_RANGE_TARGETS.low} y2={TIME_IN_RANGE_TARGETS.high} fill="#dcfce7" strokeOpacity={0.5} />
                    <ReferenceArea y1={0} y2={TIME_IN_RANGE_TARGETS.low} fill="#fef9c3" strokeOpacity={0.5} />
                    <Line type="monotone" dataKey="sgv" name="Glucose" stroke="#0891b2" strokeWidth={2} dot={false} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

