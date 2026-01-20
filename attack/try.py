from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
import numpy as np
from PIL import Image

model = load_model("CNN_c4l-16x16_550.h5")

def preprocess_image(img_path):
    img = Image.open(img_path).convert("L")
    img = img.resize((16, 16))
    img_array = np.array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=-1)
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

x = preprocess_image("../images/Untitled.png")
pred = model.predict(x)
predicted_class = np.argmax(pred)
print("Predicted:", predicted_class)
