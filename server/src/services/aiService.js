import axios from 'axios';

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5000';

// Service to communicate with AI module
export const predictIssue = async (issueData) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/predict`, {
      description: issueData.description,
      symptoms: issueData.symptoms
    });
    return response.data;
  } catch (error) {
    console.error('AI Service Error:', error.message);
    throw new Error('Failed to get AI prediction');
  }
};

export const getRecommendations = async (carData) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/recommend`, {
      make: carData.make,
      model: carData.model,
      year: carData.year
    });
    return response.data;
  } catch (error) {
    console.error('AI Service Error:', error.message);
    throw new Error('Failed to get recommendations');
  }
};

