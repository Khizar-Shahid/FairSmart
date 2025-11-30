/**
 * Validates and sanitizes chart data to prevent SVG rendering errors
 */
export const sanitizeChartData = (data: number[]): number[] => {
  return data.map((value) => {
    const num = Number(value);
    // Return 0 for invalid values (NaN, Infinity, negative)
    if (!isFinite(num) || num < 0) {
      return 0;
    }
    return num;
  });
};

/**
 * Creates safe chart data object
 */
export const createChartData = (
  labels: string[],
  data: number[],
  minDataPoints: number = 0
) => {
  const sanitizedData = sanitizeChartData(data);
  
  // Ensure we have at least minDataPoints
  if (sanitizedData.length < minDataPoints) {
    const defaultLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return {
      labels: defaultLabels.slice(0, minDataPoints),
      datasets: [
        {
          data: Array(minDataPoints).fill(0),
        },
      ],
    };
  }
  
  return {
    labels: labels.length > 0 ? labels : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: sanitizedData,
      },
    ],
  };
};

