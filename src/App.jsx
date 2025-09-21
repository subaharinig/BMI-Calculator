import { useEffect, useMemo, useState } from "react";
import "./App.css";
import maleImg from "./assets/male.jpeg";
import femaleImg from "./assets/female.jpeg";
import neutralImg from "./assets/neutral.jpeg"


/*
  Notes:
  - Place three images in public/assets/: male.jpeg, female.jpeg, neutral.png
  - This setup allows the images to be accessed directly via URL.
*/

const BMI_CATEGORIES = [
  { key: "underweight", label: "Underweight", range: "< 18.5" },
  { key: "normal", label: "Normal", range: "18.5 - 24.9" },
  { key: "overweight", label: "Overweight", range: "25 - 29.9" },
  { key: "obese", label: "Obese", range: "≥ 30" },
];

const DIET_PLANS = {
  underweight: [
    "Increase calorie intake with nutrient-dense foods (nuts, avocados, olive oil).",
    "Include protein at each meal (eggs, lean meat, legumes).",
    "Have small frequent meals + smoothies/shakes between meals.",
    "Add healthy carbs like sweet potatoes, oats, and whole grains.",
  ],
  normal: [
    "Maintain balanced meals: protein + veggies + whole grains.",
    "Eat a variety of colorful vegetables and fruits every day.",
    "Keep hydrated and maintain moderate exercise (strength + cardio).",
    "Limit processed foods and added sugars.",
  ],
  overweight: [
    "Reduce refined carbs and sugary drinks; prefer whole grains.",
    "Increase fiber (vegetables, legumes, oats) to improve satiety.",
    "Prioritize lean protein (fish, poultry, tofu) and healthy fats.",
    "Control portion sizes and track meal timing (avoid late-night eating).",
  ],
  obese: [
    "Follow a calorie-controlled plan under professional guidance.",
    "Focus on high-fiber, low-energy-density foods (veg, soups, salads).",
    "Replace sugary snacks with fruit, nuts in moderation.",
    "Regular physical activity and consultation with dietitian recommended.",
  ],
};

function getCategory(bmi) {
  const v = parseFloat(bmi);
  if (isNaN(v)) return null;
  if (v < 18.5) return "underweight";
  if (v < 25) return "normal";
  if (v < 30) return "overweight";
  return "obese";
}

function getImageForGender(gender) {
  switch ((gender || "").toLowerCase()) {
    case "male":
      return maleImg;
    case "female":
      return femaleImg;
    default:
      return neutralImg;
  }
}


export default function App() {
  // Sign-in state
  const [name, setName] = useState("");
  const [gender, setGender] = useState("female");
  const [signedIn, setSignedIn] = useState(false);
  const [remember, setRemember] = useState(true);

  // BMI calculation state
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState(null);
  const [category, setCategory] = useState(null);
  const [error, setError] = useState("");

  // Modal state
  const [showModal, setShowModal] = useState(false);

  // Load user from localStorage on initial render
  useEffect(() => {
    const stored = localStorage.getItem("exp6_user");
    if (stored) {
      try {
        const obj = JSON.parse(stored);
        setName(obj.name || "");
        setGender(obj.gender || "female");
        setSignedIn(true);
      } catch (err) {
        console.error("Failed to parse user data from localStorage", err);
      }
    }
  }, []);

  const doSignIn = (e) => {
    e?.preventDefault();
    if (!name.trim()) {
      alert("Please enter your name to continue.");
      return;
    }
    setSignedIn(true);
    if (remember) {
      localStorage.setItem("exp6_user", JSON.stringify({ name, gender }));
    }
  };

  const signOut = () => {
    setSignedIn(false);
    setName("");
    setGender("female");
    localStorage.removeItem("exp6_user");
    resetForm();
  };

  const resetForm = () => {
    setHeight("");
    setWeight("");
    setBmi(null);
    setCategory(null);
    setShowModal(false);
    setError("");
  };

  const calculateBMI = (e) => {
    e?.preventDefault();
    setError("");
    const h = parseFloat(height);
    const w = parseFloat(weight);

    if (!h || !w || h <= 0 || w <= 0) {
      setError("Enter valid positive height (cm) and weight (kg).");
      return;
    }

    const meters = h / 100;
    const value = w / (meters * meters);
    const rounded = Math.round(value * 10) / 10;
    const cat = getCategory(rounded);

    setBmi(rounded);
    setCategory(cat);
    setShowModal(true);
  };
  
  const imageSrc = getImageForGender(gender);

  return (
    <div className="page">
      {!signedIn ? (
        <main className="signin-card">
          <h1>BMI Calculator & Diet Planner</h1>
          <p className="muted">Sign in to personalize your experience.</p>

          <form onSubmit={doSignIn} className="signin-form">
            <label>
              Your Name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Alex" />
            </label>

            <label>
              Gender
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="remember">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              Remember me
            </label>

            <div className="row">
              <button className="btn primary" type="submit">Sign In</button>
            </div>
          </form>
          <small className="note">This is a demo sign-in stored locally on your device.</small>
        </main>
      ) : (
        <main className="app">
          <header className="topbar">
            <div>
              <h2>Welcome, <span className="name">{name}</span></h2>
              <p className="muted">Gender: {gender}</p>
            </div>
            <div className="actions">
              <button className="btn" onClick={resetForm}>Reset</button>
              <button className="btn danger" onClick={signOut}>Sign Out</button>
            </div>
          </header>

          <section className="calculator-card">
            <h3>Calculate Your BMI</h3>
            <form onSubmit={calculateBMI} className="bmi-form">
              <label>
                Height (cm)
                <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="e.g., 170" />
              </label>

              <label>
                Weight (kg)
                <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="e.g., 65" />
              </label>

              <div className="row">
                <button className="btn primary" type="submit">Calculate</button>
                <button className="btn" type="button" onClick={resetForm}>Clear</button>
              </div>

              {error && <p className="error">{error}</p>}
            </form>
          </section>

          {bmi && category && (
            <section className="summary-strip">
              <div>Your BMI: <strong>{bmi}</strong></div>
              <div>Category: <strong>{BMI_CATEGORIES.find(c => c.key === category)?.label}</strong></div>
              <button className="btn small" onClick={() => setShowModal(true)}>Open Plan</button>
            </section>
          )}
        </main>
      )}

      {showModal && category && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            <div className="modal-left">
              <img src={imageSrc} alt={`${gender} illustration`} className="human-img" />
            </div>
            <div className="modal-right">
              <h4>{name}'s Plan — {BMI_CATEGORIES.find(c => c.key === category)?.label || "Your Plan"}</h4>
              <p className="muted">BMI: <strong>{bmi}</strong></p>
              <h5>Suggested Diet Tips</h5>
              <ul className="diet-list">
                {(DIET_PLANS[category] || DIET_PLANS.normal).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
              <div className="modal-actions">
                <button className="btn primary" onClick={() => setShowModal(false)}>Got It</button>
                <button className="btn" onClick={() => alert("Export feature is not implemented.")}>Export</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
