
import React, { useState, useEffect } from "react";
import "./index.css";

// =====================================================
// CALCULATOR EXPRESSION ENGINE
// =====================================================

const calculateExpression = (expression) => {
  const tokens = expression.match(
    /(?:\d+\.?\d*|\.\d+)|[+\-*/()%]/g
  );

  if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
    throw new Error("Invalid expression");
  }

  let index = 0;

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

  const parseTerm = () => {
    let value = parseFactor();

    while (index < tokens.length) {
      const operator = tokens[index];

      if (
        operator !== "*" &&
        operator !== "/" &&
        operator !== "%"
      ) break;

      index++;

      const right = parseFactor();

      if (operator === "*") {
        value *= right;
      } else if (operator === "/") {
        if (right === 0) throw new Error("Division by zero");
        value /= right;
      } else {
        if (right === 0) throw new Error("Division by zero");
        value %= right;
      }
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

      if (tokens[index] !== ")") {
        throw new Error("Missing closing bracket");
      }

      index++;
      return value;
    }

    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Invalid expression");
    }

    index++;

    return Number(token);
  };

  const result = parseExpression();

  if (index !== tokens.length) {
    throw new Error("Invalid expression");
  }

  if (!Number.isFinite(result)) {
    throw new Error("Invalid result");
  }

  return Number(result.toPrecision(12)).toString();
};


// =====================================================
// MAIN APP
// =====================================================

