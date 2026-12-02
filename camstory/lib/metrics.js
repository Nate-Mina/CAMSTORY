export function calculateMetrics(scores) {
  if (!Array.isArray(scores) || scores.length === 0) {
    throw new Error('Camera scores are required to calculate metrics.');
  }

  const totalScore = scores.reduce((total, entry) => total + entry.score, 0);

  return {
    modelAccuracy: totalScore / (scores.length * 100),
    cameraCount: scores.length,
    coverage: `${scores.length}+`,
  };
}
