# RadioGuessr — Development Plan

## 1. Project Overview

RadioGuessr is a geography-based multiplayer-ready radio guessing game inspired by GeoGuessr.

Players listen to live radio stations from different parts of the world and attempt to identify the station's geographical origin by using audio clues.

Players select their guesses on an interactive world map and receive scores based on the geographical distance between their guesses and the actual station locations.

### Core Gameplay Loop

1. Start a new game.
2. Listen to a randomly selected radio station.
3. Analyze the audio and identify its likely geographical origin.
4. Place a guess on the interactive world map.
5. Submit the guess.
6. Calculate the distance and score.
7. Continue to the next round.
8. View the final game results.

---

## 2. Technology Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router DOM
- Leaflet
- React Leaflet
- HTML5 Audio API
- Fetch API

### Backend

- Python
- FastAPI
- SQLAlchemy
- PostgreSQL
- Supabase PostgreSQL
- Supabase Authentication
- Radio Browser API

### Development Tools

- Git and GitHub
- VS Code
- Bruno / API testing tools
- DataGrip
- CMD / Windows Terminal

---

## 3. Current Project Status

### Frontend

| Feature | Status |
|---|---|
| Landing Page | Completed |
| Dashboard UI | Completed |
| New Game Configuration | Completed |
| Classic Mode Selection | Completed |
| Country Challenge Selection | Completed |
| Audio Player | Completed |
| Interactive World Map | Completed |
| Guess Selection | Completed |
| Guess Submission | Completed |
| Map Lock After Submission | Completed |
| Distance Calculation | Completed |
| Round Scoring | Completed |
| Multi-Round Gameplay | Completed |
| Cumulative Score | Completed |
| Final Game Summary | Completed |
| API Service Foundation | Implemented |
| Backend Game Integration | Pending |
| Authentication UI Integration | Pending |
| Game History | Pending |
| Leaderboard | Pending |

**Important:** Current gameplay uses mock station data and frontend-side scoring. These must eventually be replaced by actual backend responses.

### Backend

| Feature | Status |
|---|---|
| FastAPI Setup | Completed |
| PostgreSQL Connection | Completed |
| SQLAlchemy Integration | Completed |
| Database Models | Completed |
| User Model | Completed |
| Game Model | Completed |
| Round Model | Completed |
| Supabase Authentication Integration | Implemented |
| JWT Authentication | Implemented |
| Game Creation API | Implemented |
| Game Retrieval API | Implemented |
| Random Round Generation | Implemented |
| Radio Browser API Integration | Implemented |
| Station Discovery and Failover | Implemented |
| Guess Submission API | Implemented |
| Haversine Distance Calculation | Implemented |
| Server-Side Scoring | Implemented |
| Duplicate Guess Prevention | Implemented |
| Game Ownership Validation | Implemented |
| Five-Round Game Lifecycle | Implemented |

Backend functionality has been tested during development. Recheck the API contracts before connecting the frontend.

---

## 4. Frontend Development Roadmap

The frontend agent is responsible for continuing frontend development.

### Phase 1 — Frontend Stabilization

- Review the existing frontend implementation.
- Preserve all working functionality.
- Fix existing bugs without unnecessary rewrites.
- Improve component organization where justified.
- Ensure TypeScript types remain consistent.
- Avoid unnecessary dependencies.

### Phase 2 — Dashboard Improvements

- Improve dashboard data presentation.
- Prepare dashboard components for real API responses.
- Add loading, empty, and error states.
- Prepare recent games for backend integration.
- Prepare game statistics for real data.

### Phase 3 — Game Experience Improvements

- Improve the gameplay interface.
- Ensure audio player state resets correctly between rounds.
- Handle unavailable or invalid radio streams.
- Prevent duplicate guess submissions.
- Display round results clearly.
- Improve transitions between rounds.
- Support both Classic and Country Challenge modes.

### Phase 4 — Authentication Interface

- Implement Supabase authentication UI.
- Add login and registration screens.
- Add logout functionality.
- Maintain authentication state.
- Protect authenticated routes.
- Handle expired sessions.

Do not bypass backend authentication or expose secret credentials in frontend code.

### Phase 5 — Backend Integration

Replace mock gameplay data with actual API responses.

Integrate the following endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health check |
| GET | `/api/users/me` | Current user |
| POST | `/api/games/` | Create a game |
| GET | `/api/games/` | Retrieve games |
| GET | `/api/games/{game_id}` | Retrieve a specific game |
| POST | `/api/games/{game_id}/rounds/random` | Generate a round |
| POST | `/api/rounds/{round_id}/guess` | Submit a guess |

Before implementing each integration:

1. Inspect the actual backend request schema.
2. Inspect the actual response schema.
3. Define or update TypeScript interfaces.
4. Implement the API request.
5. Handle loading and error states.
6. Test the complete flow.

**Important:** The backend currently requires authentication for protected game endpoints. Complete authentication integration before calling those endpoints.

### Phase 6 — Game History

- Retrieve completed games from the backend.
- Display previous game sessions.
- Show total scores.
- Display game completion dates.
- Provide access to previous game summaries.

### Phase 7 — Leaderboard

- Display player rankings.
- Retrieve leaderboard data from the backend.
- Show player scores.
- Support ranking by total score.
- Prepare for future global and friends-based leaderboards.

---

## 5. Backend Development Roadmap

Backend development should focus on completing and validating the existing implementation rather than rebuilding working functionality.

### Phase 1 — API Validation

- Review all existing API endpoints.
- Verify request and response schemas.
- Validate error responses.
- Check authentication dependencies.
- Test game ownership restrictions.

### Phase 2 — Authentication

