# server/ml_model/model_predictor.py

import sys
import joblib
import pandas as pd
import numpy as np  
import os

# Load model and encoder

BASE_DIR = os.path.dirname(os.path.abspath(__file__)) 
model = joblib.load('ml_model/xgb_price_pridiction_model2.pkl')
item_encoder = joblib.load('ml_model/item_encoder2.pkl')

fallback_prices = {
    'CIVIC CENTRE': 49,
    'DURG': 49,
    'SURYA MALL': 39,
    'SMRITI NAGAR': 29,
    'SUPELA': 49,
    'AT MART': 0
}

known_locations = ['SURYA MALL', 'SUPELA', 'CIVIC CENTRE', 'DURG STATION', 'AT MART']
known_timings = ['MORNING', 'AFTERNOON', 'EVENING']

def main():
    try:
        item_name = sys.argv[1].upper()
        item_location = sys.argv[2].upper()
        item_quantity = int(sys.argv[3])

        weight_kg = 1
        timing = 'EVENING'

        if item_location == "AT MART":
            if item_quantity <= 3:
                print(5.00)
                return
            else:
                print(10.00)
                return

        if weight_kg < 1:
            fallback_price = fallback_prices.get(item_location, 50)
            adjusted_price = fallback_price * 1.2
            print(adjusted_price)
            return

        # Encode item name
        if item_name in item_encoder.classes_:
            item_name_encoded = item_encoder.transform([item_name])[0]
        else:
            item_name_encoded = -1

        input_data = {
            'number': item_quantity,
            'weight_kg': weight_kg,
            'item_name': item_name_encoded,
            f'purchasing_location_{item_location}': 1,
            f'timing_{timing}': 1
        }

        expected_cols = model.get_booster().feature_names
        input_df = pd.DataFrame([input_data])

        for col in expected_cols:
            if col not in input_df.columns:
                input_df[col] = 0

        input_df = input_df[expected_cols]

        if item_location in known_locations and timing in known_timings:
            price = model.predict(input_df)[0]
            trimmed_price = min(price, 49)
            print(trimmed_price)
        else:
            fallback_price = fallback_prices.get(item_location, 50)
            print(fallback_price)

    except Exception as e:
        print(f"Error: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    main()
