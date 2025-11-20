"use client";

import { useState, useEffect } from "react";
import { Link } from "@/types/link";
import HealthCheckPanel from "./healthCheck/healthcheckPanel";

export default function Dashboard() {
  const [links, setLinks] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ targetUrl: "", code: "" });
  const [formErrors, setFormErrors] = useState<{ targetUrl?: string; code?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const baseUrl = typeof window !== "undefined" ? window.location.origin : "";

  // Fetch all links
  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/links");
      if (response.ok) {
        const data = await response.json();
        setLinks(data);
      } else {
        setErrorMessage("Failed to load links");
      }
    } catch (error) {
      setErrorMessage("Failed to load links");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  // Validate form
  const validateForm = () => {
    const errors: { targetUrl?: string; code?: string } = {};

    if (!formData.targetUrl.trim()) {
      errors.targetUrl = "URL is required";
    } else {
      try {
        new URL(formData.targetUrl);
      } catch {
        errors.targetUrl = "Invalid URL format";
      }
    }

    if (formData.code.trim()) {
      const codeRegex = /^[A-Za-z0-9]{6,8}$/;
      if (!codeRegex.test(formData.code)) {
        errors.code = "Code must be 6-8 alphanumeric characters";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetUrl: formData.targetUrl,
          code: formData.code.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage(`Link created successfully! Short URL: ${data.shortUrl}`);
        setFormData({ targetUrl: "", code: "" });
        setShowForm(false);
        fetchLinks();
      } else {
        if (response.status === 409) {
          setFormErrors({ code: "This code already exists" });
        } else {
          setErrorMessage(data.error || "Failed to create link");
        }
      }
    } catch (error) {
      setErrorMessage("Failed to create link");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete
  const handleDelete = async (code: string) => {
    if (!confirm("Are you sure you want to delete this link?")) {
      return;
    }

    try {
      setErrorMessage("");
      const response = await fetch(`/api/links/${code}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (response.ok) {
        // Remove the deleted link from the list immediately for better UX
        setLinks(links.filter((link) => link.code !== code));
        setSuccessMessage("Link deleted successfully");
        setTimeout(() => setSuccessMessage(""), 3000);
      } else {
        setErrorMessage(data.error || "Failed to delete link");
      }
    } catch (error) {
      console.error("Delete error:", error);
      setErrorMessage("Failed to delete link. Please try again.");
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Filter links
  const filteredLinks = links.filter((link) => {
    const query = searchQuery.toLowerCase();
    return link.code.toLowerCase().includes(query) || link.targetUrl.toLowerCase().includes(query);
  });

  return (
    <div>
      <header className="header">
        <div className="container">
          <div className="header-content">
            <a
              href="/"
              className="logo">
              TinyLink
            </a>
            <nav className="nav">
              <a
                href="/"
                className="nav-link">
                Dashboard
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main className="container">
        {successMessage && (
          <div className="success-message">
            <span>✓</span>
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && <div className="error-alert">{errorMessage}</div>}

        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h1 className="card-title">URL Shortener</h1>
            {!showForm && (
              <button
                className="button button-primary"
                onClick={() => setShowForm(true)}>
                + Add Link
              </button>
            )}
          </div>

          {showForm && (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Target URL *</label>
                <input
                  type="url"
                  className={`form-input ${formErrors.targetUrl ? "error" : ""}`}
                  value={formData.targetUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, targetUrl: e.target.value });
                    setFormErrors({ ...formErrors, targetUrl: undefined });
                  }}
                  placeholder="https://example.com"
                  disabled={submitting}
                />
                {formErrors.targetUrl && <div className="error-message">{formErrors.targetUrl}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Custom Code (optional, 6-8 alphanumeric)</label>
                <input
                  type="text"
                  className={`form-input ${formErrors.code ? "error" : ""}`}
                  value={formData.code}
                  onChange={(e) => {
                    setFormData({ ...formData, code: e.target.value });
                    setFormErrors({ ...formErrors, code: undefined });
                  }}
                  placeholder="Leave empty for auto-generated"
                  disabled={submitting}
                />
                {formErrors.code && <div className="error-message">{formErrors.code}</div>}
              </div>

              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={submitting}>
                  {submitting ? "Creating..." : "Create Link"}
                </button>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ targetUrl: "", code: "" });
                    setFormErrors({});
                  }}
                  disabled={submitting}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>

        <HealthCheckPanel />

        <div className="card">
          <h2 className="card-title">All Links</h2>

          {links.length > 0 && (
            <div className="search-container">
              <input
                type="text"
                className="search-input"
                placeholder="Search by code or URL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          )}

          {loading ? (
            <div className="loading">Loading...</div>
          ) : filteredLinks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">🔗</div>
              <p>{searchQuery ? "No links found matching your search" : "No links yet. Create your first short link above!"}</p>
            </div>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Short Code</th>
                    <th>Target URL</th>
                    <th>Total Clicks</th>
                    <th>Last Clicked</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLinks.map((link) => (
                    <tr key={link.code}>
                      <td className="code-cell">
                        <a
                          href={`${baseUrl}/${link.code}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ textDecoration: "none", color: "inherit" }}>
                          {link.code}
                        </a>
                      </td>
                      <td
                        className="url-cell"
                        title={link.targetUrl}>
                        {link.targetUrl}
                      </td>
                      <td>{link.totalClicks}</td>
                      <td>{link.lastClickedAt ? new Date(link.lastClickedAt).toLocaleString() : "Never"}</td>
                      <td className="actions-cell">
                        <button
                          className="button button-secondary button-small"
                          onClick={(e) => {
                            const shortUrl = `${baseUrl}/${link.code}`;
                            copyToClipboard(shortUrl);
                            const btn = e.currentTarget;
                            btn.textContent = "Copied!";
                            btn.classList.add("copied");
                            setTimeout(() => {
                              btn.textContent = "Copy";
                              btn.classList.remove("copied");
                            }, 2000);
                          }}>
                          Copy
                        </button>
                        <a
                          href={`/code/${link.code}`}
                          className="button button-primary button-small"
                          style={{ textDecoration: "none" }}>
                          Stats
                        </a>
                        <button
                          className="button button-danger button-small"
                          onClick={() => handleDelete(link.code)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
