import { useState, useCallback } from 'react';
import { apiService, CaptchaResponse, CaptchaValidateRequest, ApiError } from '@/lib/api';

export const useCaptcha = () => {
  const [captcha, setCaptcha] = useState<CaptchaResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateCaptcha = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newCaptcha = await apiService.getCaptcha();
      setCaptcha(newCaptcha);
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to generate captcha';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const refreshCaptcha = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const newCaptcha = await apiService.refreshCaptcha();
      setCaptcha(newCaptcha);
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to refresh captcha';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const validateCaptcha = useCallback(async (captchaText: string) => {
    if (!captcha) {
      setError('No captcha available');
      return false;
    }

    setIsLoading(true);
    setError(null);
    try {
      const validateRequest: CaptchaValidateRequest = {
        captcha_id: captcha.captcha_id,
        captcha_text: captchaText,
      };
      
      const response = await apiService.validateCaptcha(validateRequest);
      return response.success === true;
    } catch (err) {
      const errorMessage = err instanceof ApiError ? err.message : 'Failed to validate captcha';
      setError(errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [captcha]);

  return {
    captcha,
    isLoading,
    error,
    generateCaptcha,
    refreshCaptcha,
    validateCaptcha,
  };
};
