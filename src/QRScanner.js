// src/QRScanner.js
import React, { useEffect } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function QRScanner({ onScanSuccess, onClose }) {
  useEffect(() => {
    const html5QrCode = new Html5Qrcode("reader");

    let isRunning = false;

    // Start scanner
    html5QrCode
      .start(
        { facingMode: "environment" }, // back camera
        { fps: 10, qrbox: 250 },
        (decodedText) => {
          onScanSuccess(decodedText);

          // SAFE STOP (prevents error)
          if (isRunning) {
            html5QrCode.stop().catch(() => {});
            isRunning = false;
          }
        },
        (errMsg) => {
          console.log("QR error:", errMsg);
        }
      )
      .then(() => {
        isRunning = true;
      })
      .catch((err) => console.error("Scanner start failed:", err));

    // Cleanup when component unmounts
    return () => {
      if (isRunning) {
        html5QrCode.stop().catch(() => {});
      }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <div id="reader" style={{ width: "100%" }}></div>

      <button
        style={{
          marginTop: "10px",
          padding: "10px 20px",
          background: "red",
          color: "white",
          border: "none",
          borderRadius: "5px",
          cursor: "pointer",
        }}
        onClick={onClose}
      >
        Close Scanner
      </button>
    </div>
  );
}