- Finalize Supabase authentication flow.
- Validate JWT handling.
- Ensure user identity is mapped correctly.
- Test expired and invalid tokens.
- Ensure protected endpoints reject unauthorized requests.

### Phase 3 — Gameplay API

- Validate game creation.
- Validate random round generation.
- Verify station metadata.
- Validate guess submission.
- Verify scoring consistency.
- Ensure completed games cannot accept additional guesses.

### Phase 4 — Game History and Leaderboard APIs

- Add or finalize game history endpoints.
- Prepare leaderboard queries.
- Optimize database queries.
- Add pagination where appropriate.

### Phase 5 — Reliability

- Improve station discovery reliability.
- Handle unavailable streams.
- Improve API error handling.
- Validate database transactions.
- Add appropriate logging.
- Test edge cases.

---

## 6. Important Development Rules

These rules apply to all contributors and coding agents.

### Frontend Rules

1. Do not rebuild the existing frontend from scratch.
2. Preserve the existing React, TypeScript, and Vite architecture.
3. Preserve the existing folder structure.
4. Do not move or rename files without approval.
5. Do not change working import paths without verifying the actual file locations.
6. Do not introduce unnecessary libraries.
7. Use TypeScript interfaces for API data.
8. Keep reusable UI components modular.
9. Handle loading, error, and empty states.
10. Do not hardcode production API credentials.
11. Keep the existing dark visual theme consistent.
12. Do not replace backend functionality with duplicate frontend logic once API integration is complete.

### Backend Rules

1. Do not rewrite working backend modules unnecessarily.
2. Preserve existing database relationships.
3. Use the existing authentication architecture.
4. Validate user ownership for protected resources.
5. Keep scoring logic on the backend.
6. Avoid exposing sensitive information.
7. Maintain clear API request and response schemas.

### Git Rules

1. Work on feature-specific branches when appropriate.
2. Make meaningful commits.
3. Avoid committing `.env` files or credentials.
4. Keep `package-lock.json` synchronized with dependency changes.
5. Test important changes before pushing.
6. Write descriptive commit messages.

Example:

```text
feat(game): integrate backend round generation
fix(audio): handle unavailable radio streams
feat(auth): implement Supabase login flow
feat(history): display completed games
docs: update project documentation
```

---

## 7. Repository Structure

Current frontend structure:

```text
rg-fe/
└── src/
    ├── app/
    ├── assets/
    ├── components/
    │   ├── common/
    │   ├── layout/
    │   └── ui/
    ├── features/
    │   ├── audio/
    │   ├── components/
    │   ├── dashboard/
    │   ├── game/
    │   ├── history/
    │   ├── landing/
    │   └── leaderboard/
    ├── hooks/
    ├── lib/
    ├── services/
    ├── styles/
    └── types/
```

Current backend structure:

```text
rg-be/
├── app/
│   ├── api/
│   ├── core/
│   ├── db/
│   ├── models/
│   ├── schemas/
│   └── services/
├── alembic/
├── .env
└── requirements.txt
```

This is a reference to the current architecture. Verify the actual repository before creating or modifying files.

---

## 8. Environment Configuration

### Frontend

Create a `.env` file inside `rg-fe`.

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

### Backend

The backend `.env` contains database and authentication configuration.

Never commit backend secrets or service-role credentials to GitHub.

---

## 9. Local Development

### Start the Backend

CMD:

```cmd
cd /d C:\Users\karsn\radioguessr\rg-be
.venv\Scripts\activate
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

### Start the Frontend

Open another CMD window:

```cmd
cd /d C:\Users\karsn\radioguessr\rg-fe
npm run dev
```

Frontend:

```text
http://localhost:5173
```

---

## 10. Final Testing Checklist

### Frontend

- [ ] Landing page loads correctly.
- [ ] Dashboard loads correctly.
- [ ] New game configuration works.
- [ ] Audio playback works.
- [ ] Map interaction works.
- [ ] Guess submission works.
- [ ] Map locks after submission.
- [ ] Distance calculation is correct.
- [ ] Score calculation is correct.
- [ ] Next round works.
- [ ] Cumulative score is correct.
- [ ] Final summary displays correctly.
- [ ] API loading and error states work.

### Backend

- [ ] Database connection works.
- [ ] Authentication works.
- [ ] Game creation works.
- [ ] Round generation works.
- [ ] Radio station discovery works.
- [ ] Guess submission works.
- [ ] Scoring works.
- [ ] Ownership validation works.
- [ ] Game completion works.

### Full-Stack

- [ ] Frontend authentication connects to Supabase.
- [ ] Protected API requests include valid access tokens.
- [ ] Real games can be created.
- [ ] Real radio stations load.
- [ ] Real guesses reach the backend.
- [ ] Backend results appear correctly in the frontend.
- [ ] Game history displays real data.
- [ ] Leaderboard displays real data.

---

## 11. Immediate Next Priorities

The immediate development priorities are:

1. Continue frontend improvements through the assigned frontend agent.
2. Stabilize the existing gameplay implementation.
3. Finalize authentication integration.
4. Connect the frontend to the existing FastAPI endpoints.
5. Replace mock stations and frontend scoring with backend-generated rounds and results.
6. Implement game history.
7. Implement the leaderboard.
8. Perform full-stack testing.
9. Prepare the application for deployment.

---

## 12. Project Development Philosophy

RadioGuessr should be developed as a maintainable full-stack application rather than a collection of disconnected features.

Priorities:

- Clean architecture.
- Reliable radio streaming.
- Accurate geographical calculations.
- Secure authentication.
- Consistent API contracts.
- Reusable frontend components.
- Proper error handling.
- Maintainable database design.
- Good user experience.

**The existing working implementation should always be the foundation for future development. Avoid unnecessary rewrites and prioritize incremental, testable improvements.**