
const careInstructionsDB = {
  healthy: {
    title: "Your plant is healthy!",
    instructions: [
      "Continue with regular watering schedule",
      "Ensure adequate sunlight exposure",
      "Maintain proper soil nutrition",
      "Monitor for any changes in appearance",
      "Prune dead or yellowing leaves regularly"
    ],
    tips: "Keep up the good work! Regular monitoring helps maintain plant health."
  },
  diseased: {
    title: "Plant Disease Detected",
    generalInstructions: [
      "Isolate the affected plant to prevent spread",
      "Remove infected leaves or parts carefully",
      "Improve air circulation around the plant",
      "Avoid overhead watering",
      "Apply appropriate treatment based on disease type"
    ]
  },
  diseases: {
    "leaf spot": {
      instructions: [
        "Remove and destroy infected leaves",
        "Water at the base of the plant, avoid wetting leaves",
        "Apply fungicide if necessary",
        "Improve air circulation",
        "Avoid overcrowding plants"
      ],
      prevention: "Prevent leaf spot by watering early in the day and ensuring good drainage."
    },
    "powdery mildew": {
      instructions: [
        "Remove severely infected leaves",
        "Apply neem oil or sulfur-based fungicide",
        "Increase air circulation",
        "Reduce humidity around the plant",
        "Water in the morning to allow leaves to dry"
      ],
      prevention: "Prevent powdery mildew by maintaining proper spacing and avoiding overhead watering."
    },
    "rust": {
      instructions: [
        "Remove infected leaves immediately",
        "Apply copper-based fungicide",
        "Improve plant spacing for better air flow",
        "Water at soil level only",
        "Disinfect tools after use"
      ],
      prevention: "Prevent rust by keeping leaves dry and maintaining good plant hygiene."
    },
    "blight": {
      instructions: [
        "Remove and destroy all infected plant parts",
        "Apply appropriate fungicide",
        "Avoid working with plants when wet",
        "Improve drainage",
        "Rotate crops if applicable"
      ],
      prevention: "Prevent blight by using disease-resistant varieties and proper spacing."
    },
    "root rot": {
      instructions: [
        "Remove plant from soil and inspect roots",
        "Cut away all rotted roots",
        "Repot in fresh, well-draining soil",
        "Reduce watering frequency",
        "Ensure pot has proper drainage holes"
      ],
      prevention: "Prevent root rot by using well-draining soil and avoiding overwatering."
    },
    "aphids": {
      instructions: [
        "Spray with water to dislodge insects",
        "Apply insecticidal soap or neem oil",
        "Introduce beneficial insects like ladybugs",
        "Remove heavily infested leaves",
        "Monitor regularly for reinfestation"
      ],
      prevention: "Prevent aphids by maintaining plant health and using companion planting."
    },
    "spider mites": {
      instructions: [
        "Increase humidity around the plant",
        "Spray with water regularly",
        "Apply miticide or neem oil",
        "Isolate affected plant",
        "Prune heavily infested areas"
      ],
      prevention: "Prevent spider mites by maintaining adequate humidity and regular misting."
    }
  }
};
const generateCareInstructions = (disease, isHealthy, confidence) => {
  if (isHealthy) {
    const healthy = careInstructionsDB.healthy;
    return formatInstructions(healthy.title, healthy.instructions, healthy.tips);
  }

  const diseaseKey = disease.toLowerCase().replace(/\s+/g, '_');
  let instructions = careInstructionsDB.diseases[diseaseKey];
  
  if (!instructions) {
    instructions = {
      instructions: careInstructionsDB.diseased.generalInstructions,
      prevention: `For ${disease}, follow general plant care practices and consult with a plant expert for specific treatment.`
    };
  }

  let careText = `Care Instructions for ${disease}:\n\n`;
  careText += `Detection Confidence: ${confidence}%\n\n`;
  
  careText += "Immediate Actions:\n";
  instructions.instructions.forEach((instruction, index) => {
    careText += `${index + 1}. ${instruction}\n`;
  });

  if (instructions.prevention) {
    careText += `\nPrevention Tips:\n${instructions.prevention}\n`;
  }

  if (confidence < 70) {
    careText += "\n⚠️ Note: The confidence level is moderate. Consider consulting with a plant expert for confirmation.\n";
  }

  return careText;
};
const formatInstructions = (title, instructions, tips = null) => {
  let text = `${title}\n\n`;
  text += "Care Recommendations:\n";
  instructions.forEach((instruction, index) => {
    text += `${index + 1}. ${instruction}\n`;
  });
  if (tips) {
    text += `\n💡 ${tips}\n`;
  }
  return text;
};
const getDetailedCareInstructions = (disease, isHealthy, confidence) => {
  if (isHealthy) {
    return {
      status: "healthy",
      ...careInstructionsDB.healthy,
      confidence
    };
  }

  const diseaseKey = disease.toLowerCase().replace(/\s+/g, '_');
  const instructions = careInstructionsDB.diseases[diseaseKey] || {
    instructions: careInstructionsDB.diseased.generalInstructions,
    prevention: "Follow general plant care practices."
  };

  return {
    status: "diseased",
    disease,
    confidence,
    ...instructions
  };
};

module.exports = {
  generateCareInstructions,
  getDetailedCareInstructions,
};

