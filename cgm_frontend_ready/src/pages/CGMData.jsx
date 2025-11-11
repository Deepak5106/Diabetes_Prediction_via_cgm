// import React, { useState, useCallback, useEffect } from "react";
// import toast, { Toaster } from "react-hot-toast";

// // --- CONSTANTS (DEVICE-SPECIFIC) ---
// // These are for the Dexcom G6. You MUST find the correct UUIDs for your specific CGM model.
// const CGM_SERVICE_UUID = 0xfebc;
// const CGM_CHARACTERISTIC_UUID = 0xf808; // This characteristic provides recent values.

// // --- SVG ICONS FOR EVENTS ---
// const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
// const XCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
// const InfoCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>;
// const EventIcon = ({ type }) => {
//     if (type === 'success') return <CheckCircleIcon />;
//     if (type === 'error') return <XCircleIcon />;
//     return <InfoCircleIcon />;
// };

// export default function CGMData() {
//   // --- 1. STATE MANAGEMENT ---
//   // State for user inputs
//   const [apiEndpoint, setApiEndpoint] = useState("");
//   const [apiSecret, setApiSecret] = useState("");

//   // State for connection and data
//   const [status, setStatus] = useState("Disconnected"); // Disconnected, Connecting, Connected, Error
//   const [glucoseValue, setGlucoseValue] = useState("---");
//   const [glucoseTrend, setGlucoseTrend] = useState("-");
//   const [lastSync, setLastSync] = useState("—");
  
//   // State to hold the Bluetooth device object
//   const [bleDevice, setBleDevice] = useState(null);
//   const [gattServer, setGattServer] = useState(null);

//    // --- HIGHLIGHT: STATE FOR FILE UPLOAD 
//   const [uploadedFile, setUploadedFile] = useState(null);
//   const [fileReadings, setFileReadings] = useState([]);
//   const [isUploading, setIsUploading] = useState(false);


//    // --- HIGHLIGHT: STATE FOR RECENT EVENTS ---
//   const [events, setEvents] = useState([]);

//     // --- LOGIC: RECENT EVENTS ---
//   const addEvent = useCallback((text, type = 'info') => {
//       const newEvent = {
//           id: Date.now(),
//           timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
//           text,
//           type,
//       };
//       // Add new event to the top and keep the list at a max of 10 items
//       setEvents(prevEvents => [newEvent, ...prevEvents].slice(0, 10));
//   }, []);


//   // --- 2. CORE BLUETOOTH & UPLOAD LOGIC ---

//   // This function parses the raw data from the CGM
//   const handleDataNotification = useCallback((event) => {
//     const value = event.target.value; // A DataView object

//     // WARNING: This parser is a simplified example for a Dexcom G6.
//     // The data structure is different for every CGM model. This is the most
//     // difficult part and requires specific research for your device.
//     if (value.byteLength >= 14) {
//       const glucoseRaw = value.getUint16(13, true); // Get 16-bit value at byte 13, little-endian
//       const glucoseValue = glucoseRaw & 0x3FF;     // The actual glucose value is in the first 10 bits

//       if (glucoseValue > 20) { // Basic sanity check
//         const trend = getTrendSymbol(value.getUint8(12)); // Trend is often in byte 12
//         const timestamp = new Date();

//         // Update UI state
//         setGlucoseValue(glucoseValue);
//         setGlucoseTrend(trend.symbol);
//         setLastSync(timestamp.toLocaleTimeString());

//         // Upload the new data
//         uploadToNightscout(glucoseValue, trend.name, timestamp);
//       }
//     }
//   }, []); // Empty dependency array means this function is created once

//   // This function handles the initial connection
//   const handleConnect = useCallback(async () => {
//     if (!apiEndpoint) {
//       toast.error("Please enter the Nightscout API endpoint.");
//       return;
//     }

//     if (!apiSecret) {
//       toast.error("Please enter the Nightscout API Secret.");
//       return;
//     }
    