const App = () => {

  // Theme state: 0 = Theme 1, 1 = Theme 2, 2 = Theme 3
  const [position, setPosition] = useState(0);

  // Calculator states
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState(false);
  const [calculated, setCalculated] = useState(false);

  // =====================================================
  // THEME SWITCH
  // =====================================================

  const handleToggle = () => {
    setPosition((prev) => (prev + 1) % 3);
  };


  // =====================================================
  // INPUT HANDLING
  // =====================================================

  const handleInputs = (value) => {

    setError(false);

    const operators = ["+", "-", "/", "x", "*"];

    setInput((prev) => {

      let current = prev;

      // Start a new calculation after pressing =
      if (calculated) {
        if (operators.includes(value)) {
          setCalculated(false);
        } else {
          current = "";
          setResult("");
        }
      }

      setCalculated(false);

      // Convert x into multiplication
      const newValue = value === "x" ? "*" : value;

      // Prevent consecutive operators
      if (operators.includes(newValue)) {

        if (!current) {
          if (newValue === "-") return "-";
          return current;
        }

        const lastChar = current.slice(-1);

        if (operators.includes(lastChar)) {

          // Allow negative numbers after an operator
          if (
            newValue === "-" &&
            lastChar !== "-"
          ) {
            return current + newValue;
          }

          return current.slice(0, -1) + newValue;
        }
      }

      // Prevent multiple decimal points in one number
      if (newValue === ".") {

        const lastNumber = current.split(/[+\-*/()%]/).pop();

        if (lastNumber.includes(".")) return current;

        if (!lastNumber) return current + "0.";
      }

      // Prevent invalid input
      if (newValue === ")") {
        const openCount = (current.match(/\(/g) || []).length;
        const closeCount = (current.match(/\)/g) || []).length;

        if (openCount <= closeCount) return current;
      }

      if (newValue === "(") {
        if (/[0-9)]$/.test(current)) {
          return current + "*" + newValue;
        }
      }

      if (
        current.length >= 100
      ) return current;

      return current + newValue;
    });

  };


  // =====================================================
  // DELETE LAST CHARACTER
  // =====================================================

  const del = () => {
    setInput((prev) => prev.slice(0, -1));
    setResult("");
    setError(false);
    setCalculated(false);
  };


  // =====================================================
  // RESET CALCULATOR
  // =====================================================

  const reset = () => {
    setInput("");
    setResult("");
    setError(false);
    setCalculated(false);
  };


  // =====================================================
  // CALCULATION
  // =====================================================

  const calculate = () => {

    if (!input.trim()) return;

    try {

      let expression = input.replace(/x/g, "*");

      // Remove incomplete trailing operators
      if (/[+\-*/.]$/.test(expression)) {
        throw new Error("Incomplete expression");
      }

      const answer = calculateExpression(expression);

      setResult(answer);
      setInput(answer);
      setError(false);
      setCalculated(true);

    } catch (err) {

      setResult("Error");
      setError(true);
      setCalculated(false);

    }
  };


  // =====================================================
  // KEYBOARD SUPPORT
  // =====================================================

  useEffect(() => {

    const handleKeyPress = (e) => {

      const key = e.key;

      if (/^[0-9.]$/.test(key)) {
        handleInputs(key);
      }

      else if (["+", "-", "/", "*", "(", ")", "%"].includes(key)) {
        handleInputs(key);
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

  }, [input, calculated]);


  // =====================================================
  // THEME COLORS
  // =====================================================

  const themes = [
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
      equalShadow: "hsl(6, 70%, 34%)",
    },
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
      equalShadow: "hsl(25, 99%, 27%)",
    },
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
      equalShadow: "hsl(177, 92%, 70%)",
    },
  ];

  const theme = themes[position];


  // =====================================================
  // BUTTON COMPONENT
  // =====================================================

  const buttonStyle = {
    backgroundColor: theme.button,
    color: theme.buttonText,
    boxShadow: `inset 0px -4px 1px ${theme.buttonShadow}`,
  };

  const specialStyle = {
    backgroundColor: theme.special,
    color: "white",
    boxShadow: `inset 0px -4px 1px ${theme.specialShadow}`,
  };

  const equalStyle = {
    backgroundColor: theme.equal,
    color: position === 2 ? "hsl(198, 20%, 13%)" : "white",
    boxShadow: `inset 0px -4px 1px ${theme.equalShadow}`,
  };


  // =====================================================
  // JSX
  // =====================================================

  return (

    <div
      className={`calculator theme-${position + 1}`}
      style={{
        backgroundColor: theme.background,
        color: theme.foreground,
        minHeight: "100vh",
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
              Theme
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
                style={{ backgroundColor: theme.panel }}
              >

                <div
                  className="toggle-circle"
                  style={{
                    left: `${2 + position * 25}px`,
                    backgroundColor: theme.equal,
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
            backgroundColor: theme.screen,
            borderRadius: "10px",
            padding: "10px",
          }}
        >

          <div
            style={{
              textAlign: "right",
              color: theme.foreground,
              opacity: 0.6,
              fontSize: "14px",
              minHeight: "20px",
              overflow: "hidden",
            }}
          >
            {error ? "Invalid calculation" : calculated ? "RESULT" : ""}
          </div>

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
              textAlign: "right",
              fontSize: "32px",
            }}
          />

        </div>


        {/* BUTTONS */}

        <div
          className="buttons_div"
          style={{ backgroundColor: theme.panel }}
        >

          {/* ROW 1 */}

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("7")}>7</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("8")}>8</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("9")}>9</button>
          </div>

          <div>
            <button className="del" style={specialStyle} onClick={del}>DEL</button>
          </div>


          {/* ROW 2 */}

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("4")}>4</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("5")}>5</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("6")}>6</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("+")}>+</button>
          </div>


          {/* ROW 3 */}

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("1")}>1</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("2")}>2</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("3")}>3</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("-")}>-</button>
          </div>


          {/* ROW 4 */}

          <div>
            <button style={buttonStyle} onClick={() => handleInputs(".")}>.</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("0")}>0</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("/")}>/</button>
          </div>

          <div>
            <button style={buttonStyle} onClick={() => handleInputs("x")}>x</button>
          </div>


          {/* ROW 5 */}

          <div className="reset">
            <button
              id="reset"
              style={specialStyle}
              onClick={reset}
            >
              RESET
            </button>
          </div>

          <div className="equal">
            <button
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
