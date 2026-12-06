# Phase-Space Bench (Lesson 01)

Interactive Game-Anything lab for **Lesson 01: Atomic Positions, Velocities, and Masses**.

## Launch in Browser

```sh
./node_modules/.bin/ga serve games/lesson-01-phase-space
```

Append `?difficulty=1`, `?difficulty=2`, or `?difficulty=3` to select the tier.

## Headless Environment & Policy Evaluation

```sh
./node_modules/.bin/ga arena games/lesson-01-phase-space --policies random,informed --episodes 8 --difficulty 1
```

## Verification

```sh
GA_CHROMIUM_CHANNEL=chrome ./node_modules/.bin/ga verify games/lesson-01-phase-space --only launch,render,input,determinism,restart,i18n,env
```