//     if (!navigator.bluetooth) {
//       toast.error("Web Bluetooth is not supported on this browser. Please use Chrome or Edge.");
//       return;
//     }

//     try {
//       setStatus("Connecting");
//       const device = await navigator.bluetooth.requestDevice({
//         filters: [{ services: [CGM_SERVICE_UUID] }],
//       });
//       setBleDevice(device); // Save device to state

//       device.addEventListener('gattserverdisconnected', onDisconnected);
      
//       const server = await device.gatt.connect();
//       setGattServer(server); // Save server to state

//       const service = await server.getPrimaryService(CGM_SERVICE_UUID);
//       const characteristic = await service.getCharacteristic(CGM_CHARACTERISTIC_UUID);

//       await characteristic.startNotifications();
//       characteristic.addEventListener('characteristicvaluechanged', handleDataNotification);

//       setStatus("Connected");
//       toast.success("CGM Connected! Waiting for data...");
    
//     } catch (error) {
//       console.error("Connection failed:", error);
//       toast.error(`Connection failed: ${error.message}`);
//       setStatus("Error");
//       // Short delay before resetting to disconnected
//       setTimeout(() => setStatus("Disconnected"), 2000);
//     }
//   }, [apiEndpoint, apiSecret, handleDataNotification]);
  
//   // Disconnect logic
//   const onDisconnected = useCallback(() => {
//     setStatus("Disconnected");
//     setGlucoseValue("---");
//     setGlucoseTrend("-");
//     setBleDevice(null);
//     setGattServer(null);
//     toast.error("CGM Disconnected.");
//   }, []);
  
//   const handleDisconnect = useCallback(() => {
//     if (gattServer) {
//       gattServer.disconnect();
//     }
//   }, [gattServer]);

//   // Uploads data to the Nightscout endpoint
//   const uploadToNightscout = useCallback(async (sgv, direction, timestamp) => {
//     if (!apiEndpoint || !apiSecret) return;

//     const payload = [{
//       type: 'sgv',
//       sgv,
//       direction,
//       date: timestamp.getTime(),
//       dateString: timestamp.toISOString(),
//       device: 'react-web-bridge',
//     }];

//     try {
//       const response = await fetch(apiEndpoint, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json', 'api-secret': apiSecret },
//         body: JSON.stringify(payload),
//       });
//       if (response.ok) {
//         console.log(`Successfully uploaded SGV: ${sgv}`);
//       } else {
//         console.error(`Upload failed. Status: ${response.status}`);
//         toast.error(`Nightscout rejected data. Check API Secret.`);
//       }
//     } catch (error) {
//       console.error("Network error during upload:", error);
//       toast.error("Upload failed: Network error.");
//     }
//   }, [apiEndpoint, apiSecret]);

//   // --- HIGHLIGHT: A NEW, SEPARATE function for BATCH uploads from the CSV ---
//   const uploadBatchToNightscout = useCallback(async (readings) => {
//     if (!apiEndpoint || !apiSecret) {
//         toast.error("Please set your Nightscout details first.");
//         return false;
//     }
//     try {
//       const response = await fetch(apiEndpoint, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json', 'api-secret': apiSecret },
//         body: JSON.stringify(readings), // Send the whole batch
//       });
//       if (response.ok) {
//         console.log(`Successfully uploaded ${readings.length} readings.`);
//         return true;
//       } else {
//         console.error(`Upload failed. Status: ${response.status}`);
//         toast.error(`Nightscout rejected data. Check API Secret.`);
//         return false;
//       }
//     } catch (error) {
//       console.error("Network error during upload:", error);
//       toast.error("Upload failed: Network error.");
//       return false;
//     }
//   }, [apiEndpoint, apiSecret]);

//   // --- LOGIC: FILE UPLOAD ---

//   const handleFileDrop = (event) => {
//     event.preventDefault();
//     const files = event.dataTransfer.files;
//     if (files.length > 0) {
//       processFile(files[0]);
//     }
//   };

