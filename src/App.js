
import React, { useState, useEffect, useCallback } from "react";
import "./index.css";

// ======================================================
// CALCULATOR EXPRESSION ENGINE
// ======================================================

const calculateExpression = (expression) => {
  const cleanExpression = expression.replace(/\s/g, "");

  const tokens = cleanExpression.match(
    /(?:\d+\.?\d*|\.\d+)|[+\-*/()%]/g
  );

  if (
    !tokens ||
    tokens.join("") !== cleanExpression ||
    cleanExpression.length === 0
  ) {
    throw new Error("Invalid expression");
  }

  let index = 0;

  // Addition and subtraction
  const parseExpression = () => {
    let value = parseTerm();

    while (index < tokens.length) {
      const operator = tokens[index];

      if (operator !== "+" && operator !== "-") break;

      index++;

      const right = parseTerm();

      value =
        operator === "+"
          ? value + right
          : value - right;
    }

    return value;
  };

  // Multiplication, division and modulus
  const parseTerm = () => {
    let value = parseFactor();

    while (index < tokens.length) {
      const operator = tokens[index];

      if (!["*", "/", "%"].includes(operator)) break;

      index++;

      const right = parseFactor();

      if (
        (operator === "/" || operator === "%") &&
        right === 0
      ) {
        throw new Error("Cannot divide by zero");
      }

      if (operator === "*") value *= right;
      if (operator === "/") value /= right;
      if (operator === "%") value %= right;
    }

    return value;
  };

  // Numbers, brackets and negative numbers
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

      if (tokens[index] !== ")") {
        throw new Error("Missing closing bracket");
      }

      index++;

      return value;
    }

    if (
      !token ||
      !/^(?:\d+\.?\d*|\.\d+)$/.test(token)
    ) {
      throw new Error("Invalid number");
    }

    index++;

    return Number(token);
  };

  const result = parseExpression();

  if (index !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid calculation");
  }

  return Number(result.toPrecision(12)).toString();
};


// ======================================================
// MAIN APP
// ======================================================

