import re
import logging
import asyncio
from typing import List, Tuple, Dict, Optional
import httpx
try:
    import pykakasi
    _kks = pykakasi.kakasi()
except Exception:
    _kks = None
try:
    import pypinyin
except ImportError:
    pypinyin = None

from database import get_connection

logger = logging.getLogger("anime_gallery.services.character_resolver")

# =========================================================================
# 1. Base Static Dictionary & Dynamic Catalog Loading
# =========================================================================
STATIC_CHARACTER_MAP: Dict[str, Tuple[List[str], str]] = {}

def _normalize_key(text: str) -> str:
    """Normalize names for fuzzy matching: lowercase, strip all spaces, dots, hyphens, and middle dots."""
    return re.sub(r"[\s·・\-_()（）]", "", text or "").lower()

def _sanitize_tags(raw_tags: List[str]) -> List[str]:
    out = []
    for t in raw_tags:
        t = (t or "").strip()
        if not t or t.startswith("_") or t in ("()", "_()"):
            continue
        clean = re.sub(r"_\(\)", "", t).replace("()", "")
        if clean and clean not in out:
            out.append(clean)
    return out

def _register_character(name: str, booru_tags: List[str], pixiv_tag: str, aliases: Optional[List[str]] = None):
    clean_tags = _sanitize_tags(booru_tags)
    clean_pixiv = (pixiv_tag or name).strip()
    val = (clean_tags, clean_pixiv)
    
    # Store exact and lower
    STATIC_CHARACTER_MAP[name] = val
    STATIC_CHARACTER_MAP[name.lower()] = val
    STATIC_CHARACTER_MAP[_normalize_key(name)] = val
    
    if aliases:
        for alias in aliases:
            if not alias: continue
            STATIC_CHARACTER_MAP[alias] = val
            STATIC_CHARACTER_MAP[alias.lower()] = val
            STATIC_CHARACTER_MAP[_normalize_key(alias)] = val

# A. Load Legacy Game Catalogs (Blue Archive, Wuthering Waves, Endfield)
try:
    from services.character_catalog import CHARACTER_CATALOG
    for item in CHARACTER_CATALOG:
        _register_character(
            item["name"], 
            item.get("booru_tags", []), 
            item.get("pixiv_tag", item["name"]), 
            item.get("aliases", [])
        )
except Exception as e:
    logger.warning(f"Could not load legacy character catalog: {e}")

# B. Load Universal ACG Character & Alias Knowledge Base
try:
    from services.acg_characters_data import ACG_CHARACTERS_DATA
    for item in ACG_CHARACTERS_DATA:
        _register_character(
            item["name"], 
            item.get("booru_tags", []), 
            item.get("pixiv_tag", item["name"]), 
            item.get("aliases", [])
        )
except Exception as e:
    logger.warning(f"Could not load ACG character data: {e}")

logger.info(f"CharacterResolver initialized with {len(STATIC_CHARACTER_MAP)} static map entries/aliases.")

