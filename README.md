# Adaptive RPS

A full-stack MERN Rock-Paper-Scissors app where an adaptive AI secretly learns your post-outcome emotional & behavioral habits (**Stay**, **Shift Forward**, **Shift Backward**), explains how it self-learns live on the page, and visualizes your response table as a 3×3 heatmap.

## How the AI Works

- **3×3 Response Table**: Conditioned on the previous round's outcome (`Win`, `Loss`, `Tie` from the player's view), tracks how often you `Stay` (`0`), `Shift Forward` (`+1 mod 3`), or `Shift Backward` (`+2 mod 3`).
- **ACTIVE AI (Info-Gain)**: Evaluates expected information gain across the three possible next outcomes and selects the move that learns your habits fastest.
- **PASSIVE AI (Random)**: Selects Rock, Paper, or Scissors uniformly at random as a baseline.
- **30-Round Self-Awareness Check**: After 30 rounds, asks what you *think* you do after Wins, Losses, and Ties, then compares your perception against what the AI actually measured.

## Project Structure

```text
├── client/                  # React + Vite + Tailwind CSS + framer-motion
│   └── src/
│       ├── lib/ai.js        # Pure game & habit-inference logic
│       └── components/
│           ├── Arena.jsx
│           ├── LearnedPanel.jsx
│           ├── MoveIcon.jsx
│           ├── SelfReport.jsx
│           └── Stats.jsx
├── server/                  # Node + Express + Mongoose
│   ├── index.js
│   └── models/Session.js
├── scripts/simulate.js      # 200-round Win-Stay / Lose-Shift verification script
├── .env.example
└── package.json
```

## Local Development

1. Copy `.env.example` to `.env` (optional: add your `MONGODB_URI` if you want session persistence; the server starts cleanly without it):
   ```bash
   cp .env.example .env
   ```

2. Install dependencies (root, client, and server):
   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

3. Run client and server concurrently:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173` (proxies `/api` to `http://localhost:3001`)
   - Backend API: `http://localhost:3001`

4. Run the AI verification simulation (200 rounds):
   ```bash
   npm run simulate
   ```

## Production Build (Single Deployable Unit)

```bash
npm run build
npm start
```

Express serves `client/dist` and handles all `/api/*` routes on a single port (`PORT` or `3001`).

## Deploying to Render

1. Push this repository to GitHub/GitLab.
2. Create a new **Web Service** on [Render](https://render.com) connected to your repo.
3. Configure the service:
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. Add Environment Variables in Render:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = your MongoDB Atlas connection string *(optional — if omitted, the app runs without database persistence)*
5. Deploy! Render automatically sets `PORT`, and Express will serve both the built React app and `/api` routes from the same origin.