//   const handleFileSelect = (event) => {
//     const files = event.target.files;
//     if (files.length > 0) {
//       processFile(files[0]);
//     }
//   };

//   const processFile = (file) => {
//     if (file && file.type === "text/csv") {
//       setUploadedFile(file);
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         const parsedReadings = parsePredictionHistoryCSV(e.target.result);
//         if (parsedReadings.length > 0) {
//           setFileReadings(parsedReadings);
//           toast.success(`${parsedReadings.length} Readings parsed from ${file.name}`);
//         } else {
//           toast.error("Could not parse any valid readings. Check file format.");
//         }
//       };
//       reader.readAsText(file);
//     } else {
//       toast.error("Please select a valid CSV file.");
//     }
//   };
  
  
//   // --- HIGHLIGHT: This function is REPLACED to parse your specific CSV ---
//   const parsePredictionHistoryCSV = (csvText) => {
//     const readings = [];
//     const lines = csvText.replace(/\r/g, "").split('\n');
    
//     if (lines.length < 2) return []; // Not enough data
    
//     // Dynamically find columns by name, trimming whitespace
//     const header = lines[0].split(',').map(h => h.trim());
//     const timestampIndex = header.indexOf('id');
//     const glucoseIndex = header.indexOf('glucose');

//     if (timestampIndex === -1 || glucoseIndex === -1) {
//         toast.error("CSV format is incorrect. It must contain 'id' and 'glucose' columns.");
//         return []; // Required columns not found
//     }
    
//     // Loop from the second line
//     for (let i = 1; i < lines.length; i++) {
//         const line = lines[i];
//         if (!line) continue; // Skip empty lines
//         const parts = line.split(',');

//         if (parts.length > Math.max(timestampIndex, glucoseIndex)) {
//             const timestamp = parseInt(parts[timestampIndex], 10);
//             const sgv = parseInt(parts[glucoseIndex], 10);
            
//             if (!isNaN(timestamp) && !isNaN(sgv)) {
//                 readings.push({
//                     type: 'sgv',
//                     sgv: sgv,
//                     date: timestamp, // 'id' is the timestamp
//                     dateString: new Date(timestamp).toISOString(),
//                     device: 'csv-import'
//                 });
//             }
//         }
//     }
//     return readings;
//   };

//   const handleBatchUpload = async () => {
//       if (!apiEndpoint || !apiSecret) {
//           toast.error("Please enter your Nightscout details first.");
//           return;
//       }
//       if (fileReadings.length === 0) {
//           toast.error("No readings to upload.");
//           return;
//       }
      
//       setIsUploading(true);
//       const loadingToast = toast.loading(`Uploading ${fileReadings.length} readings...`);
      
//       const BATCH_SIZE = 500;
//       let successfulBatches = 0;
//       for (let i = 0; i < fileReadings.length; i += BATCH_SIZE) {
//           const batch = fileReadings.slice(i, i + BATCH_SIZE);
//           const success = await uploadBatchToNightscout(batch);
//           if (success) {
//               successfulBatches++;
//           } else {
//               toast.error(`Upload failed on batch starting at index ${i}. Aborting.`);
//               break; // Stop on first failure
//           }
//       }
      
//       toast.dismiss(loadingToast);
//       setIsUploading(false);
      
//       if (successfulBatches * BATCH_SIZE >= fileReadings.length) {
//           toast.success("All historical data uploaded successfully!");
//           // Clear the state after successful upload
//           setUploadedFile(null);
//           setFileReadings([]);
//       }
//   };

//   // --- 3. UI RENDERING & DYNAMIC CLASSES ---
  
//   const isConnecting = status === "Connecting";
//   const isConnected = status === "Connected";

//   return (
//     <div>
//       <Toaster position="top-center" reverseOrder={false} />
//       <div className="glass-card rounded-2xl p-6 mb-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//         <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Live CGM Bridge</h2>
        
