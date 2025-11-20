"use client";

import { useState } from "react";

type HealthData = {
  status: string;
  timestamp: string;
  uptime: {
    seconds: number;
    formatted: string;
  };
  system: {
    hostname: string;
    platform: string;
    release: string;
    cpus: number;
    totalMemory: string;
    freeMemory: string;
    loadAverage: number[];
  };
};

export default function HealthCheckPanel() {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async () => {
    // If data is already visible, hide on re-click
    if (data && !loading) {
      setData(null);
      setError(null);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/healthz");
      if (!res.ok) throw new Error(`Status ${res.status}`);

      const json = await res.json();
      setData(json);
    } catch (e) {
      setError("Failed to load health information");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="card"
      style={{ marginTop: "1.5rem" }}>
      {/* Header + Button */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1rem",
        }}>
        <h2
          className="card-title"
          style={{ marginBottom: 0 }}>
          System Health
        </h2>

        <button
          className="button button-primary"
          onClick={handleCheck}
          disabled={loading}>
          {loading ? "Checking..." : data ? "Close" : "Check Health"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="error-alert"
          style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      {/* Instruction when no data */}
      {!error && !loading && !data && <p style={{ fontSize: "0.9rem", color: "green " }}>Click "Check Health" to view system and uptime details.</p>}

      {/* Data Panel */}
      {data && (
        <>
          <div
            className="stats-grid"
            style={{ marginTop: "0.5rem" }}>
            <div className="stat-card">
              <div className="stat-label">Status</div>
              <div
                className="stat-value"
                style={{
                  color: data.status === "OK" ? "#16a34a" : "#dc2626",
                }}>
                {data.status}
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-label">Uptime</div>
              <div className="stat-value">{data.uptime.formatted}</div>
            </div>

            <div className="stat-card">
              <div className="stat-label">CPU Cores</div>
              <div className="stat-value">{data.system.cpus}</div>
            </div>
          </div>

          <div
            style={{
              marginTop: "1rem",
              fontSize: "0.9rem",
              background: "#f3f4f6",
              padding: "0.75rem",
              borderRadius: "8px",
            }}>
            <div>
              <strong>Hostname:</strong> {data.system.hostname}
            </div>
            <div>
              <strong>Platform:</strong> {data.system.platform} {data.system.release}
            </div>
            <div>
              <strong>Total Memory:</strong> {data.system.totalMemory}
            </div>
            <div>
              <strong>Free Memory:</strong> {data.system.freeMemory}
            </div>
            <div>
              <strong>Load Average:</strong> {data.system.loadAverage.join(", ")}
            </div>
            <div>
              <strong>Last Checked:</strong> {new Date(data.timestamp).toLocaleString()}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
