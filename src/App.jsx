import { useState, useRef } from "react";
import "./App.css";

export default function App() {
  const fileInputRef = useRef(null);

  const [image, setImage] = useState(null);
  const [compressed, setCompressed] = useState("");
  const [targetKB, setTargetKB] = useState("");
  const [originalSize, setOriginalSize] = useState(null);
  const [compressedSize, setCompressedSize] = useState(null);
  const [error, setError] = useState("");

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOriginalSize((file.size / 1024).toFixed(2));

    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result);
      setCompressed("");
      setCompressedSize(null);
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const compressToTargetSize = () => {
    if (!image) {
      setError("Please upload an image.");
      return;
    }

    if (targetKB === "") {
      setError("Target size (KB) is required.");
      return;
    }

    setError("");

    const img = new Image();
    img.src = image;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      let minQ = 0.1;
      let maxQ = 1.0;
      let bestDataUrl = "";
      let bestSize = Infinity;

      for (let i = 0; i < 10; i++) {
        const midQ = (minQ + maxQ) / 2;
        const dataUrl = canvas.toDataURL("image/jpeg", midQ);

        const sizeKB =
          (dataUrl.length * 3) / 4 / 1024;

        if (sizeKB <= targetKB) {
          bestDataUrl = dataUrl;
          bestSize = sizeKB;
          minQ = midQ;
        } else {
          maxQ = midQ;
        }
      }

      if (!bestDataUrl) {
        setError("Target size too small for this image.");
        return;
      }

      setCompressed(bestDataUrl);
      setCompressedSize(bestSize.toFixed(2));
    };
  };

  const resetAll = () => {
    setImage(null);
    setCompressed("");
    setTargetKB("");
    setOriginalSize(null);
    setCompressedSize(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="page">
      <div className="card">
        <h1>🎯 Image Compressor</h1><br></br>
        {/* <p className="subtitle">
          Target size (KB) · Dark mode · No backend
        </p> */}

        {/* Upload with preview */}
        <label className="upload-box">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
          />

          {image ? (
            <img
              src={compressed || image}
              alt="preview"
              className="upload-preview"
            />
          ) : (
            <span>Click to upload image</span>
          )}
        </label>

        {/* Popup error */}
        {error && <div className="popup">{error}</div>}

        {/* Target KB input */}
        <div className="inputs">
          <div>
            <label>Target size (KB)</label>
            <input
              type="number"
              placeholder="150"
              value={targetKB}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d*$/.test(val)) setTargetKB(val);
              }}
            />
          </div>
        </div>

        {/* Size info */}
        {originalSize && (
          <div className="size-info">
            <p>Original: {originalSize} KB</p>
            {compressedSize && (
              <p>Compressed: {compressedSize} KB</p>
            )}
          </div>
        )}

        <div className="actions">
          <button onClick={compressToTargetSize}>
            Compress to Target
          </button>

          <button className="reset-btn" onClick={resetAll}>
            Reset
          </button>
        </div>

        {compressed && (
          <div className="preview">
            <a
              href={compressed}
              download="compressed-image.jpg"
            >
              Download Compressed Image
            </a>
          </div>
        )}
      </div>
    </div>
  );
}