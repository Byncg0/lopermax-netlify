<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lopermax AI</title>
  <style>
    :root {
      --bg: #0f172a;
      --panel: #1e293b;
      --border: #334155;
      --text: #f8fafc;
      --muted: #94a3b8;
      --accent: #3b82f6;
      --accent-hover: #2563eb;
      --user-msg: #2563eb;
      --ai-msg: #1e293b;
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      flex-direction: column;
      height: 100dvh;
    }

    header {
      background: var(--panel);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: 700;
      font-size: 1.15rem;
    }

    .badge {
      background: rgba(59, 130, 246, 0.2);
      color: #60a5fa;
      font-size: 0.75rem;
      padding: 2px 8px;
      border-radius: 999px;
      border: 1px solid rgba(59, 130, 246, 0.4);
    }

    #chat-container {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      max-width: 860px;
      width: 100%;
      margin: 0 auto;
    }

    .message {
      max-width: 82%;
      padding: 12px 16px;
      border-radius: 14px;
      line-height: 1.5;
      font-size: 0.96rem;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .user-message {
      background: var(--user-msg);
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }

    .ai-message {
      background: var(--ai-msg);
      border: 1px solid var(--border);
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }

    .gen-img {
      max-width: 100%;
      width: 380px;
      border-radius: 10px;
      margin-top: 8px;
      display: block;
      border: 1px solid var(--border);
    }

    .dl-link {
      display: inline-block;
      margin-top: 8px;
      color: #60a5fa;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .dl-link:hover { text-decoration: underline; }

    .input-wrapper {
      background: var(--panel);
      border-top: 1px solid var(--border);
      padding: 12px 16px;
    }

    .input-bar {
      max-width: 860px;
      margin: 0 auto;
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .mode-btn {
      background: var(--bg);
      border: 1px solid var(--border);
      color: var(--muted);
      padding: 10px 12px;
      border-radius: 10px;
      cursor: pointer;
      font-size: 0.85rem;
      font-weight: 600;
      white-space: nowrap;
      transition: all 0.15s;
    }

    .mode-btn.active {
      background: rgba(59, 130, 246, 0.2);
      border-color: var(--accent);
      color: #60a5fa;
    }

    #user-input {
      flex: 1;
      background: var(--bg);
      border: 1px solid var(--border);
      color: var(--text);
      padding: 11px 14px;
      border-radius: 10px;
      font-size: 0.96rem;
      outline: none;
    }

    #user-input:focus { border-color: var(--accent); }

    #send-btn {
      background: var(--accent);
      color: white;
      border: none;
      padding: 11px 18px;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
    }

    #send-btn:hover { background: var(--accent-hover); }
    #send-btn:disabled { opacity: 0.5; cursor: not-allowed; }
  </style>
</head>
<body>
