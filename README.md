# SkySense — Weather Dashboard

A responsive React + Tailwind CSS weather dashboard inspired by the supplied UI reference. It uses the OpenWeather current weather and 5-day forecast endpoints.

## Features

- Search weather by city name
- Current temperature, condition, city and country
- Feels-like temperature, humidity, wind speed, cloud cover, visibility and pressure
- Weather icons from OpenWeather
- 5-day forecast cards and temperature chart
- Other-city shortcuts, sunrise and sunset panel
- Loading indicator, API errors and missing-key demo notice
- Responsive desktop, tablet and mobile layouts
- Light/dark theme toggle

## Requirements

- Node.js 18+ (recommended)
- An OpenWeather API key: https://openweathermap.org/api

## Run locally

1. Extract the ZIP and open the project folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the project root (same folder as `package.json`). Copy the example:

   ```bash
   cp .env.example .env
   ```

   On Windows, you can simply duplicate `.env.example` and rename the copy to `.env`.

4. Add your API key:

   ```env
   VITE_WEATHER_API_KEY=your_actual_openweather_api_key
   ```

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite (usually http://localhost:5173).

If no key is configured, the dashboard displays sample data so you can preview the UI. Live search requires a valid API key. Newly created OpenWeather keys may take a little time to activate.

## Build for deployment

```bash
npm run build
npm run preview
```

The production-ready static site is generated in `dist/`.

## Deploy to Vercel

1. Push this project to a GitHub repository. Do not commit `.env`.
2. Import the repository into Vercel.
3. In **Project Settings → Environment Variables**, add `VITE_WEATHER_API_KEY` with your key.
4. Deploy. If you add/change the environment variable later, redeploy.

For Netlify, use `npm run build` as the build command and `dist` as the publish directory, and add the same environment variable in site settings.

## Important API-key note

Vite variables prefixed with `VITE_` are bundled into browser code and are visible to visitors. This is acceptable for a learning project, but it is **not a production secret**. For a production application, proxy OpenWeather requests through a backend/serverless function and keep the key on the server. Check your OpenWeather plan, usage limits and key restrictions.

## Tech stack

- React + Vite
- Tailwind CSS
- Recharts
- Lucide React
- OpenWeather API
