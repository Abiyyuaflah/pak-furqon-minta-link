# Implementation Plan: Admin Panel Analytics (Final Production-Ready)

## 1. Objective
To build a comprehensive, privacy-compliant, high-performance, and secure Analytics dashboard.

## 2. Key Features & Insights
- **Core Metrics:** Total Visitors, Page Views, and Unique Visitors.
- **Privacy (UU PDP/GDPR):** Irreversible IP anonymization (masking the last octet) before storage. 
- **Advanced Insights:**
    - **Bounce Rate & Avg Duration:** Tracked via `sessionId` and periodic heartbeat.
    - **Top Pages & Referrers:** Content performance and traffic sources.
    - **Geo-location:** City/Country resolution via non-blocking GeoIP.
- **Bot Filtering:** Exclusion of known crawlers via User-Agent filtering.
- **Real-time Monitoring:** Active users currently on site via 30s polling.

## 3. Database Modifications (`schema.prisma`)

```prisma
model PageView {
  id          String   @id @default(cuid())
  sessionId   String?  
  path        String
  page        String
  referrer    String?
  userAgent   String?
  ipAddress   String?  // Anonymized IP (e.g., 192.168.1.0)
  country     String?
  city        String?
  device      String   @default("desktop")
  browser     String?
  os          String?
  isUnique    Boolean  @default(false)
  isBot       Boolean  @default(false)
  duration    Int      @default(0) // Incremental seconds via heartbeat
  createdAt   DateTime @default(now())

  @@index([createdAt])
  @@index([path])
  @@index([country])
  @@index([isBot])
  @@index([sessionId])
}

model DailyStats {
  id             String   @id @default(cuid())
  date           DateTime @unique
  totalViews     Int      @default(0)
  uniqueVisitors Int      @default(0)
  topPages       Json     // Array of { path: string, views: number }
  topCountries   Json     // Array of { country: string, views: number }
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  @@index([date])
}
```

## 4. Backend Implementation (Node.js/Express)

### A. Rate Limiting & Security
- **Split Rate Limiting:**
    - `/api/analytics/track` (Main): **60 requests/min** per IP (Prevents page view spam).
    - `/api/analytics/heartbeat`: **300 requests/min** per IP (Higher limit to accommodate multi-tab users and shared NAT IPs).
- **Auth:** Strict `ADMIN` middleware for all reporting/stats endpoints.
- **Bot Filtering:** Regex-based User-Agent filter (e.g., `/bot|crawler|spider|slurp|facebookexternalhit/i`).

### B. Tracking & Duration Logic
- **Heartbeat Endpoint:** `POST /api/analytics/heartbeat` increments `duration` by the heartbeat interval (30s) for the record matching `sessionId` + `path` within the last hour.
- **IP Anonymization:** `ip.split('.').slice(0, 3).join('.') + '.0'` (IPv4) or similar masking for IPv6.

### C. Data Life Cycle
- **GeoIP Background Task:** Resolve City/Country via `geoip-lite` after initial response.
- **Retention Cron:**
    - Aggregation: Move data to `DailyStats` every midnight.
    - Cleanup: `DELETE FROM PageView WHERE createdAt < NOW() - INTERVAL '90 days'`.

## 5. Frontend Implementation (React/Admin Panel)

### A. Session Management (localStorage with Manual Expiry)
To ensure accuracy across multiple tabs:
- **Write Logic:**
  ```javascript
  const session = {
    id: uuidv4(),
    expiry: Date.now() + 30 * 60 * 1000 // 30 minutes
  };
  localStorage.setItem('wdu_analytics_session', JSON.stringify(session));
  ```
- **Read/Refresh Logic:**
  ```javascript
  const getSessionId = () => {
    const raw = localStorage.getItem('wdu_analytics_session');
    if (!raw) return createNewSession();
    
    const session = JSON.parse(raw);
    if (Date.now() > session.expiry) {
      return createNewSession();
    }
    
    // Refresh expiry on activity
    session.expiry = Date.now() + 30 * 60 * 1000;
    localStorage.setItem('wdu_analytics_session', JSON.stringify(session));
    return session.id;
  };
  ```

### B. Tracking Behavior
- **On Mount:** Call `/api/analytics/track`.
- **Interval:** Every 30 seconds, if `document.visibilityState === 'visible'`, call `/api/analytics/heartbeat`.

## 6. Implementation Steps Summary
1.  **Backend:** Setup Prisma models, separate Rate Limiters, and Bot Filter.
2.  **API:** Implement `/track` (IP Anonymize) and `/heartbeat` (Duration increment).
3.  **Background:** Setup GeoIP and Cron Jobs for aggregation/cleanup.
4.  **Frontend:** Implement `localStorage` session logic and periodic heartbeat.
5.  **Dashboard:** Create UI with Recharts and `node-cache` for data speed.

## 7. Resolved Production Conflicts
- **Rate Limit Conflict:** Solved by splitting limits (Lower for track, Higher for heartbeat).
- **Session Expiry Conflict:** Solved with explicit `expiry` check and refresh logic in `localStorage`.
