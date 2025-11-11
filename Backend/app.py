# import joblib
# import pandas as pd
# from flask import Flask, request, jsonify
# from flask_cors import CORS

# # --- SETUP ---
# app = Flask(__name__)
# CORS(app)  # Allows your frontend to talk to this backend

# # --- LOAD MODEL AND PREPROCESSOR ---
# try:
#     model = joblib.load('diabetes_predictor_model.pkl')
#     preprocessor = joblib.load('preprocessor.pkl')
#     print("✅ Model and preprocessor loaded successfully!")
# except Exception as e:
#     print(f"❌ Error loading model files: {e}")

# # --- API ENDPOINT ---
# @app.route('/predict', methods=['POST'])
# def predict():
#     try:
#         # 1. Get data from frontend
#         data = request.json
#         print(f"Received data: {data}")

#         # 2. Convert to DataFrame for preprocessing
#         input_df = pd.DataFrame([data])
        
#         # 3. Preprocess the data for the ML model
#         input_preprocessed = preprocessor.transform(input_df)

#         # 4. Make initial ML prediction (Diabetic vs. Not Diabetic)
#         ml_prediction = model.predict(input_preprocessed)[0]

#         # 5. Apply the final, comprehensive logic
#         final_prediction = ""
#         if ml_prediction == 1:
#             final_prediction = "Diabetic"
#         else:
#             # If model says "Non-Diabetic", check for "Prediabetic"
#             hba1c = float(data.get('HbA1c_level', 0))
#             glucose = int(data.get('blood_glucose_level', 0))
            
#             # A) Check Blood Sugar Condition
#             is_prediabetic_sugar_level = (5.7 <= hba1c <= 6.4) or (140 <= glucose <= 199)
            
#             # B) Calculate Comprehensive Risk Score
#             risk_score = 0
#             if float(data.get('age', 0)) > 45:
#                 risk_score += 1
#             if int(data.get('hypertension', 0)) == 1:
#                 risk_score += 1
#             if int(data.get('heart_disease', 0)) == 1:
#                 risk_score += 1
            
#             # Add risk for smoking history
#             if data.get('smoking_history', 'never') != 'never':
#                 risk_score += 1

#             # Add gender-specific BMI risk
#             gender = data.get('gender', 'Female').lower()
#             bmi = float(data.get('bmi', 0))
#             if gender == 'male' and bmi > 25:
#                 risk_score += 1
#             elif gender == 'female' and bmi > 27:
#                 risk_score += 1

#             # C) Final Decision based on both blood sugar and total risk profile
#             if is_prediabetic_sugar_level and risk_score >= 3:
#                 final_prediction = "Prediabetic"
#             else:
#                 final_prediction = "Non-Diabetic"
        
#         print(f"🤖 Final Prediction: {final_prediction}")
#         return jsonify({'prediction': final_prediction})

#     except Exception as e:
#         print(f"Error during prediction: {e}")
#         return jsonify({'error': str(e)}), 400

# # --- RUN THE APP ---
# if __name__ == '__main__':
#     print("🚀 Starting Flask server with COMPREHENSIVE logic on http://127.0.0.1:5000")
#     app.run(port=5000, debug=True)


# import joblib
# import pandas as pd
# from flask import Flask, request, jsonify
# from flask_cors import CORS

# # --- SETUP ---
# app = Flask(__name__)
# CORS(app)

# # --- LOAD MODEL AND PREPROCESSOR ---
# try:
#     model = joblib.load('diabetes_predictor_model.pkl')
#     preprocessor = joblib.load('preprocessor.pkl')
#     print("✅ Model and preprocessor loaded successfully!")
# except Exception as e:
#     print(f"❌ Error loading model files: {e}")

# # --- API ENDPOINT ---
# @app.route('/predict', methods=['POST'])
# def predict():
#     try:
#         # 1. Get data from frontend
#         data = request.json
#         print(f"Received data: {data}")

#         # 2. Convert to DataFrame for preprocessing
#         input_df = pd.DataFrame([data])
        
#         # 3. Preprocess the data for the ML model
#         input_preprocessed = preprocessor.transform(input_df)

#         # 4. Get the risk PROBABILITY from the model
#         # predict_proba returns [[prob_class_0, prob_class_1]]
#         # We want the probability of being class 1 (diabetic)
#         diabetic_probability = model.predict_proba(input_preprocessed)[0][1]
#         print(f"🤖 Model calculated risk probability: {diabetic_probability:.4f}")

#         # 5. Apply the final, probability-based classification logic
#         final_prediction = ""
#         hba1c = float(data.get('HbA1c_level', 0))
#         glucose = int(data.get('blood_glucose_level', 0))

#         # Check if blood sugar is in the official prediabetic range
#         is_prediabetic_sugar_level = (5.7 <= hba1c <= 6.4) or (140 <= glucose <= 199)

