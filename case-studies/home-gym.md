# Home Gym: Training and Nutrition, Built Around My Constraints

![Home Gym demo screenshot](../screenshots/home-gym.png)

**[Try the interactive demo](https://nicolasmetcalf.github.io/Portfolio/demos/home-gym/)** (sample data; open the file in a browser, or use the live GitHub Pages link once published).

## The problem

I have trained since 2013, but generic fitness apps kept fighting me. They assumed barbell squats and deadlifts (my lower back says no), buried the numbers I care about, and treated food logging like data entry homework. I wanted one phone-first tool that knew my actual equipment, my actual program, and my actual targets, and that compared what I ate against what I burned without me doing arithmetic.

## What I built

- **Equipment inventory.** All 31 pieces in my building's gym: Smith machine, cable crossover, full machine circuit, dumbbells to 100 lbs, seven cardio machines. The program only prescribes what exists.
- **A program built on my rules.** A six-day push/pull/legs hypertrophy split, about 60 minutes a session, compounds first, one to two reps in reserve, progressive overload, spine-friendly movements throughout, and abs every day alternating bodyweight and heavy weighted work. A five-day week simply drops the last day; a seventh day is optional cardio.
- **Workout logging.** Start a session from the program day, log sets, reps, and weight as I go.
- **Food logging by photo or description.** I snap a photo or type "everything bagel with peanut butter" and get calorie, protein, carb, and fat estimates with the portion assumptions stated out loud. Numbers are never demanded from me; I can correct an estimate, but I never have to produce one.
- **An energy scoreboard.** Daily intake against Apple Health burn (resting plus active, with workout calories broken out but never double-counted), targets of 2,400 kcal, 170 g protein, and 100 g carbs for a recomposition goal, and a 14-day trend chart. Health data syncs automatically each morning.

## Key decisions

**Phone layout is a hard constraint.** Everything fits the screen width; scrolling is vertical only. When the native iOS date picker overflowed the screen edge (a known iOS quirk with date inputs), I had it replaced with a custom calendar field styled like every other input. My screenshots from the actual phone outrank desktop tests, every time.

**Estimates with stated assumptions beat false precision.** Food numbers are estimates, so the app says what portion it assumed. That makes corrections fast and keeps me honest without turning meals into homework.

**Design around the injury, not around the ideal.** No barbell squats, no barbell deadlifts. Smith machine, leg press, and supported movements carry the load. A program I can run for years beats a perfect program I quit in March.

## What I learned

Constraints are the product. "No horizontal scrolling," "never demand numbers from me," "spine-friendly only" sound like limitations, but each one removed a reason to stop using the tool. The best feature in the app is that logging a meal takes ten seconds.

## What's next

Progressive-overload suggestions based on logged history, and a weekly view tying training volume to the energy trend.

---

*Designed and directed by me; built with an AI agent (Muse) under my direction, with my review on every change.*
