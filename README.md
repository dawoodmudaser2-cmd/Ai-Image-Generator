# AI Image Generator

A modern AI Text-to-Image Generator built with HTML5, Tailwind CSS, and Vanilla JavaScript, using Hugging Face Inference API (FLUX.1 Dev).

## Features

- **12 Image Styles** - Realistic, Anime, Cinematic, Fantasy, Digital Art, Cartoon, Cyberpunk, Oil Painting, Watercolor, Pixel Art, 3D Render, Sketch
- **Aspect Ratios** - Square (1:1), Portrait (2:3), Landscape (16:9)
- **Quality Levels** - Standard, HD, Ultra HD
- **Creativity Slider** - Fine-tune AI creativity (0-100%)
- **Negative Prompt** - Exclude unwanted elements
- **Prompt Templates** - Pre-built templates for quick start
- **Prompt Suggestions** - Click-to-use suggestions
- **Random Prompt Generator** - Get inspired
- **Image Gallery** - Browse your generated images
- **Prompt History** - Access previously used prompts
- **Favorites** - Save and manage favorite prompts
- **Fullscreen Preview** - View images in fullscreen
- **Download Images** - Save images to your device
- **Copy to Clipboard** - Quick prompt copying
- **Drag & Drop** - Load prompts from .txt files
- **Dark/Light Mode** - Toggle between themes
- **Keyboard Shortcuts** - Ctrl+Enter, Ctrl+L, Ctrl+C
- **Responsive Design** - Works on all devices
- **Statistics Dashboard** - Track your usage

## Tech Stack

- HTML5
- Tailwind CSS (CDN)
- Vanilla JavaScript
- Hugging Face Inference API (FLUX.1 Dev)
- LocalStorage

## Getting Started

1. Open `index.html` in your browser
2. The app comes pre-configured with a Hugging Face token
3. Enter a prompt describing the image you want
4. Select style, aspect ratio, quality, and creativity level
5. Click **Generate** or press **Ctrl+Enter**

### Custom Hugging Face Token

To use your own Hugging Face token:
1. Get a free token from [huggingface.co/settings/tokens](https://huggingface.co/settings/tokens)
2. Paste it in the **Settings** section and click **Save**

### Custom Image Generation Endpoint

For advanced users, you can configure a custom image generation API endpoint in **Settings**. Leave it empty to use Hugging Face.

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| Ctrl + Enter | Generate image |
| Ctrl + L | Clear prompt |
| Ctrl + C | Copy prompt |
| Esc | Close preview |

## Project Structure

```
image-generator/
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom styles & themes
├── js/
│   ├── app.js          # Main application entry point
│   ├── api.js          # Hugging Face API integration
│   ├── gallery.js      # Image gallery management
│   ├── prompt.js       # Prompt engineering & templates
│   ├── storage.js      # LocalStorage operations
│   └── ui.js           # UI manipulation & effects
├── assets/
│   ├── icons/
│   └── images/
└── README.md
```

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT
