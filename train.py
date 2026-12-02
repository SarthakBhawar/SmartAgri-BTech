"""
=============================================================
 Tomato Leaf Disease Detector — Model Training Script
 Dataset: 1,609 JPG images across 10 disease classes
 Model: MobileNetV2 Transfer Learning (ImageNet weights)
 Output: models/tomato_disease_model.h5 + models/labels.json
=============================================================

Run:
    cd backend/ml
    python train.py

Requirements:
    pip install -r requirements.txt
"""

import os
import sys
import json
import numpy as np

# ─── Step 0: Verify dataset exists ───────────────────────────
DATASET_DIR = os.path.join(os.path.dirname(__file__), "TomatoDataset")
MODELS_DIR  = os.path.join(os.path.dirname(__file__), "models")

if not os.path.exists(DATASET_DIR):
    print(f"\n❌  Dataset folder not found at: {DATASET_DIR}")
    print("    Expected folder structure:")
    print("      backend/ml/TomatoDataset/")
    print("        ├── Tomato___Bacterial_spot/")
    print("        ├── Tomato___Early_blight/")
    print("        └── ... (10 class folders)")
    sys.exit(1)

os.makedirs(MODELS_DIR, exist_ok=True)

# ─── Step 1: Imports (after confirming dataset) ───────────────
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import (
    Dense, Dropout, GlobalAveragePooling2D, BatchNormalization
)
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import (
    EarlyStopping, ReduceLROnPlateau, ModelCheckpoint
)
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.utils.class_weight import compute_class_weight
from sklearn.metrics import classification_report, confusion_matrix

# ─── Step 2: Configuration ────────────────────────────────────
IMAGE_SIZE   = (224, 224)
BATCH_SIZE   = 16          # small batch for CPU compatibility
EPOCHS       = 15
FINE_TUNE_AT = 100         # unfreeze MobileNetV2 from this layer onward
SEED         = 42

tf.random.set_seed(SEED)
np.random.seed(SEED)

print("=" * 60)
print(" TOMATO LEAF DISEASE DETECTOR — TRAINING")
print("=" * 60)
print(f" Dataset path : {DATASET_DIR}")
print(f" Image size   : {IMAGE_SIZE}")
print(f" Batch size   : {BATCH_SIZE}")
print(f" Epochs       : {EPOCHS}")
print(f" TF version   : {tf.__version__}")
print("=" * 60)

# ─── Step 3: Dataset analysis ─────────────────────────────────
classes = sorted([
    d for d in os.listdir(DATASET_DIR)
    if os.path.isdir(os.path.join(DATASET_DIR, d))
])

print("\n📊 DATASET ANALYSIS")
print("-" * 50)
total_images = 0
class_counts = {}
for cls in classes:
    cls_path = os.path.join(DATASET_DIR, cls)
    count = len([f for f in os.listdir(cls_path) if f.lower().endswith(('.jpg', '.jpeg', '.png'))])
    class_counts[cls] = count
    total_images += count
    print(f"  {cls:<55} : {count:>4} images")

print("-" * 50)
print(f"  {'TOTAL':<55} : {total_images:>4} images")
print(f"  Classes      : {len(classes)}")
print(f"  Train split  : ~{int(total_images * 0.8)} images (80%)")
print(f"  Val split    : ~{int(total_images * 0.2)} images (20%)")

most_common  = max(class_counts, key=class_counts.get)
least_common = min(class_counts, key=class_counts.get)
imbalance    = class_counts[most_common] / class_counts[least_common]
print(f"\n  ⚠️  Class imbalance ratio: {imbalance:.1f}x  ({most_common}: {class_counts[most_common]} vs {least_common}: {class_counts[least_common]})")
print("  → Using class_weight balancing to handle imbalance.")

# ─── Step 4: Data generators with augmentation ────────────────
print("\n🔧 Setting up data generators...")

train_datagen = ImageDataGenerator(
    rescale=1.0 / 255,
    rotation_range=30,
    width_shift_range=0.15,
    height_shift_range=0.15,
    shear_range=0.15,
    zoom_range=0.20,
    horizontal_flip=True,
    brightness_range=[0.8, 1.2],
    fill_mode="nearest",
    validation_split=0.20
)

val_datagen = ImageDataGenerator(
    rescale=1.0 / 255,
    validation_split=0.20
)

train_gen = train_datagen.flow_from_directory(
    DATASET_DIR,
    target_size=IMAGE_SIZE,
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="training",
    seed=SEED,
    shuffle=True
)

val_gen = val_datagen.flow_from_directory(
    DATASET_DIR,
    target_size=IMAGE_SIZE,
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="validation",
    seed=SEED,
    shuffle=False
)

num_classes = len(train_gen.class_indices)
print(f"  Train batches : {len(train_gen)}")
print(f"  Val batches   : {len(val_gen)}")
print(f"  Classes found : {num_classes}")

# Save class labels: {0: "Tomato___Bacterial_spot", 1: "Tomato___Early_blight", ...}
idx_to_class = {str(v): k for k, v in train_gen.class_indices.items()}
labels_path  = os.path.join(MODELS_DIR, "labels.json")
with open(labels_path, "w") as f:
    json.dump(idx_to_class, f, indent=2)
print(f"  ✅ Class labels saved → {labels_path}")
print(f"  Labels: {idx_to_class}")

# ─── Step 5: Compute class weights ────────────────────────────
print("\n⚖️  Computing class weights...")
y_train    = train_gen.classes
cls_names  = list(train_gen.class_indices.keys())
cls_weights = compute_class_weight(
    class_weight="balanced",
    classes=np.unique(y_train),
    y=y_train
)
class_weight_dict = dict(enumerate(cls_weights))
print("  Class weights computed:")
for idx, w in class_weight_dict.items():
    print(f"    [{idx}] {cls_names[idx]:<50} weight={w:.3f}")

# ─── Step 6: Build MobileNetV2 transfer learning model ────────
print("\n🧠 Building MobileNetV2 model...")

base_model = MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(224, 224, 3)
)
# Phase 1: Freeze entire base
base_model.trainable = False
print(f"  Base model layers : {len(base_model.layers)}")
print("  Phase 1: All base layers frozen (feature extraction)")

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = BatchNormalization()(x)
x = Dense(512, activation="relu")(x)
x = Dropout(0.4)(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.3)(x)
predictions = Dense(num_classes, activation="softmax")(x)

model = Model(inputs=base_model.input, outputs=predictions)

model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

total_params     = model.count_params()
trainable_params = sum([tf.size(w).numpy() for w in model.trainable_weights])
print(f"  Total parameters     : {total_params:,}")
print(f"  Trainable parameters : {trainable_params:,}")

# ─── Step 7: Callbacks ────────────────────────────────────────
checkpoint_path = os.path.join(MODELS_DIR, "best_checkpoint.h5")
callbacks = [
    EarlyStopping(
        monitor="val_accuracy",
        patience=4,
        restore_best_weights=True,
        verbose=1
    ),
    ReduceLROnPlateau(
        monitor="val_loss",
        factor=0.3,
        patience=2,
        min_lr=1e-6,
        verbose=1
    ),
    ModelCheckpoint(
        checkpoint_path,
        monitor="val_accuracy",
        save_best_only=True,
        verbose=1
    )
]

# ─── Step 8: Phase 1 — Train classification head ──────────────
print("\n🚀 PHASE 1 TRAINING — Classification head (base frozen)")
print("-" * 60)

history = model.fit(
    train_gen,
    epochs=EPOCHS,
    validation_data=val_gen,
    class_weight=class_weight_dict,
    callbacks=callbacks,
    verbose=1
)

best_val_acc_p1 = max(history.history["val_accuracy"])
print(f"\n  ✅ Phase 1 best validation accuracy: {best_val_acc_p1 * 100:.2f}%")

# ─── Step 9: Phase 2 — Fine-tune upper layers ─────────────────
print(f"\n🔓 PHASE 2 FINE-TUNING — Unfreezing layers from {FINE_TUNE_AT} onward")
base_model.trainable = True
for layer in base_model.layers[:FINE_TUNE_AT]:
    layer.trainable = False

fine_tune_params = sum([tf.size(w).numpy() for w in model.trainable_weights])
print(f"  Trainable parameters after unfreeze: {fine_tune_params:,}")

model.compile(
    optimizer=Adam(learning_rate=0.0001),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

history_ft = model.fit(
    train_gen,
    epochs=8,
    validation_data=val_gen,
    class_weight=class_weight_dict,
    callbacks=callbacks,
    verbose=1
)

best_val_acc_p2 = max(history_ft.history["val_accuracy"])
print(f"\n  ✅ Phase 2 best validation accuracy: {best_val_acc_p2 * 100:.2f}%")

# ─── Step 10: Evaluate on validation set ─────────────────────
print("\n📈 EVALUATION ON VALIDATION SET")
print("-" * 60)

val_gen.reset()
y_pred_probs = model.predict(val_gen, verbose=1)
y_pred       = np.argmax(y_pred_probs, axis=1)
y_true       = val_gen.classes[:len(y_pred)]

final_val_loss, final_val_acc = model.evaluate(val_gen, verbose=0)
print(f"\n  Final Validation Accuracy : {final_val_acc * 100:.2f}%")
print(f"  Final Validation Loss     : {final_val_loss:.4f}")

print("\n  Classification Report:")
print(classification_report(
    y_true, y_pred,
    target_names=cls_names,
    digits=3
))

print("  Confusion Matrix:")
cm = confusion_matrix(y_true, y_pred)
print(cm)

# ─── Step 11: Save final model ────────────────────────────────
model_path = os.path.join(MODELS_DIR, "tomato_disease_model.h5")
model.save(model_path)
print(f"\n  ✅ Final model saved → {model_path}")

# Clean up checkpoint
if os.path.exists(checkpoint_path):
    os.remove(checkpoint_path)

print("\n" + "=" * 60)
print(" ✅ TRAINING COMPLETE")
print("=" * 60)
print(f"  Model  : {model_path}")
print(f"  Labels : {labels_path}")
print(f"  Val Accuracy: {final_val_acc * 100:.2f}%")
print("\n  Next step:")
print("  python predict_server.py")
print("=" * 60)
