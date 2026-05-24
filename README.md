# 🔮 SKY - The Website Critic

> "I review websites and hurt feelings professionally."

SKY is an AI-powered, interactive web application that provides brutally honest design and UI/UX critiques for any website. Designed with a sleek, premium dark-mode interface and an animated mascot, SKY turns design critique into an engaging, gamified experience.

---

## 🚀 Key Features

*   **🔥 Brutal Design Roasts:** Generates sharp, sarcastic, yet highly accurate design reviews of any website using advanced LLM reasoning.
*   **🧠 Structured UI/UX Insights:** Delivers granular, actionable takeaways beyond the initial roast:
    *   **Design Insight:** Core UI/UX failures and why they matter.
    *   **Actionable Fix:** Clear, immediate technical or visual fixes.
    *   **Bold Idea:** Creative concepts to make the website stand out.
*   **🛡️ Hijack-Resistant Site Validation:** Implements a custom two-step validation pipeline (combining custom DNS checks via public Google/Cloudflare resolvers with standard HTTP probes) to filter out fake domains, support local hostnames (`localhost`), and bypass ISP-level DNS hijacking.
*   **🎭 Animated Mascot Integration:** A responsive mascot ("Sky") that reacts to the application's state:
    *   `Idle` (ready to roast)
    *   `Thinking` (analyzing pages with custom funny logger statuses)
    *   `Roasting` (delivering the verdict)
    *   `Excited` (displaying detailed insights)
*   **✨ Premium Glassmorphic UI:** Built with custom Tailwind configurations, glowing card borders, a responsive design, custom scrollbars, and fluid float keyframe animations.

---

## 🛠️ Tech Stack

*   **Framework:** [Next.js 14](https://nextjs.org/) (App Router, Route Handlers)
*   **Library:** React 18
*   **Styling:** Tailwind CSS (Custom themes, gradients, and scrollbars)
*   **AI Integration:** OpenRouter API (dynamic model orchestration)
*   **Mascot Illustrations:** Custom SVG / PNG assets

---

## 🧠 Technical Highlights & Architecture

### 1. Robust DNS-over-System Resolver Pipeline
To determine if a website is valid before calling the AI API, the backend employs a hybrid DNS and HTTP validator in `app/api/check/route.js`:
*   **DNS Check:** To prevent ISPs from hijacking non-existent domains (NXDOMAIN) and redirecting them to search/parking pages (which return a false-positive `200 OK`), the system queries public resolvers (`8.8.8.8` & `1.1.1.1`) directly.
*   **Local Host Fallback:** Supports local development testing by falling back to the standard system resolver if a local address (like `localhost` or `.local`) is entered.
*   **HTTP Fallback Probe:** Probes the target server using a browser-like `User-Agent` to circumvent generic curl-blocking, trying a fast `HEAD` request first and falling back to `GET`.

### 2. Multi-Stage Async LLM Calls
To optimize latency and token consumption, SKY fetches critiques in two distinct stages:
1.  **Stage 1 (Roast):** Fast, witty, 2-3 sentence roast.
2.  **Stage 2 (Insights):** Triggered on-demand. Deeper analysis parsed into individual structural blocks (Insight, Fix, Idea) on the frontend for high readability.

---

## 💻 Getting Started

### Prerequisites

*   Node.js (v18.x or later)
*   npm or yarn

### Installation

1.  **Clone the Repository:**
    ```bash
    git clone https://github.com/your-username/sky-critic.git
    cd sky-critic
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env.local` file in the root directory:
    ```env
    OPENROUTER_API_KEY=your_openrouter_api_key_here
    ```

4.  **Run Development Server:**
    ```bash
    npm run dev
    ```

5.  **View the App:**
    Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```text
├── app/
│   ├── api/
│   │   ├── check/
│   │   │   └── route.js      # Robust DNS/HTTP website exist validator
│   │   └── roast/
│   │       └── route.js      # OpenRouter API communication handler
│   ├── fonts/                # Custom local typography (Geist Sans/Mono)
│   ├── globals.css           # Premium background mesh & keyframe animations
│   ├── layout.js             # HTML metadata and global layouts
│   └── page.js               # Core app interface & state machine
├── public/
│   └── sky/                  # Character illustrations & logos
```

---

## 🔮 Future Enhancements

*   **Multimodal Analysis:** Capture actual screenshots using headless Puppeteer/Playwright and supply them to Vision LLMs for visual design feedback.
*   **Voice Integration:** Utilize Text-to-Speech (TTS) models to allow Sky to dictate critiques out loud.
*   **Issue Exporting:** Allow users to export design fixes directly as GitHub Issues or Trello cards.
