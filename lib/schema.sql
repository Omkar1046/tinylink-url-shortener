-- Create the links table
CREATE TABLE IF NOT EXISTS links (
  code VARCHAR(8) PRIMARY KEY,
  target_url TEXT NOT NULL,
  total_clicks INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_clicked_at TIMESTAMP NULL
);

-- Create index on code for faster lookups
CREATE INDEX IF NOT EXISTS idx_links_code ON links(code);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_links_created_at ON links(created_at DESC);


