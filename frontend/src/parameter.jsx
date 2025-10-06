import React, { useState } from 'react';
import './parameter.css';

const dietOptions = ['Vegetarian', 'Non-Vegetarian', 'Vegan'];
const ageStages = ['Child', 'Teen', 'Adult', 'Senior'];
const activityLevels = ['Sedentary', 'Light', 'Moderate', 'Active'];
const allergyOptions = ['Nuts', 'Gluten', 'Dairy', 'Eggs', 'Shellfish', 'Soy'];
const medicalConditions = ['Diabetes', 'Hypertension', 'Cholesterol'];

export default function Parameters() {
  const [dietaryPreference, setDietaryPreference] = useState(dietOptions[0]);
  const [ageStage, setAgeStage] = useState(ageStages[0]);
  const [activityLevel, setActivityLevel] = useState(activityLevels[0]);
  const [allergies, setAllergies] = useState([]);
  const [selectedMedical, setSelectedMedical] = useState([]);
  const [otherCondition, setOtherCondition] = useState('');
  const [showOther, setShowOther] = useState(false);
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [error, setError] = useState('');

  const handleAllergyChange = (option) => {
    setAllergies(prev =>
      prev.includes(option)
        ? prev.filter(a => a !== option)
        : [...prev, option]
    );
  };

  const handleMedicalChange = (option) => {
    setSelectedMedical(prev =>
      prev.includes(option)
        ? prev.filter(m => m !== option)
        : [...prev, option]
    );
  };

  const handleOtherToggle = () => {
    setShowOther(!showOther);
    if (showOther) setOtherCondition('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setRecommendations(null);

    let medicalList = [...selectedMedical];
    if (showOther && otherCondition.trim()) {
      medicalList.push(otherCondition.trim());
    }

    try {
      const res = await fetch('http://localhost:5001/generate-meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dietaryPreference,
          allergies,
          ageStage,
          medicalConditions: medicalList,
          activityLevel
        })
      });
      const data = await res.json();
      if (res.ok) {
        setRecommendations(data);
      } else {
        setError(data.error || 'Failed to fetch recommendations');
      }
    } catch (err) {
      setError('Failed to connect to server');
    }
    setLoading(false);
  };

  return (
    <div className="parameter-container">
      <div className="app-title">Diet Mind</div>
      <div className="parameter-box">
        <div className="row">
          <div className="input-group">
            <label>Dietary Preference</label>
            <select value={dietaryPreference} onChange={e => setDietaryPreference(e.target.value)}>
              {dietOptions.map(option => (<option key={option}>{option}</option>))}
            </select>
          </div>
          <div className="input-group">
            <label>Age Stage</label>
            <select value={ageStage} onChange={e => setAgeStage(e.target.value)}>
              {ageStages.map(option => (<option key={option}>{option}</option>))}
            </select>
          </div>
          <div className="input-group">
            <label>Activity Level</label>
            <select value={activityLevel} onChange={e => setActivityLevel(e.target.value)}>
              {activityLevels.map(option => (<option key={option}>{option}</option>))}
            </select>
          </div>
        </div>
        <div className="row">
          <div className="input-group">
            <label>Allergies</label>
            <div className="checkbox-group">
              {allergyOptions.map(option => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={allergies.includes(option)}
                    onChange={() => handleAllergyChange(option)}
                  /> {option}
                </label>
              ))}
            </div>
          </div>
          <div className="input-group">
            <label>Medical Conditions</label>
            <div className="checkbox-group">
              {medicalConditions.map(option => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={selectedMedical.includes(option)}
                    onChange={() => handleMedicalChange(option)}
                  /> {option}
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={showOther}
                  onChange={handleOtherToggle}
                /> Other
              </label>
              {showOther && (
                <input
                  type="text"
                  placeholder="Enter other"
                  value={otherCondition}
                  style={{ marginTop: '8px' }}
                  onChange={e => setOtherCondition(e.target.value)}
                />
              )}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 24 }}>
          <button className="recommend-btn" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Loading...' : 'Suggest Recommendations'}
          </button>
        </div>
        {error && <div style={{ color: 'red', marginTop: 16, textAlign: 'center' }}>{error}</div>}
        {recommendations && (
          <div className="recommendations" style={{ marginTop: 32 }}>
            <h3>Meal Recommendations</h3>
            {['breakfast', 'lunch', 'dinner'].map(meal => (
              recommendations[meal] && Array.isArray(recommendations[meal]) && (
                <div key={meal}>
                  <strong style={{ textTransform: 'capitalize' }}>{meal}:</strong>
                  <ul>
                    {recommendations[meal].map((item, idx) => (
                      <li key={idx}>
                        <b>{item.dish || item.name}:</b> {item.benefits || item.healthBenefits}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            ))}
            {recommendations.recommendedFoods && (
              <div>
                <strong>Recommended Foods:</strong>
                <ul>
                  {recommendations.recommendedFoods.map((food, idx) => (
                    <li key={idx}>{food}</li>
                  ))}
                </ul>
              </div>
            )}
            {recommendations.foodsToAvoid && (
              <div>
                <strong>Foods to Avoid:</strong>
                <ul>
                  {recommendations.foodsToAvoid.map((food, idx) => (
                    <li key={idx}>{food}</li>
                  ))}
                </ul>
              </div>
            )}
            {recommendations.message && (
              <div style={{ marginTop: 16, color: '#555' }}>
                <pre>{recommendations.message}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
