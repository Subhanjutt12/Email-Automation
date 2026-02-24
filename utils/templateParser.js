const personalizeTemplate = (text, variables = {}) => {
  return Object.entries(variables).reduce((result, [key, value]) => {
    const safeValue = value ?? '';
    const pattern = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
    return result.replace(pattern, safeValue);
  }, text);
};

module.exports = {
  personalizeTemplate,
};
