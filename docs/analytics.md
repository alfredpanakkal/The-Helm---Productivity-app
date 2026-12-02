# Analytics definitions

The Analytics view reports activity recorded by the application. It does not calculate a productivity score or infer a biological circadian rhythm.

## Focus sessions

A session contributes to focus analytics only when all of the following are true:

- Its type is `pomodoro`.
- It was not marked abandoned.
- Its duration is a finite number greater than zero.
- Its start timestamp is valid.

Short breaks, long breaks, abandoned sessions and invalid records are excluded from focus totals.

## Metrics

- **Focus time:** Sum of qualifying focus-session durations, rounded to whole minutes.
- **Completed sessions:** Number of qualifying focus sessions.
- **Average session:** Total qualifying focus seconds divided by the number of qualifying sessions, rounded to whole minutes. It is shown as unavailable until at least one qualifying session exists.
- **Habits tracked:** Number of habit records currently stored. The data model does not distinguish active from archived habits, so the interface does not label this count as active habits.

## Date ranges

Daily buckets use the user's local calendar date. The weekly trend covers today and the previous six local dates. The activity heatmap covers the previous 28 local dates.

## Start-time pattern

The most common three-hour start window is descriptive, not a recommendation. It is hidden until there are at least five qualifying sessions across at least three different local dates in the 28-day window. The interface does not describe this pattern as an optimal or circadian window.
