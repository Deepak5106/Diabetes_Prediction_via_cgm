import React, { useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { puter } from "@heyputer/puter.js";

// --- HIGHLIGHT: A new component for the "Add Event" modal ---
// This entire component is new. It manages the form for adding an event.

const EventModal = ({ isOpen, onClose, onSave }) => {
  const [eventType, setEventType] = useState("Meal");
  const [notes, setNotes] = useState("");
  const handleSave = () => {
    if (!notes.trim()) {
      toast.error("Please add some notes for the event.");
      return;
    }
    onSave({ eventType, notes });
    setNotes(""); // Reset form after saving
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur flex justify-center items-center z-50" onClick={onClose}>
      <div className="glass-card rounded-2xl p-8 shadow-xl bg-white/60 dark:bg-gray-800/80 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">Add a Health Event</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Event Type</label>
            <select value={eventType} onChange={(e) => setEventType(e.target.value)} className="mt-1 w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500">
              <option>Meal</option> <option>Exercise</option> <option>Insulin</option> <option>Note</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Notes</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., 'Ate an apple' or '30-minute walk'" rows="3" className="mt-1 w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-500/10 transition">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg hover:opacity-90 transition">Save Event</button>
        </div>
      </div>
    </div>
  );
};


export default function Dashboard() {


  const [llmreport, setllmreport] = useState("");


  // let a=true;
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: "",
    sex: "Male",
    hypertension: "",
    heart_disease: "",
    smoking_history: "",
    height: "",
    weight: "",
    hba1c: "",
    glucose: "",
  });





  const [glucoreading, setglucoreading] = useState({
    fasting: "110",
    post_breakfast: "",
    post_lunch: "",
    night: "",
    Evening: "",
  });
  const [current_condition,setcurrent_condition]=useState("");
  const [summary,setsummary]=useState("");
  const [lifestyle_recommendations,setlifestyle_recommendations]=useState("");
  const [possible_risks,setpossible_risks]=useState("");
  const [glucoreadingres, setglucoreadingres] = useState({
    fasting: "110",
    post_breakfast: "",
    post_lunch: "",
    night: "",
    Evening: "",
  });






  const [history, setHistory] = useState([]);
  const [prediction, setPrediction] = useState(null);

  // --- HIGHLIGHT: Add state to manage the modal's visibility ---
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ✅ BMI Calculation
  const bmi = (() => {
    const h = parseFloat(form.height);
    const w = parseFloat(form.weight);
    if (!h || !w) return "-";
    return (w / ((h / 100) ** 2)).toFixed(2);
  })();

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const getPredictionColor = (prediction) => {
    if (prediction === "Diabetic") return "text-red-400";
    if (prediction === "Prediabetic") return "text-amber-400";
    if (prediction?.includes("At-Risk")) return "text-yellow-500";
    return "text-green-500";
  };

  // ✅ Prediction Logic
  const predict = async () => {
    const requiredFields = [
      "age",
      "hypertension",
      "heart_disease",
      "smoking_history",
      "height",
      "weight",
      "hba1c",
      "glucose",
    ];

    for (const field of requiredFields) {
      if (!form[field]) {
        toast.error(`Please fill in the '${field.replace("_", " ")}' field.`);
        return;
      }
    }

    const apiPayload = {
      age: parseFloat(form.age),
      gender: form.sex,
      hypertension: form.hypertension === "Yes" ? 1 : 0,
      heart_disease: form.heart_disease === "Yes" ? 1 : 0,
      smoking_history: form.smoking_history,
      bmi: parseFloat(bmi),
      HbA1c_level: parseFloat(form.hba1c),
      blood_glucose_level: parseInt(form.glucose),
    };

    console.log("Sending data to backend:", apiPayload);
    const loadingToast = toast.loading("Analyzing your health data...");

    try {
      const response = await fetch("http://127.0.0.1:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(apiPayload),
      });

      toast.dismiss(loadingToast);

      if (!response.ok) {
        toast.error("Could not connect to the server.");
        throw new Error(`API call failed with status: ${response.status}`);
      }

      const result = await response.json();
      toast.success("Analysis Complete!");

      const newPrediction = {
        label: result.prediction,
        color: getPredictionColor(result.prediction),
      };
      setPrediction(newPrediction);

      const newHistoryEntry = {
        id: new Date().getTime(),
        // --- HIGHLIGHT: Add a `type` property to distinguish predictions ---
        type: 'prediction',
        inputs: {
          age: form.age,
          hypertension: form.hypertension,
          heart_disease: form.heart_disease,
          smoking_history: form.smoking_history,
          sex: form.sex,
          bmi: bmi,
          hba1c: form.hba1c,
          glucose: form.glucose,
        },
        prediction: result.prediction,
      };

      setHistory((prev) => [newHistoryEntry, ...prev]);
    } catch (error) {
      toast.dismiss(loadingToast);
      console.error("Error during prediction:", error);
    }
  };

    // Handler for exporting history to CSV
   const handleExportCSV = () => {
     if (history.length === 0) {
       toast.error("No analysis history to export.");
       return;
     }

    // Define CSV headers
    const headers = "id,prediction,age,hypertension,heart_disease,smoking_history,bmi,hba1c,gender,glucose\n";
    // Convert history data to CSV rows
    const rows = history.map(entry => 
      `${entry.id},${entry.prediction}, ${entry.inputs.age}, ${entry.inputs.hypertension}, ${entry.inputs.heart_disease}, ${entry.inputs.smoking_history},${entry.inputs.bmi},${entry.inputs.hba1c}, ${entry.inputs.sex},${entry.inputs.glucose}`
    ).join("\n");

    const csvContent = headers + rows;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "prediction_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("History exported!");
  };




  const llmanalysis=async()=>{
    const prompt=`You are an Ai health assistant specializing in interpreting glucose and metabolic health data.
    You receive readings from a user’s Continuous Glucose Monitor (CGM) along with their personal and clinical profile Based on th glucode readings and with minor importance to other parameters generate suggestions and current helath analysis of the person 
    Glucose reading:
    fasting: ${glucoreading.fasting},
    post_breakfast: ${glucoreading.post_breakfast},
    post_lunch: ${glucoreading.post_lunch},
    night: ${glucoreading.night},
    Evening: ${glucoreading.Evening},

    User Profile:
    Age: ${form.age}
    Sex: ${form.sex}
    Hypertension: ${form.hypertension}
    Heart Disease: ${form.heart_disease}
    Smoking History: ${form.smoking_history}
    Height: ${form.height}
    Weight: ${form.weight}
    HbA1c: ${form.hba1c}
    Glucose: ${form.glucose}


    ### Output Format (strict JSON):
    

  {
  "current_condition": "Summarize the user’s current glycemic and metabolic state (e.g., stable, prediabetic, high variability, nighttime hypoglycemia risk).",
  
  "feedback": {
    "summary": "A concise explanation of what the readings suggest about the user's glucose control and patterns.",
    "lifestyle_recommendations": [
      "Provide 3–5 practical, evidence-based lifestyle changes — focus on meal timing, activity, sleep, hydration, and stress.",
      "Avoid medical jargon — keep suggestions actionable and easy to follow."
    ],
    "possible_risks": [
      "Mention any potential risks if the current pattern continues (e.g., risk of insulin resistance, cardiovascular strain, etc.)"
    ],
    "glucose_pattern_analysis": {
      "fasting_comment": "Interpret fasting reading — normal, low, or high.",
      "post_breakfast_comment": "Interpret post-breakfast spike or stability.",
      "post_lunch_comment": "Interpret post-lunch trend.",
      "evening_comment": "Comment on evening glucose stability.",
      "night_comment": "Comment on overnight or nighttime trend."
    }
  }  
}`;
try {
  let llmresponse="";
    if(glucoreading.fasting){
      llmresponse = await puter.ai.chat(prompt);
    }
    // try to safely parse JSON
    if(llmresponse)
      {const parsed = JSON.parse(llmresponse);
        setllmreport(parsed);
    console.log(parsed);
    setsummary(parsed.feedback.summary);
    setglucoreadingres(parsed.feedback.glucose_pattern_analysis);
    setpossible_risks(parsed.feedback.possible_risks);
    setcurrent_condition(parsed.current_condition);
    setlifestyle_recommendations(parsed.feedback.lifestyle_recommendations);
    // setsummary(parsed.summary);
    console.log(parsed.current_condition);
  }
    // setAnalysis(parsed);

  } catch (error) {
    console.error("Failed to parse LLM response:", error);
  }

  }

    // --- HIGHLIGHT: Add a function to handle saving a new event from the modal ---
  const handleAddEvent = (eventData) => {
    const newEventEntry = {
      id: new Date().getTime(),
      type: 'event', // The type is 'event'
      timestamp: new Date(),
      ...eventData, // This will be { eventType, notes }
    };
    // Add the new event and re-sort the history array by time (most recent first)
    setHistory(prev => [...prev, newEventEntry].sort((a,b) => b.id - a.id));
    toast.success(`Event '${eventData.eventType}' logged successfully!`);
  };



  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 text-gray-900 dark:text-gray-100 transition-all p-6 lg:p-10">
      {/* --- HIGHLIGHT: The Toaster and new EventModal are rendered here --- */}
      <Toaster position="top-center" reverseOrder={false} />
      <EventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleAddEvent} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 🧍 USER PROFILE SECTION (LEFT) */}
        <section className="glass-card rounded-2xl p-8 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-semibold mb-6 text-cyan-600 dark:text-cyan-400">
            User Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="age"
              value={form.age}
              onChange={handle}
              placeholder="Age"
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <select
              name="sex"
              value={form.sex}
              onChange={handle}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
            <select
              name="hypertension"
              value={form.hypertension}
              onChange={handle}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Hypertension</option>
              <option>Yes</option>
              <option>No</option>
            </select>
            <select
              name="heart_disease"
              value={form.heart_disease}
              onChange={handle}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Heart Disease</option>
              <option>Yes</option>
              <option>No</option>
            </select>
            <select
              name="smoking_history"
              value={form.smoking_history}
              onChange={handle}
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
              <option value="">Smoking History</option>
              <option>Never</option>
              <option>Former</option>
              <option>Current</option>
            </select>
            <input
              name="hba1c"
              value={form.hba1c}
              onChange={handle}
              placeholder="HbA1c (%)"
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <input
              name="height"
              value={form.height}
              onChange={handle}
              placeholder="Height (cm)"
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <input
              name="weight"
              value={form.weight}
              onChange={handle}
              placeholder="Weight (kg)"
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
            <input
              name="glucose"
              value={form.glucose}
              onChange={handle}
              placeholder="Glucose (mg/dL)"
              className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-transparent focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="mt-4 text-sm text-gray-700 dark:text-gray-300">
            Calculated BMI:{" "}
            <strong className="text-cyan-500 dark:text-cyan-400">{bmi}</strong>
          </div>

          <button
            onClick={predict}
            className="mt-6 w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 transition-all duration-300 text-white shadow-lg"
          >
            Analyze & Predict
          </button>

          {prediction && (
            <div className="mt-6 p-4 rounded-xl bg-white/40 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 shadow-inner">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Predicted Result:
              </div>
              <div className={`text-2xl font-bold mt-1 ${prediction.color}`}>
                {prediction.label}
              </div>
              <div className="text-xs mt-2 text-gray-500 dark:text-gray-400">
                Quick estimate — verify via clinical methods or connect ML model.
              </div>
            </div>
          )}
        </section>

        {/* 📊 RIGHT COLUMN */}
        <div className="flex flex-col space-y-8 max-h-[85vh] overflow-y-auto pr-2">
          {/* CHART PLACEHOLDER */}
          <section className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">
              Glucose Trends & Events
            </h2>
            <div className="h-64 rounded-xl bg-gradient-to-b from-white/50 to-transparent dark:from-gray-700/50 border-dashed border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-600 dark:text-gray-400 text-sm">
              Chart Placeholder — integrate Chart.js or Recharts here
            </div>
          </section>

          {/* HEALTH STATUS & HISTORY */}
          <section className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">
              Health Status & Analysis
            </h2>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2">
              {history.length === 0 ? (
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Your analysis history will appear here.
                </p>
              ) : (
                // --- HIGHLIGHT: The history map now renders different UI based on the entry `type` ---
                history.map((entry) => {
                  if (entry.type === 'prediction') {
                    return (
                      <div key={entry.id} className="p-4 rounded-xl bg-gray-50/60 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-600">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">Prediction Result</div>
                            <div className={`text-xl font-bold mt-1 ${getPredictionColor(entry.prediction)}`}>{entry.prediction}</div>
                          </div>
                          <div className="text-right text-xs text-gray-500 dark:text-gray-400 space-y-1">
                            <div>BMI: <strong>{entry.inputs.bmi}</strong></div>
                            <div>HbA1c: <strong>{entry.inputs.hba1c}%</strong></div>
                            <div>Glucose: <strong>{entry.inputs.glucose}</strong> mg/dL</div>
                          </div>
                        </div>
                      </div>
                    );
                  }
                  if (entry.type === 'event') {
                    return (
                      <div key={entry.id} className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-700/20 border border-indigo-200 dark:border-indigo-600/30">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-xs text-indigo-500 dark:text-indigo-400 font-semibold">{entry.eventType} Event</div>
                            <div className="text-base text-gray-800 dark:text-gray-200 mt-1">{entry.notes}</div>
                          </div>
                          <div className="text-right text-xs text-gray-500 dark:text-gray-400">
                            {entry.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })
              )}
            </div>
          </section>

          {/* QUICK ACTIONS */}
          <section className="glass-card rounded-2xl p-6 shadow-xl bg-white/40 dark:bg-gray-800/60 backdrop-blur-xl border border-gray-200 dark:border-gray-700">
            <h3 className="text-2xl font-semibold mb-4 text-cyan-600 dark:text-cyan-400">
              Quick Actions
            </h3>
            <div className="space-y-3">
              <button className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-accent/10 shadow transition text-gray-800 dark:text-gray-200"
              onClick={() => navigate('/cgm')}>
                Fetch CGM Data
              </button>
              <button className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-accent/10 shadow transition text-gray-800 dark:text-gray-200"
              // {/* --- HIGHLIGHT: The "Add Event" button now opens the modal --- */}
              onClick={() => setIsModalOpen(true)}>
                Add Event
              </button>
              <button className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-accent/10 shadow transition text-gray-800 dark:text-gray-200"
              onClick={handleExportCSV}>
                Export CSV
              </button>




              <button className="w-full p-3 rounded-xl border border-gray-300 dark:border-gray-600 hover:bg-accent/10 shadow transition text-gray-800 dark:text-gray-200"
              onClick={llmanalysis}>  
              LLm response
              </button>




            </div>
          </section>
        </div>
      </div>
    </div>


    {llmreport ? (
  <div className="max-w-2xl mx-auto my-10 p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
    <h2 className="text-2xl font-semibold text-center text-gray-800 dark:text-gray-100 mb-6">
      Glucose Health Report
    </h2>

    <div className="space-y-4 text-gray-700 dark:text-gray-300">
      <p><span className="font-medium">Current Condition:</span> {llmreport.current_condition}</p>
      <p><span className="font-medium">Summary:</span> {llmreport.feedback?.summary}</p>

      <div>
        <h3 className="font-semibold mt-4 mb-2">Lifestyle Recommendations:</h3>
        <ul className="list-disc ml-6 space-y-1">
          {llmreport.feedback?.lifestyle_recommendations?.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-semibold mt-4 mb-2">Possible Risks:</h3>
        <ul className="list-disc ml-6 space-y-1 text-red-500">
          {llmreport.feedback?.possible_risks?.map((risk, i) => (
            <li key={i}>{risk}</li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-semibold mt-4 mb-2">Glucose Pattern Analysis:</h3>
        <ul className="list-disc ml-6 space-y-1">
          <li><strong>Fasting:</strong> {llmreport.feedback?.glucose_pattern_analysis?.fasting_comment}</li>
          <li><strong>Post Breakfast:</strong> {llmreport.feedback?.glucose_pattern_analysis?.post_breakfast_comment}</li>
          <li><strong>Post Lunch:</strong> {llmreport.feedback?.glucose_pattern_analysis?.post_lunch_comment}</li>
          <li><strong>Evening:</strong> {llmreport.feedback?.glucose_pattern_analysis?.evening_comment}</li>
          <li><strong>Night:</strong> {llmreport.feedback?.glucose_pattern_analysis?.night_comment}</li>
        </ul>
      </div>
    </div>
  </div>
) : (
  <div className="mx-auto w-fit px-6 py-4 bg-gray-100 dark:bg-gray-800 rounded-xl shadow text-gray-700 dark:text-gray-300 mt-10">
    No Report Available
  </div>
)}

    </>
  );
}