//         {/* We now use a form-like structure */}
//         <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
//           <input 
//             className="p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
//             placeholder="Enter Nightscout API endpoint" 
//             value={apiEndpoint}
//             onChange={(e) => setApiEndpoint(e.target.value)}
//             disabled={isConnected || isConnecting}
//           />
//           <input 
//             type="password"
//             className="p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
//             placeholder="Enter Nightscout API Secret"
//             value={apiSecret}
//             onChange={(e) => setApiSecret(e.target.value)}
//             disabled={isConnected || isConnecting}
//           />
//         </div>
        
//         <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
//            <button 
//              className="p-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all duration-300 text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed"
//              onClick={handleConnect}
//              disabled={isConnected || isConnecting}
//             >
//              {isConnecting ? "Connecting..." : "Start Fetching Data"}
//            </button>
//            <div className={`p-3 rounded-xl border text-center text-sm ${isConnected ? 'border-green-500 text-green-700 dark:text-green-400' : 'text-[color:var(--muted)] dark:border-gray-600'}`}>
//              Status: {status}
//            </div>
//         </div>

//         {isConnected && (
//             <button onClick={handleDisconnect} className="mt-3 w-full p-2 rounded-xl font-semibold bg-red-500 hover:bg-red-600 transition-all duration-300 text-white shadow-md">
//                 Disconnect
//             </button>
//         )}

//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//         {/* Live Data Card */}
//         <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700 text-center">
//             <h3 className="text-xl font-semibold mb-2 text-cyan-600 dark:text-cyan-400">Live Data</h3>
//             <div className="flex items-end justify-center space-x-2 mt-4">
//                 <p className="text-7xl font-bold">{glucoseValue}</p>
//                 <p className="text-4xl font-bold pb-1">{glucoseTrend}</p>
//             </div>
//             <div className="text-sm text-[color:var(--muted)] mt-3">Last sync: {lastSync}</div>
//         </div>

//          {/* UPDATED Uploaded Files Card */}
//         <div 
//           className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700"
//           onDragOver={(e) => e.preventDefault()}
//           onDrop={handleFileDrop}
//         >
//           <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Upload History</h3>
          
//           {!uploadedFile ? (
//              <label htmlFor="csv-upload" className="cursor-pointer">
//                 <div className="border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg p-8 text-center text-gray-500 dark:text-gray-400 hover:bg-gray-500/10 transition">
//                     <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
//                     <p className="mt-2">Drag & drop a CSV file here</p>
//                     <p className="text-xs mt-1">or click to select</p>
//                 </div>
//                  <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
//              </label>
//           ) : (
//             <div className="text-center">
//                 <p className="text-sm font-medium text-gray-700 dark:text-gray-300">File: <span className="font-normal">{uploadedFile.name}</span></p>
//                 <p className="text-lg font-bold text-cyan-600 dark:text-cyan-400 mt-2">{fileReadings.length} Readings Parsed</p>
                
//                 <button 
//                   onClick={handleBatchUpload}
//                   disabled={isUploading}
//                   className="mt-4 w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 transition-all duration-300 text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500"
//                 >
//                   {isUploading ? 'Uploading...' : 'Upload History to Nightscout'}
//                 </button>

//                  <button 
//                   onClick={() => { setUploadedFile(null); setFileReadings([]); }}
//                   disabled={isUploading}
//                   className="mt-2 w-full p-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-500/20 rounded-lg transition"
//                 >
//                   Cancel
//                 </button>
//             </div>
//           )}
//         </div>
          
