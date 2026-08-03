/* ============================================
   Prompt Module - AI Prompt Engineering
   ============================================ */

const Prompt = (() => {
  /* ---------- Construct Professional Prompt ---------- */
  const constructPrompt = ({
    userPrompt,
    style = 'Realistic',
    aspectRatio = '1:1',
    quality = 'HD',
    creativity = 50,
    negativePrompt = '',
  } = {}) => {
    const qualityMap = {
      'Standard': 'standard quality, decent resolution',
      'HD': 'high definition, sharp details, clear textures',
      'Ultra HD': 'ultra high definition, 8K resolution, insane details, crystal clear',
    };

    const creativityDesc =
      creativity < 30
        ? 'conservative, faithful to prompt'
        : creativity < 60
        ? 'balanced, moderate creative interpretation'
        : 'highly creative, artistic interpretation, imaginative';

    return `You are an expert AI image generation model.

Create a highly detailed, visually stunning image.

STYLE:
${style}

COMPOSITION:
Aspect Ratio: ${aspectRatio}
Quality Level: ${qualityMap[quality] || quality}
AI Creativity: ${creativity}% (${creativityDesc})

${negativePrompt ? `NEGATIVE PROMPT:\n${negativePrompt}\n` : ''}
USER PROMPT:
${userPrompt}

Generate a masterpiece with cinematic lighting, realistic textures, ultra-detailed composition, sharp focus, vibrant yet harmonious colors, appropriate depth of field, and professional-grade quality.`;
  };

  /* ---------- Prompt Suggestions ---------- */
  const getSuggestions = () => [
    'A serene lakeside cabin at sunset with misty mountains in the background',
    'A futuristic cyberpunk cityscape with neon lights and flying cars',
    'A majestic dragon soaring above ancient castle ruins',
    'An ethereal forest with glowing mushrooms and magical creatures',
    'A portrait of a steampunk inventor with intricate brass goggles',
    'A cosmic nebula with vibrant purples, blues, and golden stars',
    'A traditional Japanese tea house surrounded by cherry blossoms',
    'An underwater city with bioluminescent architecture and sea life',
    'A medieval knight in gleaming armor standing before a grand cathedral',
    'A surreal desert landscape with floating islands and glass structures',
    'A cute cartoon robot tending to a garden of mechanical flowers',
    'A dramatic thunderstorm over a vast wheat field at twilight',
    'An ancient library with towering bookshelves and floating candles',
    'A close-up of a vibrant hummingbird sipping nectar from an exotic flower',
    'A post-apocalyptic world reclaimed by nature with deer roaming',
    'A luxurious Art Deco ballroom with elegant dancers in vintage attire',
    'A mystical phoenix rising from golden embers with rainbow feathers',
    'A neon-lit rain-soaked Tokyo street at midnight with reflections',
    'A peaceful alpine meadow with wildflowers and a crystal-clear stream',
    'An otherworldly alien landscape with twin moons and crystalline flora',
  ];

  /* ---------- Random Prompt ---------- */
  const getRandomPrompt = () => {
    const suggestions = getSuggestions();
    return suggestions[Math.floor(Math.random() * suggestions.length)];
  };

  /* ---------- Prompt Templates ---------- */
  const getTemplates = () => [
    {
      name: 'Fantasy Landscape',
      prompt: 'A breathtaking fantasy landscape with floating islands, waterfalls cascading into clouds, ancient ruins overgrown with glowing vines, and a sky painted in hues of purple and gold',
      style: 'Fantasy',
    },
    {
      name: 'Cyberpunk Portrait',
      prompt: 'A striking cyberpunk character portrait with neon cybernetic implants, holographic tattoos, reflective visor, in a rain-soaked alley with vibrant neon signage',
      style: 'Cyberpunk',
    },
    {
      name: 'Cinematic Scene',
      prompt: 'A dramatic cinematic scene of a lone figure walking through a misty forest at dawn, rays of light breaking through the canopy, volumetric fog, epic atmosphere',
      style: 'Cinematic',
    },
    {
      name: 'Anime Character',
      prompt: 'An anime-style character with flowing colorful hair, large expressive eyes, intricate costume design, dynamic pose, magical energy swirling around, bright pastel background',
      style: 'Anime',
    },
    {
      name: 'Pixel Art Adventure',
      prompt: 'A pixel art scene of a hero standing before a massive dungeon entrance, torches flickering, stars in the night sky, retro game aesthetic, 16-bit style',
      style: 'Pixel Art',
    },
    {
      name: 'Oil Painting Portrait',
      prompt: 'A classical oil painting portrait of a noble figure in rich velvet garments, dramatic chiaroscuro lighting, ornate golden frame, textured brushstrokes, Renaissance era style',
      style: 'Oil Painting',
    },
    {
      name: 'Digital Art Concept',
      prompt: 'A digital art concept of a biomechanical creature blending organic and mechanical elements, intricate details, glowing energy cores, dark atmospheric background',
      style: 'Digital Art',
    },
    {
      name: 'Watercolor Wonder',
      prompt: 'A watercolor painting of a charming coastal village with colorful houses, fishing boats in the harbor, soft pastel washes, paper texture, loose expressive strokes',
      style: 'Watercolor',
    },
  ];

  return {
    constructPrompt,
    getSuggestions,
    getRandomPrompt,
    getTemplates,
  };
})();
