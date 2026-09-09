import os
from services.character_catalog import CHARACTER_CATALOG

AVATAR_DIR = os.path.join(os.path.dirname(__file__), "static", "avatars")
os.makedirs(AVATAR_DIR, exist_ok=True)

for char in CHARACTER_CATALOG:
    slug = char["slug"]
    name = char["name"]
    game = char["game"]
    color = char.get("accent_color", "#38bdf8")
    
    # Calculate responsive font size for Chinese name inside avatar orb
    name_len = len(name)
    if name_len <= 2:
        font_size = 28
        orb_r = 44
    elif name_len == 3:
        font_size = 22
        orb_r = 46
    elif name_len == 4:
        font_size = 18
        orb_r = 48
    else:
        font_size = 15
        orb_r = 50

    if game == "blue_archive":
        bg_from, bg_to = "#070f26", "#0f172a"
        game_tag = "BLUE ARCHIVE"
        halo_svg = f"""
        <!-- Blue Archive Halo Effect -->
        <ellipse cx="100" cy="38" rx="34" ry="7" fill="none" stroke="{color}" stroke-width="2.5" opacity="0.85" filter="url(#glow)"/>
        <circle cx="100" cy="38" r="2.5" fill="#ffffff"/>
        """
    elif game == "wuthering_waves":
        bg_from, bg_to = "#18120c", "#0f172a"
        game_tag = "WUTHERING WAVES"
        halo_svg = f"""
        <!-- Wuthering Waves Resonance Ring -->
        <circle cx="100" cy="98" r="68" fill="none" stroke="{color}" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.5"/>
        <circle cx="100" cy="98" r="76" fill="none" stroke="{color}" stroke-width="1" stroke-dasharray="3 5" opacity="0.3"/>
        """
    else:  # endfield
        bg_from, bg_to = "#1c1917", "#0a0a0c"
        game_tag = "ARGY ENDFIELD"
        halo_svg = f"""
        <!-- Endfield Tactical Reticle -->
        <polygon points="100,26 114,40 100,54 86,40" fill="none" stroke="{color}" stroke-width="2" opacity="0.75"/>
        <line x1="25" y1="172" x2="175" y2="172" stroke="{color}" stroke-width="1.5" stroke-dasharray="8 6" opacity="0.4"/>
        """
    
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
  <defs>
    <linearGradient id="bg_{slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{bg_from}"/>
      <stop offset="100%" stop-color="{bg_to}"/>
    </linearGradient>
    <linearGradient id="accent_{slug}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{color}"/>
      <stop offset="100%" stop-color="#ffffff"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3.5" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>
  
  <!-- Card Background -->
  <rect width="200" height="200" rx="20" fill="url(#bg_{slug})" />
  <rect width="198" height="198" x="1" y="1" rx="19" fill="none" stroke="{color}" stroke-width="1.5" opacity="0.3" />
  
  <!-- Subtle Grid Accent -->
  <circle cx="100" cy="98" r="54" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.05" />
  
  <!-- Game Themed Graphic -->
  {halo_svg}
  
  <!-- Character Center Avatar Orb -->
  <circle cx="100" cy="98" r="{orb_r}" fill="#0a0c14" stroke="{color}" stroke-width="2" />
  <text x="100" y="{98 + font_size * 0.36:.1f}" font-family="-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif" font-weight="900" font-size="{font_size}" fill="url(#accent_{slug})" text-anchor="middle" letter-spacing="1">{name}</text>
  
  <!-- Bottom Character Slug Subtitle -->
  <text x="100" y="162" font-family="'JetBrains Mono', monospace" font-size="9" font-weight="700" fill="{color}" text-anchor="middle" letter-spacing="1.5" opacity="0.85">{slug.upper()}</text>
  <text x="100" y="177" font-family="'JetBrains Mono', monospace" font-size="7.5" font-weight="600" fill="#64748b" text-anchor="middle" letter-spacing="1">{game_tag}</text>
</svg>"""

    filepath = os.path.join(AVATAR_DIR, f"{slug}.svg")
    with open(filepath, "w", encoding="utf-8") as f:
        f.write(svg.strip() + "\n")

print(f"Generated {len(CHARACTER_CATALOG)} character avatars in {AVATAR_DIR}")
