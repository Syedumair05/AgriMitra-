from PIL import Image

def flood_fill_transparent(image_path, output_path, threshold=230):
    img = Image.open(image_path).convert("RGBA")
    width, height = img.size
    pixels = img.load()

    # To process edge flood-fill
    queue = []
    visited = set()

    # Add all edge pixels
    for x in range(width):
        queue.append((x, 0))
        queue.append((x, height - 1))
    for y in range(height):
        queue.append((0, y))
        queue.append((width - 1, y))

    while queue:
        x, y = queue.pop(0)
        if (x, y) in visited:
            continue
        visited.add((x, y))

        r, g, b, a = pixels[x, y]
        # If it's effectively white/bright
        if r > threshold and g > threshold and b > threshold:
            pixels[x, y] = (r, g, b, 0)  # Make transparent
            
            # Add neighbors
            for dx, dy in [(-1,0), (1,0), (0,-1), (0,1)]:
                nx, ny = x + dx, y + dy
                if 0 <= nx < width and 0 <= ny < height and (nx, ny) not in visited:
                    queue.append((nx, ny))

    img.save(output_path, "PNG")
    print("Done flood filling!")

try:
    flood_fill_transparent('img/logo.jpg', 'img/logo.png', threshold=200)
except Exception as e:
    print(f"Error: {e}")
