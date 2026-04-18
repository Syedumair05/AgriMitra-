from PIL import Image

def remove_white_bg(img_path, output_path, threshold=230):
    img = Image.open(img_path).convert("RGBA")
    width, height = img.size
    
    pixels = img.load()
    
    # Optional: We could do flood fill from the edges, but a basic color threshold works 
    # to delete all white/near-white pixels anywhere
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if r > threshold and g > threshold and b > threshold:
                pixels[x, y] = (0, 0, 0, 0)

    img.save(output_path, "PNG")
    print(f"Saved transparent logo to {output_path}")

try:
    remove_white_bg('img/logo.jpg', 'img/logo.png')
except Exception as e:
    print(f"Error: {e}")
