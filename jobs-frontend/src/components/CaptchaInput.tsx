import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCaptcha } from '@/hooks/useCaptcha';

interface CaptchaInputProps {
  value: string;
  onChange: (value: string) => void;
  onCaptchaIdChange: (id: string) => void;
  error?: string;
}

export interface CaptchaInputRef {
  refreshCaptcha: () => void;
}

const CaptchaInput = forwardRef<CaptchaInputRef, CaptchaInputProps>(({
  value,
  onChange,
  onCaptchaIdChange,
  error,
}, ref) => {
  const { captcha, isLoading, generateCaptcha, refreshCaptcha } = useCaptcha();
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      generateCaptcha();
    }
  }, []);

  useEffect(() => {
    if (captcha) {
      onCaptchaIdChange(captcha.captcha_id);
    }
  }, [captcha, onCaptchaIdChange]);

  useImperativeHandle(ref, () => ({
    refreshCaptcha: handleRefresh
  }), []);

  const handleRefresh = () => {
    refreshCaptcha();
    onChange('');
  };

  return (
    <div className="space-y-3 w-full">
      <label className="text-sm font-medium text-foreground">
        Security Verification
      </label>
      
      <div className="flex items-center gap-3">
        <motion.div
          key={captcha?.captcha_id}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex justify-center bg-secondary/50 rounded-xl p-2"
        >
          {isLoading || !captcha ? (
            <div className="w-[200px] h-[60px] flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : (
            <img 
              src={captcha.image} 
              alt="CAPTCHA" 
              className="rounded-lg"
              style={{ width: '200px', height: '60px' }}
            />
          )}
        </motion.div>
        
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={handleRefresh}
          disabled={isLoading}
          className="h-12 w-12 rounded-xl hover:bg-primary/10 hover:border-primary/30 transition-colors"
        >
          <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </Button>
      </div>
      
      <Input
        type="text"
        placeholder="Enter text above"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className="input-glass h-12 text-center text-lg tracking-widest font-mono uppercase"
        maxLength={6}
      />
      
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm text-destructive"
        >
          {error}
        </motion.p>
      )}
      
      <p className="text-xs text-muted-foreground text-center">
        Type characters you see in image
      </p>
    </div>
  );
});

CaptchaInput.displayName = 'CaptchaInput';

export default CaptchaInput;
