import json
import os
import sys

import numpy as np
from PIL import Image
from tensorflow.keras.models import load_model


ML_DIR = os.path.dirname(__file__)
MODEL_PATH = os.path.join(ML_DIR, "models", "tomato_disease_model.h5")
LABELS_PATH = os.path.join(ML_DIR, "models", "labels.json")


def main():
    if not os.path.isfile(MODEL_PATH) or not os.path.isfile(LABELS_PATH):
        raise FileNotFoundError("The trained model or its labels are missing.")

    if len(sys.argv) < 2:
        raise ValueError("Provide an image file path for prediction.")

    image = Image.open(sys.argv[1]).convert("RGB").resize((224, 224))
    pixels = np.asarray(image, dtype=np.float32) / 255.0
    model = load_model(MODEL_PATH, compile=False)
    scores = model.predict(np.expand_dims(pixels, axis=0), verbose=0)[0]

    with open(LABELS_PATH, "r", encoding="utf-8") as labels_file:
        labels = json.load(labels_file)

    top_indices = np.argsort(scores)[::-1][:3]

    def format_label(label):
        return label.replace("Tomato___", "").replace("_", " ").strip()

    result = {
        "disease": labels[str(int(top_indices[0]))],
        "diseaseName": format_label(labels[str(int(top_indices[0]))]),
        "confidence": round(float(scores[top_indices[0]]) * 100, 2),
        "topPredictions": [
            {
                "diseaseName": format_label(labels[str(int(index))]),
                "confidence": round(float(scores[index]) * 100, 2),
            }
            for index in top_indices
        ],
    }
    print(json.dumps(result))


if __name__ == "__main__":
    try:
        main()
    except Exception as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)