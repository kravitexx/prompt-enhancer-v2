"""
Simple script to generate placeholder icons for the Chrome extension.
Requires PIL/Pillow: pip install Pillow

Run this script from the project root directory:
    python create_icons.py
"""

try:
    from PIL import Image, ImageDraw, ImageFont
    import os
    
    def create_icon(size):
        """Create a simple gradient icon with sparkles"""
        # Create image with gradient background
        img = Image.new('RGB', (size, size))
        draw = ImageDraw.Draw(img)
        
        # Create purple gradient
        for y in range(size):
            # Gradient from #667eea to #764ba2
            r = int(102 + (118 - 102) * y / size)
            g = int(126 + (75 - 126) * y / size)
            b = int(234 + (162 - 234) * y / size)
            draw.line([(0, y), (size, y)], fill=(r, g, b))
        
        # Add sparkle/star effect (simplified)
        star_color = (255, 255, 255)
        
        if size >= 48:
            # Draw a simple star in the center
            center = size // 2
            star_size = size // 4
            
            # Draw a + shape for the star
            draw.line([(center - star_size, center), (center + star_size, center)], 
                     fill=star_color, width=max(2, size//32))
            draw.line([(center, center - star_size), (center, center + star_size)], 
                     fill=star_color, width=max(2, size//32))
            
            # Draw diagonal lines
            offset = int(star_size * 0.7)
            draw.line([(center - offset, center - offset), (center + offset, center + offset)], 
                     fill=star_color, width=max(1, size//48))
            draw.line([(center - offset, center + offset), (center + offset, center - offset)], 
                     fill=star_color, width=max(1, size//48))
        
        # Add some dots for smaller stars
        if size >= 32:
            dot_size = max(2, size // 32)
            positions = [
                (size // 4, size // 4),
                (3 * size // 4, size // 4),
                (size // 4, 3 * size // 4),
                (3 * size // 4, 3 * size // 4),
            ]
            for x, y in positions:
                draw.ellipse([x - dot_size, y - dot_size, x + dot_size, y + dot_size], 
                            fill=star_color)
        
        return img
    
    # Create icons directory if it doesn't exist
    icons_dir = os.path.join('extension', 'icons')
    os.makedirs(icons_dir, exist_ok=True)
    
    # Generate icons at different sizes
    sizes = [16, 32, 48, 128]
    
    print("Generating icons...")
    for size in sizes:
        icon = create_icon(size)
        filepath = os.path.join(icons_dir, f'icon{size}.png')
        icon.save(filepath, 'PNG')
        print(f"✓ Created {filepath}")
    
    print("\n✅ All icons generated successfully!")
    print("Icons are located in: extension/icons/")
    
except ImportError:
    print("❌ Error: PIL/Pillow is not installed")
    print("\nTo install Pillow, run:")
    print("    pip install Pillow")
    print("\nThen run this script again:")
    print("    python create_icons.py")
except Exception as e:
    print(f"❌ Error generating icons: {e}")
    print("\nAlternative: Create icons manually")
    print("See extension/icons/README.md for instructions")