# =========================================================================
# 2. Intelligent Multi-Tier Character Resolver
# =========================================================================
class CharacterResolver:
    """
    Universal Intelligent Anime & ACG Character Tag Resolver.
    Multi-Tier Resolution Cascade:
      1. Memory Cache (0.0001s instant hit)
      2. Comprehensive Static ACG Knowledge Base (Exact & Normalized match)
      3. Persistent SQLite Cache (character_aliases table)
      4. Live Online Cascading Resolution:
         - Tier 4A: Bangumi (bgm.tv) Open API -> Resolves Chinese to official Japanese Kanji/Kana
         - Tier 4B: Danbooru Wiki Pages (`other_names_match`) -> Resolves Japanese/English/Chinese to official Booru Character Tag
         - Tier 4C: Danbooru Category 4 (Character) Tag Autocomplete API
         - Tier 4D: Pykakasi Hepburn Romanization engine (Kanji/Kana -> Hepburn Romaji)
      5. Automatic Permanent SQLite Caching for future queries
    """
    _memory_cache: Dict[str, Tuple[List[str], str]] = {}

    @classmethod
    async def resolve(cls, character_name: str) -> Tuple[List[str], str]:
        clean_name = character_name.strip()
        if not clean_name:
            return ([], "")

        clean_lower = clean_name.lower()
        norm_key = _normalize_key(clean_name)

        # 1. Check in-memory cache
        if clean_name in cls._memory_cache:
            return cls._memory_cache[clean_name]
        if clean_lower in cls._memory_cache:
            return cls._memory_cache[clean_lower]
        if norm_key in cls._memory_cache:
            return cls._memory_cache[norm_key]

        # 2. Check Comprehensive Static ACG Knowledge Base
        if clean_name in STATIC_CHARACTER_MAP:
            res = STATIC_CHARACTER_MAP[clean_name]
            cls._memory_cache[clean_name] = res
            return res
        if clean_lower in STATIC_CHARACTER_MAP:
            res = STATIC_CHARACTER_MAP[clean_lower]
            cls._memory_cache[clean_name] = res
            return res
        if norm_key in STATIC_CHARACTER_MAP:
            res = STATIC_CHARACTER_MAP[norm_key]
            cls._memory_cache[clean_name] = res
            return res

        # 3. Check SQLite DB Cache
        try:
            conn = get_connection()
            conn.execute("""
                CREATE TABLE IF NOT EXISTS character_aliases (
                    query_name TEXT PRIMARY KEY,
                    booru_tags TEXT NOT NULL,
                    pixiv_keyword TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            row = conn.execute(
                "SELECT booru_tags, pixiv_keyword FROM character_aliases WHERE query_name = ? OR query_name = ? COLLATE NOCASE", 
                (clean_name, clean_lower)
            ).fetchone()
            conn.close()

            if row:
                tags = [t.strip() for t in row["booru_tags"].split(",") if t.strip()]
                res = (tags, row["pixiv_keyword"])
                cls._memory_cache[clean_name] = res
                cls._memory_cache[norm_key] = res
                return res
        except Exception as e:
            logger.warning(f"DB alias lookup error: {e}")

        # 4. Online Cascading Multi-Engine Resolution
        logger.info(f"Triggering Online Multi-Engine Resolution for unrecognized character '{clean_name}'...")
        online_res = await cls._resolve_online(clean_name)
        if online_res:
            cls._memory_cache[clean_name] = online_res
            cls._memory_cache[clean_lower] = online_res
            cls._memory_cache[norm_key] = online_res
            
            # Save to SQLite DB for future instant hits
            try:
                conn = get_connection()
                conn.execute(
                    "INSERT OR REPLACE INTO character_aliases (query_name, booru_tags, pixiv_keyword) VALUES (?, ?, ?)",
                    (clean_name, ",".join(online_res[0]), online_res[1])
                )
                conn.commit()
                conn.close()
            except Exception as e:
                logger.warning(f"Failed to persist alias to DB: {e}")
            return online_res

        # 5. Smart Hepburn / Slug Fallback (Never return broken raw pinyin)
        booru_tags = []
        if _kks:
            try:
                conv = _kks.convert(clean_name)
                parts = [p['hepburn'] for p in conv if p.get('hepburn')]
                if parts:
                    hepburn_tag = "_".join(parts).lower()
                    if hepburn_tag not in booru_tags:
                        booru_tags.append(hepburn_tag)
            except Exception:
                pass

        raw_slug = clean_name.replace(" ", "_").lower()
        if raw_slug not in booru_tags:
            booru_tags.append(raw_slug)

        fallback_res = (booru_tags, clean_name)
        cls._memory_cache[clean_name] = fallback_res
        return fallback_res

    @classmethod
    async def _resolve_online(cls, clean_name: str) -> Optional[Tuple[List[str], str]]:
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AnimeGalleryBot/2.0 (contact: admin@localhost)",
            "Accept": "application/json"
        }

        async with httpx.AsyncClient(timeout=4.0, headers=headers) as client:
            ja_name = None

            # -------------------------------------------------------------
            # Tier 4A: Bangumi (bgm.tv) Open API (Chinese -> Official Japanese)
            # -------------------------------------------------------------
            try:
                bgm_url = "https://api.bgm.tv/v0/search/characters"
                bgm_resp = await client.post(bgm_url, json={"keyword": clean_name})
                if bgm_resp.status_code == 200:
                    data = bgm_resp.json()
                    items = data.get("data", [])
                    if items:
                        primary_item = items[0]
                        ja_name = primary_item.get("name")
                        logger.info(f"Bangumi resolved '{clean_name}' -> Official Japanese: '{ja_name}'")
            except Exception as e:
                logger.debug(f"Bangumi search failed for {clean_name}: {e}")

            # -------------------------------------------------------------
            # Tier 4B: Danbooru Wiki Pages (`other_names_match`)
            # -------------------------------------------------------------
            candidates_to_query = [clean_name]
            if ja_name and ja_name not in candidates_to_query:
                candidates_to_query.insert(0, ja_name)

            for q_term in candidates_to_query:
                try:
                    wiki_url = "https://danbooru.donmai.us/wiki_pages.json"
                    resp = await client.get(wiki_url, params={"search[other_names_match]": f"*{q_term}*", "limit": 3})
                    if resp.status_code == 200:
                        wiki_items = resp.json()
                        if isinstance(wiki_items, list) and len(wiki_items) > 0:
                            primary = wiki_items[0]
                            main_tag = primary.get("title", "")
                            other_names = primary.get("other_names", [])

                            booru_tags = [main_tag]
                            clean_tag = re.sub(r"_\([^)]+\)", "", main_tag)
                            if clean_tag and clean_tag not in booru_tags:
                                booru_tags.append(clean_tag)

                            pixiv_kw = ja_name or clean_name
                            for on in other_names:
                                if re.search(r"[\u3040-\u309F\u30A0-\u30FF]", on):
                                    pixiv_kw = on.strip()
                                    break

                            logger.info(f"Danbooru Wiki resolved '{clean_name}' -> Booru: {booru_tags}, Pixiv: '{pixiv_kw}'")
                            return (booru_tags, pixiv_kw)
                except Exception as e:
                    logger.debug(f"Danbooru Wiki search failed for {q_term}: {e}")

            # -------------------------------------------------------------
            # Tier 4C: Danbooru Category 4 (Character) Tag Autocomplete
            # -------------------------------------------------------------
            # Try searching Danbooru tags directly with Hepburn romaji or English
            term_for_tags = ja_name or clean_name
            if _kks:
                try:
                    conv = _kks.convert(term_for_tags)
                    hepburn_parts = [p['hepburn'] for p in conv if p.get('hepburn')]
                    if hepburn_parts:
                        romaji_str = "_".join(hepburn_parts).lower()
                        tag_url = "https://danbooru.donmai.us/tags.json"
                        resp = await client.get(tag_url, params={"search[name_matches]": f"*{romaji_str}*", "search[category]": 4, "limit": 3})
                        if resp.status_code == 200:
                            tag_data = resp.json()
                            if isinstance(tag_data, list) and len(tag_data) > 0:
                                best_tag = tag_data[0].get("name")
                                booru_tags = [best_tag]
                                clean_tag = re.sub(r"_\([^)]+\)", "", best_tag)
                                if clean_tag and clean_tag not in booru_tags:
                                    booru_tags.append(clean_tag)
                                logger.info(f"Danbooru Category 4 Tag matched '{romaji_str}' -> {booru_tags}")
                                return (booru_tags, ja_name or clean_name)
                except Exception as e:
                    logger.debug(f"Hepburn tag lookup failed: {e}")

            # If Bangumi gave us a Japanese name, use its pure Hepburn romanization
            if ja_name and _kks:
                try:
                    conv = _kks.convert(ja_name)
                    hepburn_parts = [p['hepburn'] for p in conv if p.get('hepburn')]
                    if hepburn_parts:
                        full_romaji = "_".join(hepburn_parts).lower()
                        logger.info(f"Hepburn Fallback resolved '{clean_name}' -> Booru: ['{full_romaji}'], Pixiv: '{ja_name}'")
                        return ([full_romaji], ja_name)
                except Exception:
                    pass

        return None
