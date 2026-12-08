import React, { useState } from "react";
import { Box, Button, Paper, Typography } from "@mui/material";

const operations = {
  "+": (left, right) => left + right,
  "−": (left, right) => left - right,
  "×": (left, right) => left * right,
  "÷": (left, right) => left / right,
};

const labels = {
  AC: "Clear",
  "±": "Change sign",
  "⌫": "Delete last digit",
  "÷": "Divide",
  "×": "Multiply",
  "−": "Subtract",
  "+": "Add",
  "=": "Equals",
  ".": "Decimal point",
};

const keys = [
  "AC", "±", "⌫", "÷",
  "7", "8", "9", "×",
  "4", "5", "6", "−",
  "1", "2", "3", "+",
  "0", ".", "=",
];

const initialState = { display: "0", pending: null, replace: false, error: false };

function applyKey(state, key) {
  const { display, pending, replace, error } = state;
  if (key === "AC") return initialState;

  if (/^[0-9.]$/.test(key)) {
    const entry = replace ? "0" : display;
    if (key === "." && entry.includes(".")) return state;
    if (entry.replace(/[^0-9]/g, "").length >= 15 && entry !== "0") return state;
    return {
      ...state,
      display: entry === "0" && key !== "." ? key : entry + key,
      replace: false,
      error: false,
    };
  }

  if (error) return state;

  if (key === "±") {
    if (pending && replace) return { ...state, display: "-0", replace: false };
    return {
      ...state,
      display: display.startsWith("-") ? display.slice(1) : `-${display}`,
    };
  }

  if (key === "⌫") {
    if (replace) return state;
    const remaining = display.slice(0, -1);
    return { ...state, display: remaining && remaining !== "-" ? remaining : "0" };
  }

  if (key === "=" && (!pending || replace)) return state;

  const value = pending && !replace
    ? operations[pending.operator](pending.value, Number(display))
    : Number(display);

  if (!Number.isFinite(value)) {
    return {
      ...initialState,
      display: pending?.operator === "÷" && Number(display) === 0
        ? "Cannot divide by zero"
        : "Result out of range",
      replace: true,
      error: true,
    };
  }

  return {
    display: String(Number(value.toPrecision(15))),
    pending: key === "=" ? null : { value, operator: key },
    replace: true,
    error: false,
  };
}

export default function Calculator() {
  const [state, setState] = useState(initialState);

  return (
    <Box sx={{ p: { xs: 1, sm: 3 } }}>
      <Typography component="h1" variant="h4" gutterBottom>
        Calculator
      </Typography>
      <Paper variant="outlined" sx={{ maxWidth: 360, p: { xs: 1.5, sm: 2 } }}>
        <Typography
          component="output"
          aria-label="Calculator display"
          aria-live="polite"
          variant={state.error ? "body1" : "h5"}
          color={state.error ? "error" : "text.primary"}
          sx={{ display: "block", minHeight: 64, p: 2, mb: 2, textAlign: "right", overflowWrap: "anywhere", bgcolor: "action.hover", borderRadius: 1 }}
        >
          {state.display}
        </Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 1 }}>
          {keys.map((key) => (
            <Button
              key={key}
              type="button"
              variant={key === "=" ? "contained" : "outlined"}
              aria-label={labels[key] ?? key}
              aria-pressed={operations[key] ? state.pending?.operator === key : undefined}
              onClick={() => setState((current) => applyKey(current, key))}
              sx={{ minWidth: 0, minHeight: 44, gridColumn: key === "0" ? "span 2" : undefined }}
            >
              {key}
            </Button>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