//           {/* --- HIGHLIGHT: UPDATED RECENT EVENTS CARD --- */}
//         <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
//           <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Recent Events</h3>
//           {events.length === 0 ? (
//             <div className="text-sm text-gray-500">No events logged.</div>
//           ) : (
//             <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
//               {events.map((event) => (
//                 <div key={event.id} className="flex items-start gap-3">
//                   <div className="flex-shrink-0 mt-1"><EventIcon type={event.type} /></div>
//                   <div>
//                     <p className="text-sm text-gray-800 dark:text-gray-200">{event.text}</p>
//                     <p className="text-xs text-gray-500 dark:text-gray-400">{event.timestamp}</p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// // Helper function to get trend symbol
// function getTrendSymbol(trendByte) {
//   switch (trendByte) {
//     case 1: return { name: 'DoubleUp', symbol: '⇈' };
//     case 2: return { name: 'SingleUp', symbol: '↑' };
//     case 3: return { name: 'FortyFiveUp', symbol: '↗' };
//     case 4: return { name: 'Flat', symbol: '→' };
//     case 5: return { name: 'FortyFiveDown', symbol: '↘' };
//     case 6: return { name: 'SingleDown', symbol: '↓' };
//     case 7: return { name: 'DoubleDown', symbol: '⇊' };
//     default: return { name: 'NONE', symbol: '-' };
//   }
// }


