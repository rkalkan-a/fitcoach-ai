# FitCoach AI

CPSC 349 Final Project by Ronan Kalkan

FitCoach AI is a fitness tracking web app. You log your workouts, see your progress over time, and ask a coach assistant questions about form, injuries, and what to train next.

## Pages

- **Dashboard** (`index.html`) - summary of recent workouts, weekly volume, and strength progress
- **Workout Log** (`log.html`) - add exercises with sets, reps, and weight, and view your history
- **AI Assistant** (`assistant.html`) - chat with the coach and use the injury check-in form
- **Exercise Library** (`library.html`) - search exercises and read how to do them

## Running it

Open `index.html` in a browser. There is nothing to install.

Click "Load sample data" on the dashboard to fill in some example workouts.

## Notes

- Built with HTML, CSS, and JavaScript, no frameworks.
- Workouts are saved in the browser with `localStorage`.
- The assistant has a built-in coach that works offline. If you add an Anthropic API key under Settings on the assistant page, it uses Claude for answers instead.
