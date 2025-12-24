// src/App.js
import React, { useState } from "react";
import "./App.css";
import QRScanner from "./QRScanner";

const PROD_OPTIONS = [
  { id: "prime", label: "Prime" },
  { id: "lotier_hot", label: "Lotier Hot" },
  { id: "lotier_nonhot", label: "Lotier Non Hot" },
  { id: "cd_power", label: "CD / Power Board" },
  { id: "Superfan", label: "Superfan" },
];

export default function App() {
  const [selected, setSelected] = useState(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [scannedMac, setScannedMac] = useState("");
  const [sending, setSending] = useState(false);
  const [showTick, setShowTick] = useState(false);

  // ============================
  //  SELECT PRODUCT
  // ============================
  function handleSelectOption(id) {
    if (selected) return;
    setSelected(id);
  }

  function extractMac(raw) {
    const regex = /([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/;

    const match = raw.match(regex);
    if (!match) return "";
    return match[0].replace(/-/g, ":").toLowerCase();
  }

  // ============================
  //  SEND MAC ID TO CLOUD
  // ============================
  async function handleSend() {
    if (!scannedMac) return alert("No scanned MAC ID");
    if (!selected) return alert("Select product type");

    const prodObj = PROD_OPTIONS.find((o) => o.id === selected);

    const payload = {
      macid: scannedMac.toLowerCase(),
      prod_type: prodObj.label.toLowerCase(),
    };

    const API_URL =
      "https://hge2qzguqa.execute-api.ap-south-1.amazonaws.com/productiontrack/Macid/production/track";

    setSending(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      const body = JSON.parse(json.body);

      if (body.status === "SUCCESS" && body.qoc_status === "QOC PASS") {
        setShowTick(true);

        setTimeout(() => {
          setShowTick(false);
          setScannedMac("");
        }, 1500);
      }
    } catch (err) {
      alert("Failed: " + err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="app-container">
      <h1>Hoags Production Tracking</h1>

      {/* PRODUCT SELECTION */}
      <div className="card">
        <label>Select Product Type</label>

        <div className="options">
          {PROD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              className={`option ${selected === opt.id ? "selected" : ""}`}
              onClick={() => handleSelectOption(opt.id)}
              disabled={selected && selected !== opt.id}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* SCAN QR */}
        <button
          style={{ marginTop: 12 }}
          onClick={() => setScanOpen(true)}
          disabled={!selected}
        >
          Scan QR
        </button>

        {scanOpen && (
          <div className="scanner-box">
            <QRScanner
              onScanSuccess={(data) => {
                const mac = extractMac(data);

                if (!mac) {
                  alert("Invalid QR — No valid MAC detected");
                  return;
                }

                setScannedMac(mac);
                setScanOpen(false);
              }}
              onClose={() => setScanOpen(false)}
            />
          </div>
        )}

        {/* SEND */}
        <div className="scanned">
          <input value={scannedMac} readOnly />
          <button disabled={!scannedMac || sending} onClick={handleSend}>
            {sending ? "Sending..." : "Send"}
          </button>
        </div>

        {showTick && <div className="tick">✓ QOC PASS</div>}
      </div>
    </div>
  );
}