import React, { useState, useCallback, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

// --- SVG ICONS FOR EVENTS (Unchanged) ---
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
const XCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
const InfoCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" /></svg>;
const EventIcon = ({ type }) => {
    if (type === 'success') return <CheckCircleIcon />;
    if (type === 'error') return <XCircleIcon />;
    return <InfoCircleIcon />;
};

const getTrendSymbol = (trendName) => {
  const trends = {
    'DoubleUp': '⇈', 'SingleUp': '↑', 'FortyFiveUp': '↗',
    'Flat': '→', 'FortyFiveDown': '↘', 'SingleDown': '↓',
    'DoubleDown': '⇊', 'NONE': '-'
  };
  return trends[trendName] || '-';
};

// --- HIGHLIGHT: Component now receives API details as props ---
export default function CGMData({ apiEndpoint, apiSecret }) {

  const [status, setStatus] = useState({ text: "Checking...", color: "text-gray-500" });
  const [glucoseValue, setGlucoseValue] = useState("---");
  const [glucoseTrend, setGlucoseTrend] = useState("-");
  const [lastSync, setLastSync] = useState("—");
  
  const [uploadedFile, setUploadedFile] = useState(null);
  const [fileReadings, setFileReadings] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [events, setEvents] = useState([]);

  const addEvent = useCallback((text, type = 'info') => {
      const newEvent = { id: Date.now(), timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), text, type, };
      setEvents(prevEvents => [newEvent, ...prevEvents].slice(0, 10));
  }, []);

  
  // This function fetches live data and uses the props
  const fetchLatestReading = useCallback(async () => {
    // --- HIGHLIGHT: Check for props, not local state ---
    if (!apiEndpoint || !apiSecret) {
      setStatus({ text: "Not Configured", color: "text-red-500" });
      addEvent("API details not set. Please set them on the Profile page.", "error");
      return;
    }

    let fetchUrl;
    try {
      new URL(apiEndpoint);
      fetchUrl = `${apiEndpoint.replace(/\/$/, "")}/api/v1/entries.json?count=1`;
    } catch (_) {
      setStatus({ text: "Invalid URL", color: "text-red-500" });
      addEvent("Invalid Nightscout URL. It must start with https://", "error");
      return;
    }
    
    try {
      const response = await fetch(fetchUrl, {
        method: 'GET',
        headers: { 'api-secret': apiSecret, 'Accept': 'application/json' },
      });
      if (!response.ok) throw new Error(`Nightscout API error: ${response.status}`);
      const data = await response.json();
      if (data.length > 0) {
        const lastReading = data[0];
        const readingDate = new Date(lastReading.dateString || lastReading.date);
        const minutesAgo = (new Date().getTime() - readingDate.getTime()) / (1000 * 60);

        setGlucoseValue(lastReading.sgv);
        setGlucoseTrend(getTrendSymbol(lastReading.direction));
        setLastSync(readingDate);

        if (minutesAgo < 10) setStatus({ text: "Live", color: "text-green-500" });
        else if (minutesAgo < 30) setStatus({ text: "Stale (10-30 min)", color: "text-yellow-500" });
        else setStatus({ text: "Offline (30+ min)", color: "text-red-500" });
        addEvent(`Fetched new reading: ${lastReading.sgv}`, "success");
      } else {
        setStatus({ text: "No Data", color: "text-gray-500" });
      }
    } catch (error) {
      console.error("Error fetching latest reading:", error);
      setStatus({ text: "Fetch Error", color: "text-red-500" });
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        addEvent("Fetch failed. Check network or CORS settings on your Nightscout site.", "error");
      } else {
        addEvent(error.message, "error");
      }
    }
    // --- HIGHLIGHT: Dependency array now correctly uses props ---
  }, [apiEndpoint, apiSecret, addEvent]);

  useEffect(() => {
    fetchLatestReading();
    const interval = setInterval(fetchLatestReading, 5000); 
    return () => clearInterval(interval);
  }, [fetchLatestReading]);

  // This function handles batch uploads and uses props
  const uploadBatchToNightscout = useCallback(async (readings) => {
    // --- HIGHLIGHT: Check for props, not local state ---
    if (!apiEndpoint || !apiSecret) {
        toast.error("Please set your Nightscout details on the Profile page first.");
        return false;
    }
    
    let uploadUrl;
    try {
      new URL(apiEndpoint);
      uploadUrl = `${apiEndpoint.replace(/\/$/, "")}/api/v1/entries`;
    } catch (_) {
      toast.error("Invalid Nightscout URL. It must start with https://");
      return false;
    }

    try {
      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'api-secret': apiSecret },
        body: JSON.stringify(readings),
      });
      if (response.ok) {
        console.log(`Successfully uploaded ${readings.length} readings.`);
        return true;
      } else {
        console.error(`Upload failed. Status: ${response.status}`);
        toast.error(`Nightscout rejected data. Check API Secret.`);
        return false;
      }
    } catch (error) {
      console.error("Network error during upload:", error);
      if (error instanceof TypeError && error.message === "Failed to fetch") {
        toast.error("Upload failed. Check network or CORS settings.");
      } else {
        toast.error(`Upload failed: ${error.message}`);
      }
      return false;
    }
    // --- HIGHLIGHT: Dependency array now correctly uses props ---
  }, [apiEndpoint, apiSecret]);

  const handleFileDrop = (event) => {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (event) => {
    const files = event.target.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file) => {
    if (file && file.type === "text/csv") {
      setUploadedFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const parsedReadings = parsePredictionHistoryCSV(e.target.result);
        if (parsedReadings.length > 0) {
          setFileReadings(parsedReadings);
          toast.success(`${parsedReadings.length} Readings parsed from ${file.name}`);
        } else {
          toast.error("Could not parse any valid readings. Check file format.");
        }
      };
      reader.readAsText(file);
    } else {
      toast.error("Please select a valid CSV file.");
    }
  };
  
  const parsePredictionHistoryCSV = (csvText) => {
    const readings = [];
    const lines = csvText.replace(/\r/g, "").split('\n');
    
    if (lines.length < 2) return [];
    
    const header = lines[0].split(',').map(h => h.trim());
    const timestampIndex = header.indexOf('id');
    const glucoseIndex = header.indexOf('glucose');

    if (timestampIndex === -1 || glucoseIndex === -1) {
        toast.error("CSV format is incorrect. It must contain 'id' and 'glucose' columns.");
        return [];
    }
    
    for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        const parts = line.split(',');

        if (parts.length > Math.max(timestampIndex, glucoseIndex)) {
            const timestamp = parseInt(parts[timestampIndex], 10);
            const sgv = parseInt(parts[glucoseIndex], 10);
            
            if (!isNaN(timestamp) && !isNaN(sgv)) {
                readings.push({
                    type: 'sgv',
                    sgv: sgv,
                    date: timestamp,
                    dateString: new Date(timestamp).toISOString(),
                    device: 'csv-import'
                });
            }
        }
    }
    return readings;
  };

  const handleBatchUpload = async () => {
      if (fileReadings.length === 0) {
          toast.error("No readings to upload.");
          return;
      }
      
      setIsUploading(true);
      const loadingToast = toast.loading(`Uploading ${fileReadings.length} readings...`);
      
      const BATCH_SIZE = 500;
      let successfulBatches = 0;
      for (let i = 0; i < fileReadings.length; i += BATCH_SIZE) {
          const batch = fileReadings.slice(i, i + BATCH_SIZE);
          const success = await uploadBatchToNightscout(batch); 
          if (success) {
              successfulBatches++;
          } else {
              toast.error(`Upload failed on batch starting at index ${i}. Aborting.`);
              break; 
          }
      }
      
      toast.dismiss(loadingToast);
      setIsUploading(false);
      
      if (successfulBatches * BATCH_SIZE >= fileReadings.length) {
          toast.success("All historical data uploaded successfully!");
          setUploadedFile(null);
          setFileReadings([]);
      }
  };
  
  return (
    <div>
      <Toaster position="top-center" reverseOrder={false} />
      
      {/* --- HIGHLIGHT: REMOVED the input fields from this card --- */}
      <div className="glass-card rounded-2xl p-6 mb-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Nightscout Live Status</h2>
        
        <div className="mt-4 grid grid-cols-1">
           <div className={`p-3 rounded-xl border-2 text-center text-lg font-semibold ${status.color}`}>
             Data Status: {status.text}
           </div>
        </div>
        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-2">
          {apiEndpoint ? `Monitoring: ${apiEndpoint}` : "Nightscout URL not set."}
        </p>
        <p className="text-xs text-center text-gray-500 dark:text-gray-400 mt-1">
          Please set your URL and API Secret on the **Profile** page.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700 text-center">
            <h3 className="text-xl font-semibold mb-2 text-cyan-600 dark:text-cyan-400">Latest Reading</h3>
            <div className="flex items-end justify-center space-x-2 mt-4">
                <p className="text-7xl font-bold">{glucoseValue}</p>
                <p className="text-4xl font-bold pb-1">{glucoseTrend}</p>
            </div>
            <div className="text-sm text-gray-500 mt-3">
              {lastSync === "—" ? "—" : `at ${lastSync.toLocaleTimeString()}`}
            </div>
        </div>

        <div 
          className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleFileDrop}
        >
          <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Upload History</h3>
          
          {!uploadedFile ? (
             <label htmlFor="csv-upload" className="cursor-pointer">
                <div className="border-2 border-dashed border-gray-400 dark:border-gray-500 rounded-lg p-8 text-center text-gray-500 dark:text-gray-400 hover:bg-gray-500/10 transition">
                    <svg className="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                    <p className="mt-2">Drag & drop a CSV file here</p>
                    <p className="text-xs mt-1">or click to select</p>
                </div>
                 <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={handleFileSelect} />
             </label>
          ) : (
            <div className="text-center">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">File: <span className="font-normal">{uploadedFile.name}</span></p>
                <p className="text-lg font-bold text-cyan-600 dark:text-cyan-400 mt-2">{fileReadings.length} Readings Parsed</p>
                
                <button 
                  onClick={handleBatchUpload}
                  disabled={isUploading}
                  className="mt-4 w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-400 hover:to-emerald-400 transition-all duration-300 text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500"
                >
                  {isUploading ? 'Uploading...' : 'Upload History to Nightscout'}
                </button>

                 <button 
                  onClick={() => { setUploadedFile(null); setFileReadings([]); }}
                  disabled={isUploading}
                  className="mt-2 w-full p-2 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-500/20 rounded-lg transition"
                >
                  Cancel
                </button>
            </div>
          )}
        </div>
          
        <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
          <h3 className="text-xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Recent Events</h3>
          {events.length === 0 ? (
            <div className="text-sm text-gray-500">No events logged.</div>
          ) : (
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
              {events.map((event) => (
                <div key={event.id} className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1"><EventIcon type={event.type} /></div>
                  <div>
                    <p className="text-sm text-gray-800 dark:text-gray-200">{event.text}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{event.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

