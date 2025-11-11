import React, { useState, useCallback } from 'react';
import toast from 'react-hot-toast';

// --- HIGHLIGHT: Define a unique ID for our validation toast ---
const validationToastId = 'log-form-validation-toast';

export default function Logs({ apiEndpoint, apiSecret, setApiEndpoint, setApiSecret }) {
  // State for this component only: logs, loading status, and errors.
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // This function makes the API call to your Nightscout site.
  const fetchLogs = useCallback(async () => {
    // 1. Validate that we have the necessary details.
    if (!apiEndpoint || !apiSecret) {
      // --- HIGHLIGHT: Use the unique ID when calling the toast ---
      // If the user clicks the button multiple times, this toast will just update
      // itself instead of stacking.
      toast.error("Please provide your Nightscout URL and API Secret.", {
        id: validationToastId,
      });
      return;
    }

    // When the form is valid, we can dismiss any lingering validation toast.
    toast.dismiss(validationToastId);

    setIsLoading(true);
    setError(null);
    // 2. Construct the correct API URL to get the 100 most recent entries.
    const fetchUrl = `${apiEndpoint.replace(/\/$/, "")}/api/v1/entries.json?count=100`;

    try {
      // 3. Make a GET request with the API secret in the headers.
      const response = await fetch(fetchUrl, {
        method: 'GET',
        headers: { 'api-secret': apiSecret, 'Accept': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch logs. Status: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setLogs(data); // 4. Store the successful response in our state.
      toast.success(`Fetched ${data.length} recent entries.`);

    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      setLogs([]); // Clear any old logs if the fetch fails.
    } finally {
      setIsLoading(false); // 5. Always stop loading, whether it succeeded or failed.
    }
  }, [apiEndpoint, apiSecret]);

  // Helper to display trend arrows in the table.
  const getTrendIcon = (direction) => {
    const trends = {
      'DoubleUp': '⇈', 'SingleUp': '↑', 'FortyFiveUp': '↗',
      'Flat': '→',
      'FortyFiveDown': '↘', 'SingleDown': '↓', 'DoubleDown': '⇊',
    };
    return trends[direction] || '-';
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="glass-card rounded-2xl p-6 mb-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
        <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Data Logs</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Fetch the 100 most recent entries from your Nightscout database.</p>
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input 
            className="p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
            placeholder="Nightscout URL (e.g., https://...)" 
            value={apiEndpoint} 
            onChange={(e) => setApiEndpoint(e.target.value)} 
          />
          <input 
            type="password" 
            className="p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
            placeholder="Nightscout API Secret" 
            value={apiSecret} 
            onChange={(e) => setApiSecret(e.target.value)} 
          />
        </div>
        <button 
          onClick={fetchLogs} 
          disabled={isLoading} 
          className="mt-4 w-full p-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all text-white shadow-lg disabled:from-gray-400 disabled:to-gray-500"
        >
          {isLoading ? 'Fetching...' : 'Fetch Recent Logs'}
        </button>
      </div>

      <div className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
        <div className="max-h-[60vh] overflow-y-auto">
          <table className="w-full text-left">
            <thead className="sticky top-0 bg-white/60 dark:bg-gray-800/80 backdrop-blur-sm">
              <tr>
                <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Time</th>
                <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Glucose (mg/dL)</th>
                <th className="p-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Trend</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && ( <tr><td colSpan="3" className="text-center p-8 text-gray-500">Loading...</td></tr> )}
              {!isLoading && error && ( <tr><td colSpan="3" className="text-center p-8 text-red-500">{error}</td></tr> )}
              {!isLoading && !error && logs.length === 0 && ( <tr><td colSpan="3" className="text-center p-8 text-gray-500">No logs to display.</td></tr> )}
              {!isLoading && logs.map(log => (
                <tr key={log._id} className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-500/10">
                  <td className="p-3 text-gray-800 dark:text-gray-200">{new Date(log.dateString).toLocaleString()}</td>
                  <td className="p-3 text-lg font-bold text-cyan-700 dark:text-cyan-400">{log.sgv}</td>
                  <td className="p-3 text-2xl text-gray-700 dark:text-gray-300">{getTrendIcon(log.direction)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
