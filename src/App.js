import React, { useState, useEffect, useCallback } from "react";
import "./index.css";

// ======================================================
// CALCULATOR EXPRESSION ENGINE
// ======================================================
const calculateExpression = (expression) => {
  const clean = expression.replace(/\s/g, "");
  const tokens = clean.match(/(?:\d+\.?\d*|\.\d+)|[+\-*/()%]/g);
  if (!tokens || tokens.join("") !== clean) throw new Error("Invalid expression");

  let index = 0;

  const parseExpression = () => {
    let value = parseTerm();
    while (tokens[index] === "+" || tokens[index] === "-") {
      const operator = tokens[index++];
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  };

  const parseTerm = () => {
    let value = parseFactor();
    while (["*", "/", "%"].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = parseFactor();
      if (operator !== "*" && right === 0) throw new Error("Cannot divide by zero");
      if (operator === "*") value *= right;
      if (operator === "/") value /= right;
      if (operator === "%") value %= right;
    }
    return value;
  };

  const parseFactor = () => {
    const token = tokens[index];
    if (token === "+") {
      index++;
      return parseFactor();
    }
    if (token === "-") {
      index++;
      return -parseFactor();
    }
    if (token === "(") {
      index++;
      const value = parseExpression();
      if (tokens[index] !== ")") throw new Error("Missing closing bracket");
      index++;
      return value;
    }
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) throw new Error("Invalid number");
    index++;
    return Number(token);
  };

  const result = parseExpression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid calculation");
  return Number(result.toPrecision(12)).toString();
};

// ======================================================
// THEMES
// ======================================================
const themes = [
  { // dark blue
    background: "hsl(222, 26%, 31%)", foreground: "white", panel: "hsl(223, 31%, 20%)", screen: "hsl(224, 36%, 15%)",
    button: "hsl(30, 25%, 89%)", buttonText: "hsl(221, 14%, 31%)", buttonShadow: "hsl(28, 16%, 65%)",
    special: "hsl(225, 21%, 49%)", specialShadow: "hsl(224, 28%, 35%)",
    equal: "hsl(6, 63%, 50%)", equalShadow: "hsl(6, 70%, 34%)",
  },
  { // light
    background: "hsl(0, 0%, 90%)", foreground: "hsl(60, 10%, 19%)", panel: "hsl(0, 5%, 81%)", screen: "white",
    button: "hsl(45, 7%, 89%)", buttonText: "hsl(60, 10%, 19%)", buttonShadow: "hsl(35, 11%, 61%)",
    special: "hsl(185, 42%, 37%)", specialShadow: "hsl(185, 58%, 25%)",
    equal: "hsl(25, 98%, 40%)", equalShadow: "hsl(25, 99%, 27%)",
  },
  { // purple
    background: "hsl(268, 75%, 9%)", foreground: "hsl(52, 100%, 62%)", panel: "hsl(268, 71%, 12%)", screen: "hsl(268, 71%, 12%)",
    button: "hsl(268, 47%, 21%)", buttonText: "hsl(52, 100%, 62%)", buttonShadow: "hsl(290, 70%, 36%)",
    special: "hsl(281, 89%, 26%)", specialShadow: "hsl(285, 91%, 52%)",
    equal: "hsl(176, 100%, 44%)", equalShadow: "hsl(177, 92%, 70%)",
  },
];

