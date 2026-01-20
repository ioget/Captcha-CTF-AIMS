import random
import string
import io
import base64
import hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from datetime import datetime

class CaptchaGenerator:
    def __init__(self, width=200, height=80, length=6):
        self.width = width
        self.height = height
        self.length = length
        self.fonts = self._get_fonts()
    
    def _get_fonts(self):
        """Try to load available fonts, fallback to default if none available"""
        fonts = []
        try:
            # Try to load system fonts
            font_paths = [
                '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
                '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',
                '/System/Library/Fonts/Arial.ttf',
                'arial.ttf'
            ]
            
            for font_path in font_paths:
                try:
                    fonts.append(ImageFont.truetype(font_path, random.randint(24, 36)))
                except:
                    continue
        except:
            pass
        
        # Fallback to default font
        if not fonts:
            fonts = [ImageFont.load_default()]
        
        return fonts
    
    def _generate_text(self):
        """Generate random text with uppercase letters and digits"""
        chars = string.ascii_uppercase + string.digits
        # Remove confusing characters
        chars = chars.replace('0', '').replace('O', '').replace('I', '').replace('1', '').replace('L', '')
        return ''.join(random.choice(chars) for _ in range(self.length))
    
    def _add_noise_lines(self, draw, draw_area=None):
        """Add random lines for noise"""
        # Add main noise lines
        for _ in range(random.randint(3, 6)):
            if draw_area:
                # Lines within drawing area only
                x1 = random.randint(draw_area['left'], draw_area['right'])
                y1 = random.randint(draw_area['top'], draw_area['bottom'])
                x2 = random.randint(draw_area['left'], draw_area['right'])
                y2 = random.randint(draw_area['top'], draw_area['bottom'])
            else:
                # Lines anywhere on image
                x1 = random.randint(0, self.width)
                y1 = random.randint(0, self.height)
                x2 = random.randint(0, self.width)
                y2 = random.randint(0, self.height)
            
            color = (random.randint(150, 200), random.randint(150, 200), random.randint(150, 200))
            draw.line([(x1, y1), (x2, y2)], fill=color, width=random.randint(1, 2))
        
        # Add 4 additional confusion lines
        for _ in range(4):
            if draw_area:
                # Confusion lines within drawing area
                x1 = random.randint(draw_area['left'], draw_area['right'])
                y1 = random.randint(draw_area['top'], draw_area['bottom'])
                x2 = random.randint(draw_area['left'], draw_area['right'])
                y2 = random.randint(draw_area['top'], draw_area['bottom'])
            else:
                # Confusion lines anywhere on image
                x1 = random.randint(0, self.width)
                y1 = random.randint(0, self.height)
                x2 = random.randint(0, self.width)
                y2 = random.randint(0, self.height)
            
            # Different colors for confusion lines (lighter)
            color = (random.randint(100, 180), random.randint(100, 180), random.randint(100, 180))
            width = random.randint(1, 3)
            
            # Random line styles for more confusion
            line_type = random.choice(['straight', 'dashed', 'dotted'])
            
            if line_type == 'straight':
                draw.line([(x1, y1), (x2, y2)], fill=color, width=width)
            elif line_type == 'dashed':
                # Draw dashed line
                distance = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
                dashes = int(distance / 10)
                for i in range(0, dashes, 2):
                    t = i / dashes
                    px = x1 + t * (x2 - x1)
                    py = y1 + t * (y2 - y1)
                    draw.line([(px, py), (px + 5, py + 5)], fill=color, width=width)
            else:  # dotted
                # Draw dotted line
                distance = ((x2 - x1) ** 2 + (y2 - y1) ** 2) ** 0.5
                dots = int(distance / 8)
                for i in range(dots):
                    t = i / dots
                    px = x1 + t * (x2 - x1)
                    py = y1 + t * (y2 - y1)
                    draw.point((px, py), fill=color)
    
    def _add_noise_dots(self, draw):
        """Add random noise dots to the image"""
        # Add regular noise dots
        for _ in range(random.randint(50, 150)):
            x = random.randint(0, self.width)
            y = random.randint(0, self.height)
            color = (random.randint(50, 200), random.randint(50, 200), random.randint(50, 200))
            draw.point((x, y), fill=color)
        
        # Add small circles for confusion
        for _ in range(random.randint(10, 25)):
            x = random.randint(0, self.width)
            y = random.randint(0, self.height)
            radius = random.randint(1, 3)
            color = (random.randint(100, 180), random.randint(100, 180), random.randint(100, 180))
            draw.ellipse([x-radius, y-radius, x+radius, y+radius], fill=color, outline=color)
        
        # Add arc segments for extra confusion
        for _ in range(random.randint(3, 8)):
            x = random.randint(0, self.width)
            y = random.randint(0, self.height)
            width = random.randint(20, 60)
            height = random.randint(10, 40)
            start = random.randint(0, 360)
            end = start + random.randint(45, 180)
            color = (random.randint(80, 160), random.randint(80, 160), random.randint(80, 160))
            draw.arc([x, y, x+width, y+height], start, end, fill=color, width=random.randint(1, 2))
    
    def _distort_image(self, image):
        """Apply distortion effects to image"""
        # Convert to numpy array for manipulation
        img_array = np.array(image)
        
        # Apply wave distortion
        rows, cols = img_array.shape[:2]
        distorted = np.zeros_like(img_array)
        
        for i in range(rows):
            # Horizontal wave
            offset_x = int(3 * np.sin(i / 15.0))
            # Vertical wave
            offset_y = int(2 * np.cos(i / 25.0))
            
            # Apply offsets with boundary checking
            for j in range(cols):
                new_x = j + offset_x
                new_y = i + offset_y
                
                if 0 <= new_x < cols and 0 <= new_y < rows:
                    distorted[i, j] = img_array[new_y, new_x]
                else:
                    distorted[i, j] = img_array[i, j]
        
        # Apply simple perspective-like distortion using numpy
        if random.random() > 0.5:
            # Create simple skew effect
            skew_amount = random.uniform(-0.1, 0.1)
            for i in range(rows):
                offset = int(skew_amount * i)
                for j in range(cols):
                    new_j = j + offset
                    if 0 <= new_j < cols:
                        distorted[i, new_j] = distorted[i, j]
        
        # Convert back to PIL Image
        distorted = Image.fromarray(distorted)
        
        # Apply Gaussian blur randomly
        if random.random() > 0.6:
            distorted = distorted.filter(ImageFilter.GaussianBlur(radius=random.uniform(0.3, 0.8)))
        
        # Apply random brightness/contrast
        if random.random() > 0.5:
            from PIL import ImageEnhance
            enhancer = ImageEnhance.Brightness(distorted)
            distorted = enhancer.enhance(random.uniform(0.8, 1.2))
            
            enhancer = ImageEnhance.Contrast(distorted)
            distorted = enhancer.enhance(random.uniform(0.9, 1.3))
        
        return distorted
    
    def generate_captcha(self):
        """Generate a complete CAPTCHA with image and text"""
        # Generate text
        text = self._generate_text()
        
        # Create image with light background and padding
        padding = 20  # Padding intérieur réduit
        image = Image.new('RGB', (self.width, self.height), color=(240, 240, 245))
        draw = ImageDraw.Draw(image)
        
        # Add background noise
        self._add_noise_dots(draw)
        
        # Define drawing area with padding
        draw_area = {
            'left': padding,
            'top': padding,
            'right': self.width - padding,
            'bottom': self.height - padding
        }
        
        # Calculate available width for characters
        available_width = draw_area['right'] - draw_area['left']
        available_height = draw_area['bottom'] - draw_area['top']
        
        # Ensure minimum space for characters
        if available_width < self.length * 25:  # 25px minimum per character
            padding = max(5, (self.width - self.length * 25) // 2)
            draw_area = {
                'left': padding,
                'top': padding,
                'right': self.width - padding,
                'bottom': self.height - padding
            }
            available_width = draw_area['right'] - draw_area['left']
            available_height = draw_area['bottom'] - draw_area['top']
        
        # Draw each character with random properties
        current_x = draw_area['left']
        
        for i, char in enumerate(text):
            # Random font
            font = random.choice(self.fonts)
            
            # Random color (dark enough to be readable)
            color = (random.randint(0, 100), random.randint(0, 100), random.randint(0, 100))
            
            # Random rotation
            angle = random.randint(-30, 30)
            
            # Get character size
            try:
                bbox = draw.textbbox((0, 0), char, font=font)
                char_width_actual = bbox[2] - bbox[0]
                char_height_actual = bbox[3] - bbox[1]
            except:
                char_width_actual = 20
                char_height_actual = 30
            
            # Ensure character fits in available space
            char_width_actual = min(char_width_actual, available_width // self.length)
            char_height_actual = min(char_height_actual, available_height)
            
            # Random Y position within drawing area
            min_y = draw_area['top']
            max_y = max(min_y, draw_area['bottom'] - char_height_actual)
            
            if max_y <= min_y:
                y = draw_area['top']
            else:
                y = random.randint(min_y, max_y)
            
            # Create character image with proper size and padding
            char_img = Image.new('RGBA', (char_width_actual + 15, char_height_actual + 15), (0, 0, 0, 0))
            char_draw = ImageDraw.Draw(char_img)
            
            # Draw character centered in temp image
            char_draw.text((7, 7), char, font=font, fill=color)
            
            # Rotate character
            char_img = char_img.rotate(angle, expand=1)
            
            # Paste character onto main image
            image.paste(char_img, (current_x, y), char_img)
            
            # Move to next character position with spacing
            spacing = max(5, (available_width - char_width_actual * self.length) // self.length)
            current_x += char_width_actual + spacing
        
        # Add noise lines (only in drawing area)
        self._add_noise_lines(draw, draw_area)
        
        # Apply distortion
        image = self._distort_image(image)
        
        # Convert to base64
        buffer = io.BytesIO()
        image.save(buffer, format='PNG')
        image_base64 = base64.b64encode(buffer.getvalue()).decode('utf-8')
        
        # Create hash of the text
        text_hash = hashlib.sha256(text.encode()).hexdigest()
        
        return {
            'text': text,
            'text_hash': text_hash,
            'image_base64': image_base64,
            'image_data': f'data:image/png;base64,{image_base64}'
        }

def generate_captcha_text():
    """Simple function to generate captcha text for testing"""
    chars = string.ascii_uppercase + string.digits
    chars = chars.replace('0', '').replace('O', '').replace('I', '').replace('1', '').replace('L', '')
    return ''.join(random.choice(chars) for _ in range(6))