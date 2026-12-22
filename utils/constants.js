export const BASE_PATH = process.env.NODE_ENV === 'production' ? '/Open-To-Interpretation' : '';
export const getImagePath = (path) => `${BASE_PATH}${path}`;