// ======================================================
// LAYOUT + ANIMATIONS
// --u is 1px on large screens and shrinks to fit small or short ones
// ======================================================
const CSS = `
.calculator.calculator{ --u:min(1px, calc((100vw - 32px) / 600), calc((100vh - 32px) / 725));
  --u:min(1px, calc((100vw - 32px) / 600), calc((100svh - 32px) / 725));
  box-sizing:border-box; width:100%; min-height:100vh; min-height:100svh; margin:0; padding:16px; display:flex; align-items:center; justify-content:center; overflow:hidden; }
.calculator *{ box-sizing:border-box; }
.calculator .container{ width:calc(var(--u) * 600) !important; max-width:100% !important; height:auto !important; margin:0 !important; padding:0 !important;
  display:flex !important; flex-direction:column !important; gap:calc(var(--u) * 25) !important; position:static !important; }

.calculator .header{ display:flex !important; justify-content:space-between !important; align-items:flex-end !important; width:100% !important;
  height:calc(var(--u) * 70) !important; margin:0 !important; padding:0 0 calc(var(--u) * 4) !important; animation:calcDown .7s cubic-bezier(.22,1,.36,1) both; }
.calculator .title{ margin:0 !important; font-size:calc(var(--u) * 42) !important; font-weight:700; line-height:1.2; }
.calculator .theme-switch-container{ display:flex !important; align-items:flex-end !important; gap:calc(var(--u) * 20) !important; margin:0 !important; }
.calculator .label{ margin:0 !important; font-size:calc(var(--u) * 15) !important; font-weight:700; line-height:calc(var(--u) * 30); }
.calculator .switch{ display:flex !important; flex-direction:column !important; gap:calc(var(--u) * 6) !important; margin:0 !important; position:static !important; }
.calculator .numbers{ display:flex !important; justify-content:space-between !important; width:100% !important; margin:0 !important; padding:0 calc(var(--u) * 8) !important;
  font-size:calc(var(--u) * 17) !important; font-weight:700; line-height:1; }
.calculator .toggle-track{ position:relative !important; width:calc(var(--u) * 94) !important; height:calc(var(--u) * 30) !important; margin:0 !important; border-radius:999px; cursor:pointer; transition:background-color .3s, box-shadow .25s; }
.calculator .toggle-circle{ position:absolute !important; top:calc(var(--u) * 5) !important; width:calc(var(--u) * 20) !important; height:calc(var(--u) * 20) !important; margin:0 !important; border-radius:50%;
  transition:left .35s cubic-bezier(.3,1.6,.5,1), scale .2s, background-color .3s; }
.calculator .toggle-track:hover{ box-shadow:0 0 0 3px rgba(255,255,255,.18); }
.calculator .toggle-track:hover .toggle-circle{ scale:1.15; }

.calculator .input_div{ display:flex !important; align-items:center !important; width:100% !important; height:calc(var(--u) * 121) !important; margin:0 !important;
  padding:0 calc(var(--u) * 32) !important; border-radius:calc(var(--u) * 12); transition:background-color .3s; animation:calcPop .7s cubic-bezier(.22,1,.36,1) .1s backwards; }
.calculator .input_div input{ height:auto !important; margin:0 !important; padding:0 !important; font-family:inherit; font-size:calc(var(--u) * 58) !important; font-weight:700; }

.calculator .buttons_div{ display:grid !important; grid-template-columns:repeat(4, minmax(0, 1fr)) !important; grid-auto-rows:calc(var(--u) * 67) !important; gap:calc(var(--u) * 24) !important;
  width:100% !important; height:auto !important; margin:0 !important; padding:calc(var(--u) * 24) !important; border-radius:calc(var(--u) * 12); transition:background-color .3s;
  animation:calcUp .8s cubic-bezier(.22,1,.36,1) .15s backwards; }
.calculator .buttons_div > div{ grid-column:auto; width:100% !important; height:100% !important; margin:0 !important;
  animation:calcKey .55s cubic-bezier(.3,1.6,.5,1) calc(.35s + var(--i) * .035s) backwards; }
.calculator .buttons_div > .reset, .calculator .buttons_div > .equal{ grid-column:span 2 !important; }
.calculator .buttons_div button{ width:100% !important; height:100% !important; margin:0 !important; padding:0 !important; border:0; border-radius:calc(var(--u) * 10);
  font-family:inherit; font-size:calc(var(--u) * 40) !important; font-weight:700; line-height:1; cursor:pointer; -webkit-tap-highlight-color:transparent;
  transition:translate .2s, filter .2s, scale .15s, background-color .3s, color .3s; }
.calculator .buttons_div button.del, .calculator #reset, .calculator #equal{ font-size:calc(var(--u) * 29) !important; }
@media (hover:hover){ .calculator .buttons_div button:hover{ translate:0 -4px; filter:brightness(1.12) drop-shadow(0 8px 8px rgba(0,0,0,.3)); } }
.calculator .buttons_div button:active{ translate:0 2px; scale:.95; }
.calculator .buttons_div button:focus-visible{ outline:3px solid currentColor; outline-offset:2px; }

@keyframes calcDown{ from{ opacity:0; translate:0 -40px; } }
@keyframes calcUp{ from{ opacity:0; translate:0 60px; } }
@keyframes calcPop{ from{ opacity:0; scale:.85; } }
@keyframes calcKey{ from{ opacity:0; scale:.4; translate:0 18px; } }
@media (prefers-reduced-motion:reduce){ .calculator *{ animation:none !important; transition:none !important; } }
`;

const OPERATORS = ["+", "-", "/", "x", "*"];

