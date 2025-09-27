export const handleApiError = async (response: Response): Promise<void> => {
  if (!response.ok) {
    let errorMessage = `HTTP error ${response.status}`;
    
    try {
      const errorData = await response.json();
      if (errorData.detail) {
        errorMessage = errorData.detail;
      }
    } catch (e) {
      // If we can't parse JSON, use the status text
      errorMessage = response.statusText;
    }
    
    throw new Error(errorMessage);
  }
};

export const isValidationError = (error: any): boolean => {
  return error.message.includes('422') || error.message.includes('validation');
};