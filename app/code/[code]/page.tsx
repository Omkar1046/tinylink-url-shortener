"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Link } from "@/types/link";

export default function StatsPage() {
  const params = useParams();
  const code = params.code as string;

  const [link, setLink] = useState<Link | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  useEffect(() => {
    const fetchLink = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/links/${code}`);

        if (response.ok) {
          const data = await response.json();
          setLink(data);
        } else if (response.status === 404) {
          setError("Link not found");
        } else {
          setError("Failed to load link stats");
        }
      } catch {
        setError("Failed to load link stats");
      } finally {
        setLoading(false);
      }
    };

    if (code) fetchLink();
  }, [code]);

  const copyToClipboard = (text: string, e: any) => {
    navigator.clipboard.writeText(text);
    const btn = e.currentTarget;
    const original = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => (btn.textContent = original), 1800);
  };

  if (loading)
    return (
      <div className="loading-screen">
        Loading...
        <style jsx>{`
          .loading-screen {
            display: flex;
            justify-content: center;
            align-items: center;
            height: 80vh;
            font-size: 1.3rem;
            font-weight: 600;
          }
        `}</style>
      </div>
    );

  if (error || !link)
    return (
      <div className="container">
        <div className="card">
          <p className="error-alert">{error}</p>
          <a
            href="/"
            className="button button-primary">
            Back to Dashboard
          </a>
        </div>

        <style jsx>{`
          .container {
            width: 90%;
            max-width: 900px;
            margin: auto;
            padding: 30px 0;
          }
          .card {
            background: #fff;
            padding: 25px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
          }
          .error-alert {
            background: #dc2626;
            color: white;
            padding: 12px;
            border-radius: 8px;
            text-align: center;
            margin-bottom: 20px;
          }
          .button {
            display: inline-block;
            padding: 10px 14px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
          }
          .button-primary {
            background: #2563eb;
            color: white;
          }
        `}</style>
      </div>
    );

  return (
    <div className="container">
      <div className="card">
        <h1 className="card-title">Link Statistics</h1>

        {/* Short Code */}
        <div className="form-group">
          <label className="form-label">Short Code</label>
          <div className="input-row">
            <input
              readOnly
              className="form-input"
              value={link.code}
            />
            <button
              className="button button-secondary"
              onClick={(e) => copyToClipboard(link.code, e)}>
              Copy
            </button>
          </div>
        </div>

        {/* Short URL */}
        <div className="form-group">
          <label className="form-label">Short URL</label>
          <div className="input-row">
            <input
              readOnly
              className="form-input"
              value={`${baseUrl}/${link.code}`}
            />
            <button
              className="button button-secondary"
              onClick={(e) => copyToClipboard(`${baseUrl}/${link.code}`, e)}>
              Copy
            </button>
          </div>
        </div>

        {/* Target URL */}
        <div className="form-group">
          <label className="form-label">Target URL</label>
          <input
            readOnly
            className="form-input"
            value={link.targetUrl}
          />
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <p className="stat-label">Total Clicks</p>
            <p className="stat-value">{link.totalClicks}</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Created At</p>
            <p className="stat-value">{new Date(link.createdAt).toLocaleString()}</p>
          </div>

          <div className="stat-card">
            <p className="stat-label">Last Clicked</p>
            <p className="stat-value">{link.lastClickedAt ? new Date(link.lastClickedAt).toLocaleString() : "Never"}</p>
          </div>
        </div>

        <a
          href="/"
          className="button button-primary back-btn">
          Back to Dashboard
        </a>
      </div>

      <style jsx>{`
        .container {
          width: 90%;
          max-width: 900px;
          margin: auto;
          padding: 40px 0;
        }

        .card {
          background: white;
          padding: 30px;
          border-radius: 14px;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.08);
        }

        .card-title {
          font-size: 1.8rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 25px;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-label {
          font-weight: 600;
          margin-bottom: 8px;
          display: block;
        }

        .form-input {
          width: 100%;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          background: #f9fafb;
        }

        .input-row {
          display: flex;
          gap: 10px;
        }

        .button {
          padding: 10px 14px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
        }

        .button-primary {
          background: #2563eb;
          color: white;
        }

        .button-secondary {
          background: #111827;
          color: white;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin-top: 25px;
        }

        .stat-card {
          background: #f3f4f6;
          padding: 18px;
          border-radius: 10px;
          text-align: center;
        }

        .stat-label {
          color: #6b7280;
          font-size: 0.9rem;
        }

        .stat-value {
          font-size: 1.2rem;
          font-weight: 700;
          margin-top: 4px;
        }

        .back-btn {
          display: inline-block;
          margin-top: 22px;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .input-row {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}