const App = () => {

  // ====================================================
  // STATES
  // ====================================================

  const [position, setPosition] = useState(0);

  const [input, setInput] = useState("");
  const [error, setError] = useState(false);
  const [calculated, setCalculated] = useState(false);


  // ====================================================
  // THEME SWITCH
  // ====================================================

  const handleToggle = () => {
    setPosition((prev) => (prev + 1) % 3);
  };


  // ====================================================
  // INPUT HANDLER
  // ====================================================

  const handleInputs = useCallback((value) => {

    setError(false);

    const operators = ["+", "-", "/", "x", "*"];

    const newValue = value === "x" ? "*" : String(value);

    // Handle input after calculation
    if (calculated) {

      if (operators.includes(newValue)) {
        setInput((prev) => prev + newValue);
      } else {
        setInput(newValue === "." ? "0." : newValue);
      }

      setCalculated(false);
      return;
    }

    setInput((prev) => {

      if (prev.length >= 100) return prev;

      const lastChar = prev.slice(-1);

      // ----------------------------------------------
      // OPERATORS
      // ----------------------------------------------

      if (operators.includes(newValue)) {

        if (!prev) {
          return newValue === "-" ? "-" : prev;
        }

        if (operators.includes(lastChar)) {

          // Allow negative numbers after an operator
          if (
            newValue === "-" &&
            ["+", "*", "/"].includes(lastChar)
          ) {
            return prev + newValue;
          }

          // Replace the previous operator
          return prev.slice(0, -1) + newValue;
        }

        return prev + newValue;
      }

      // ----------------------------------------------
      // DECIMAL
      // ----------------------------------------------

      if (newValue === ".") {

        const lastNumber = prev.split(/[+\-*/()%]/).pop();

        if (lastNumber.includes(".")) return prev;

        if (lastNumber === "") {
          return prev + "0.";
        }

        return prev + ".";
      }

      // ----------------------------------------------
      // NUMBERS
      // ----------------------------------------------

      return prev + newValue;

    });

  }, [calculated]);


  // ====================================================
  // DELETE
  // ====================================================

  const del = useCallback(() => {

    setInput((prev) => prev.slice(0, -1));

    setError(false);
    setCalculated(false);

  }, []);


  // ====================================================
  // RESET
  // ====================================================

  const reset = useCallback(() => {

    setInput("");
    setError(false);
    setCalculated(false);

  }, []);


  // ====================================================
  // CALCULATE
  // ====================================================

  const calculate = useCallback(() => {

    if (!input.trim()) return;

    try {

      const expression = input.replace(/x/g, "*");

      // Prevent incomplete expressions
      if (/[+\-*/.]$/.test(expression)) {
        throw new Error("Incomplete expression");
      }

      const answer = calculateExpression(expression);

      setInput(answer);
      setError(false);
      setCalculated(true);

    } catch (err) {

      setInput("Error");
      setError(true);
      setCalculated(false);

    }

  }, [input]);


  // ====================================================
  // KEYBOARD SUPPORT
  // ====================================================

  useEffect(() => {

    const handleKeyPress = (e) => {

      // Ignore other input fields
      if (
        e.target.tagName === "INPUT" ||
        e.target.tagName === "TEXTAREA"
      ) {
        return;
      }

      const key = e.key;

      if (/^[0-9]$/.test(key)) {
        handleInputs(key);
      }

      else if (
        ["+", "-", "/", "*", "%"].includes(key)
      ) {
        handleInputs(key);
      }

      else if (key === ".") {
        handleInputs(".");
      }

      else if (key === "Enter" || key === "=") {
        e.preventDefault();
        calculate();
      }

      else if (key === "Backspace") {
        del();
      }

      else if (key === "Escape") {
        reset();
      }

    };

    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };

  }, [handleInputs, calculate, del, reset]);


  // ====================================================
  // THEMES
  // ====================================================

  const themes = [

    // THEME 1 - DARK BLUE
    {
      background: "hsl(222, 26%, 31%)",
      foreground: "white",
      panel: "hsl(223, 31%, 20%)",
      screen: "hsl(224, 36%, 15%)",

      button: "hsl(30, 25%, 89%)",
      buttonText: "hsl(221, 14%, 31%)",
      buttonShadow: "hsl(28, 16%, 65%)",

      special: "hsl(225, 21%, 49%)",
      specialShadow: "hsl(224, 28%, 35%)",

      equal: "hsl(6, 63%, 50%)",
      equalShadow: "hsl(6, 70%, 34%)"
    },

    // THEME 2 - LIGHT
    {
      background: "hsl(0, 0%, 90%)",
      foreground: "hsl(60, 10%, 19%)",
      panel: "hsl(0, 5%, 81%)",
      screen: "white",

      button: "hsl(45, 7%, 89%)",
      buttonText: "hsl(60, 10%, 19%)",
      buttonShadow: "hsl(35, 11%, 61%)",

      special: "hsl(185, 42%, 37%)",
      specialShadow: "hsl(185, 58%, 25%)",

      equal: "hsl(25, 98%, 40%)",
      equalShadow: "hsl(25, 99%, 27%)"
    },

    // THEME 3 - PURPLE
    {
      background: "hsl(268, 75%, 9%)",
      foreground: "hsl(52, 100%, 62%)",
      panel: "hsl(268, 71%, 12%)",
      screen: "hsl(268, 71%, 12%)",

      button: "hsl(268, 47%, 21%)",
      buttonText: "hsl(52, 100%, 62%)",
      buttonShadow: "hsl(290, 70%, 36%)",

      special: "hsl(281, 89%, 26%)",
      specialShadow: "hsl(285, 91%, 52%)",

      equal: "hsl(176, 100%, 44%)",
      equalShadow: "hsl(177, 92%, 70%)"
    }

  ];

  const theme = themes[position];


  // ====================================================
  // BUTTON STYLES
  // ====================================================

  const buttonStyle = {
    backgroundColor: theme.button,
    color: theme.buttonText,
    boxShadow: `inset 0px -4px 1px ${theme.buttonShadow}`
  };

  const specialStyle = {
    backgroundColor: theme.special,
    color: "white",
    boxShadow: `inset 0px -4px 1px ${theme.specialShadow}`
  };

  const equalStyle = {
    backgroundColor: theme.equal,
    color: position === 2
      ? "hsl(198, 20%, 13%)"
      : "white",
    boxShadow: `inset 0px -4px 1px ${theme.equalShadow}`
  };


  // ====================================================
  // BUTTON HELPER
  // ====================================================

  const renderButton = (label, value = label, style = buttonStyle) => (

    <div key={label}>

      <button
        type="button"
        style={style}
        onClick={() => handleInputs(value)}
      >
        {label}
      </button>

    </div>

  );


  // ====================================================
  // UI
  // ====================================================

  return (

    <div
      className={`calculator theme-${position + 1}`}
      style={{
        backgroundColor: theme.background,
        color: theme.foreground,
        minHeight: "100vh",
        transition: "background-color 0.3s ease"
      }}
    >

      <div className="container">

        {/* HEADER */}

        <div className="header">

          <div className="title">
            calc
          </div>

          <div className="theme-switch-container">

            <label className="label">
              THEME
            </label>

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
                    handleToggle();
                  }
                }}
                style={{
                  backgroundColor: theme.panel
                }}
              >

                <div
                  className="toggle-circle"
                  style={{
                    left: `${2 + position * 25}px`,
                    backgroundColor: theme.equal
                  }}
                />

              </div>

            </div>

          </div>

        </div>


        {/* DISPLAY */}

        <div
          className="input_div"
          style={{
            backgroundColor: theme.screen
          }}
        >

          <input
            type="text"
            value={input}
            readOnly
            placeholder="0"
            aria-label="Calculator display"
            style={{
              backgroundColor: "transparent",
              color: error ? "#ff5555" : theme.foreground,
              width: "100%",
              border: "none",
              outline: "none",
              textAlign: "right"
            }}
          />

        </div>


        {/* BUTTON PANEL */}

        <div
          className="buttons_div"
          style={{
            backgroundColor: theme.panel
          }}
        >

          {/* ROW 1 */}

          {renderButton("7")}
          {renderButton("8")}
          {renderButton("9")}

          <div>
            <button
              type="button"
              className="del"
              style={specialStyle}
              onClick={del}
            >
              DEL
            </button>
          </div>


          {/* ROW 2 */}

          {renderButton("4")}
          {renderButton("5")}
          {renderButton("6")}
          {renderButton("+")}


          {/* ROW 3 */}

          {renderButton("1")}
          {renderButton("2")}
          {renderButton("3")}
          {renderButton("-")}


          {/* ROW 4 */}

          {renderButton(".")}
          {renderButton("0")}
          {renderButton("/")}
          {renderButton("x", "x")}


          {/* ROW 5 */}

          <div className="reset">

            <button
              type="button"
              id="reset"
              style={specialStyle}
              onClick={reset}
            >
              RESET
            </button>

          </div>

          <div className="equal">

            <button
              type="button"
              id="equal"
              style={equalStyle}
              onClick={calculate}
            >
              =
            </button>

          </div>

        </div>

      </div>

    </div>

  );

};

export default App;