const App = () => {
  const [position, setPosition] = useState(0);
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [calculated, setCalculated] = useState(false);

  const handleToggle = () => setPosition((prev) => (prev + 1) % 3);

  const handleInputs = useCallback((value) => {
    setError(false);
    const newValue = value === "x" ? "*" : String(value);

    if (calculated) {
      if (OPERATORS.includes(newValue)) setInput((prev) => prev + newValue);
      else setInput(newValue === "." ? "0." : newValue);
      setCalculated(false);
      return;
    }

    setInput((current) => {
      const prev = current === "Error" ? "" : current; // start fresh after an error
      if (prev.length >= 100) return prev;
      const lastChar = prev.slice(-1);

      if (OPERATORS.includes(newValue)) {
        if (!prev) return newValue === "-" ? "-" : prev;
        if (OPERATORS.includes(lastChar)) {
          // allow a negative number after an operator
          if (newValue === "-" && ["+", "*", "/"].includes(lastChar)) return prev + newValue;
          return prev.slice(0, -1) + newValue;
        }
        return prev + newValue;
      }

      if (newValue === ".") {
        const lastNumber = prev.split(/[+\-*/()%]/).pop();
        if (lastNumber.includes(".")) return prev;
        return lastNumber === "" ? prev + "0." : prev + ".";
      }

      return prev + newValue;
    });
  }, [calculated]);

  const del = useCallback(() => {
    setInput((prev) => (prev === "Error" ? "" : prev.slice(0, -1)));
    setError(false);
    setCalculated(false);
  }, []);

  const reset = useCallback(() => {
    setInput("");
    setError(false);
    setCalculated(false);
  }, []);

  const calculate = useCallback(() => {
    if (!input.trim()) return;
    try {
      const expression = input.replace(/x/g, "*");
      if (/[+\-*/.]$/.test(expression)) throw new Error("Incomplete expression");
      setInput(calculateExpression(expression));
      setError(false);
      setCalculated(true);
    } catch {
      setInput("Error");
      setError(true);
      setCalculated(false);
    }
  }, [input]);

  // keyboard support
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      const key = e.key;
      if (/^[0-9]$/.test(key) || ["+", "-", "/", "*", "%", "."].includes(key)) handleInputs(key);
      else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculate();
      } else if (key === "Backspace") del();
      else if (key === "Escape") reset();
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [handleInputs, calculate, del, reset]);

  const theme = themes[position];
  const keyStyle = (bg, shadow, color) => ({
    backgroundColor: bg,
    color,
    boxShadow: `inset 0px -4px 1px ${shadow}`,
  });
  const buttonStyle = keyStyle(theme.button, theme.buttonShadow, theme.buttonText);
  const specialStyle = keyStyle(theme.special, theme.specialShadow, "white");
  const equalStyle = keyStyle(theme.equal, theme.equalShadow, position === 2 ? "hsl(198, 20%, 13%)" : "white");

  // order matters: this is the grid order, left to right
  const keys = ["7", "8", "9", "DEL", "4", "5", "6", "+", "1", "2", "3", "-", ".", "0", "/", "x"];

  return (
    <div
      className={`calculator theme-${position + 1}`}
      style={{ backgroundColor: theme.background, color: theme.foreground, transition: "background-color 0.3s ease, color 0.3s ease" }}
    >
      <style>{CSS}</style>

      <div className="container">
        <div className="header">
          <div className="title">calc</div>

          <div className="theme-switch-container">
            <label className="label">THEME</label>
            <div className="switch">
              <span className="numbers">
                <span>1</span>
                <span>2</span>
                <span>3</span>
              </span>
              <div
                className="toggle-track"
                onClick={handleToggle}
                role="button"
                tabIndex={0}
                aria-label="Change calculator theme"
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    handleToggle();
                  }
                }}
                style={{ backgroundColor: theme.panel }}
              >
                <div
                  className="toggle-circle"
                  style={{ left: `calc(var(--u) * ${6 + position * 31})`, backgroundColor: theme.equal }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="input_div" style={{ backgroundColor: theme.screen }}>
          <input
            type="text"
            value={input}
            readOnly
            placeholder="0"
            aria-label="Calculator display"
            style={{ backgroundColor: "transparent", color: error ? "#ff5555" : theme.foreground, width: "100%", border: "none", outline: "none", textAlign: "right" }}
          />
        </div>

        <div className="buttons_div" style={{ backgroundColor: theme.panel }}>
          {keys.map((k, i) => (
            <div key={k} style={{ "--i": i }}>
              <button
                type="button"
                className={k === "DEL" ? "del" : undefined}
                style={k === "DEL" ? specialStyle : buttonStyle}
                onClick={k === "DEL" ? del : () => handleInputs(k)}
              >
                {k}
              </button>
            </div>
          ))}

          <div className="reset" style={{ "--i": 16 }}>
            <button type="button" id="reset" style={specialStyle} onClick={reset}>RESET</button>
          </div>
          <div className="equal" style={{ "--i": 17 }}>
            <button type="button" id="equal" style={equalStyle} onClick={calculate}>=</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