#         # Zone 1: High probability -> Diabetic
#         if diabetic_probability > 0.65:
#             final_prediction = "Diabetic"
        
#         # Zone 2: Intermediate probability -> Check for Prediabetes
#         elif 0.15 <= diabetic_probability <= 0.65:
#             if is_prediabetic_sugar_level:
#                 final_prediction = "Prediabetic"
#             else:
#                 # Their overall risk is elevated, but blood sugar is normal
#                 final_prediction = "Non-Diabetic (At-Risk)" 
        
#         # Zone 3: Low probability -> Non-Diabetic
#         else: # (diabetic_probability < 0.15)
#             final_prediction = "Non-Diabetic"
        
#         print(f"🧠 Final Determined Status: {final_prediction}")
#         return jsonify({'prediction': final_prediction})

#     except Exception as e:
#         print(f"Error during prediction: {e}")
#         return jsonify({'error': str(e)}), 400

# # --- RUN THE APP ---
# if __name__ == '__main__':
#     print("🚀 Starting Flask server with ACCURATE probability logic on http://127.0.0.1:5000")
#     app.run(port=5000, debug=True)

import joblib
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- SETUP ---
app = Flask(__name__)
CORS(app)

# --- LOAD MODEL AND PREPROCESSOR ---
try:
    model = joblib.load('diabetes_predictor_model.pkl')
    preprocessor = joblib.load('preprocessor.pkl')
    print("✅ Model and preprocessor loaded successfully!")
except Exception as e:
    print(f"❌ Error loading model files: {e}")
    exit()

# --- API ENDPOINT ---
@app.route('/predict', methods=['POST'])
def predict():
    try:
        # 1. Get and validate data from the frontend
        data = request.json
        print(f"Received data: {data}")

        # 2. Convert to DataFrame for the preprocessor
        input_df = pd.DataFrame([data])
        
        # 3. Preprocess the data using the loaded preprocessor
        input_preprocessed = preprocessor.transform(input_df)

        # 4. Stage 1: Get the risk PROBABILITY from the Random Forest model
        # This score is a holistic assessment based on all 8 features.
        diabetic_probability = model.predict_proba(input_preprocessed)[0][1]
        print(f"🤖 Model-calculated risk probability: {diabetic_probability:.4f}")

        # 5. Stage 2: Apply the hybrid logic with evidence-based thresholds
        final_prediction = ""
        hba1c = float(data.get('HbA1c_level', 0))
        glucose = int(data.get('blood_glucose_level', 0))

        # --- Define Risk Zones based on model probability (Source: ML validation studies) ---
        
        # High-Risk Zone: Model is confident the profile matches "Diabetic"
        if diabetic_probability > 0.50:
            final_prediction = "Diabetic"
        
        # Low-Risk Zone: Model is confident the profile is "Non-Diabetic"
        elif diabetic_probability < 0.15:
            final_prediction = "Non-Diabetic"

        # Intermediate-Risk ("Gray") Zone: Requires further clinical rule-based checks
        else: # Probability is between 0.15 and 0.50
            print("🧠 In Intermediate Risk Zone. Applying clinical risk score...")
            
            # Condition A: Check if blood sugar is in the prediabetic range (Source: ADA/CDC)
            is_prediabetic_sugar_level = (5.7 <= hba1c <= 6.4) or (140 <= glucose <= 199)
            
            # Condition B: Calculate Clinical Risk Score (Modeled after ADA Risk Test)
            risk_score = 0
            if float(data.get('age', 0)) >= 40: risk_score += 1
            if float(data.get('bmi', 0)) >= 25: risk_score += 1 # General threshold from ADA
            if int(data.get('hypertension', 0)) == 1: risk_score += 1
            if int(data.get('heart_disease', 0)) == 1: risk_score += 1
            
            print(f"Clinical Risk Score (based on Age, BMI, Hypertension, Heart Disease): {risk_score}")

            # Final Decision for Gray Zone: Must have elevated sugar AND at least one other major clinical risk factor
            if is_prediabetic_sugar_level and risk_score >= 1:
                final_prediction = "Prediabetic"
            else:
                # If risk score is 0 but sugar is high, still flag as at-risk
                if is_prediabetic_sugar_level:
                    final_prediction = "Non-Diabetic (Elevated Sugar)"
                else:
                    final_prediction = "Non-Diabetic (At-Risk Profile)"
        
        print(f"✅ Final Determined Status: {final_prediction}")
        return jsonify({'prediction': final_prediction})

    except Exception as e:
        print(f"❌ Error during prediction: {e}")
        return jsonify({'error': str(e)}), 400

# --- RUN THE APP ---
if __name__ == '__main__':
    print("🚀 Starting Flask server with Evidence-Based Hybrid Logic on http://127.0.0.1:5000")
    app.run(port=5000, debug=True)