#!/usr/bin/env python3
"""
LexiFlow IELTS 8,500+ Vocabulary Builder
----------------------------------------
1. Fetches open-source IELTS / Academic vocabulary decks from GitHub (`kajweb/dict`,
   with `KyleBing/english-vocabulary` as secondary remote fallback).
2. Automatically falls back to local `nltk` (WordNet) + `wordfreq` + local project
   lexicon (`src/data/`) if network requests fail or `--offline` is specified.
3. Cleans, deduplicates, and normalizes entries into LexiFlow's `src/data/` schema
   (`id`, `word`, `phonetic`, `partOfSpeech`, `meaning`, `example`, `exampleCn`,
   `mnemonic`, `category`, `letter`).
4. Exports the static dataset to `public/data/ielts-vocab.json`.
"""

from __future__ import annotations

import argparse
import io
import json
import re
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

PROJECT_ROOT = Path(__file__).resolve().parent.parent
OUTPUT_PATH = PROJECT_ROOT / "public" / "data" / "ielts-vocab.json"
INITIAL_WORDS_TS = PROJECT_ROOT / "src" / "data" / "initialWords.ts"
ARTICLES_TS = PROJECT_ROOT / "src" / "data" / "articles.ts"

TARGET_COUNT = 8500
REQUEST_TIMEOUT = 25

# Primary GitHub datasets (kajweb/dict) mapped to IELTS difficulty/category tiers.
KAJWEB_SOURCES: List[Tuple[str, str, str]] = [
    (
        "ielts_core",
        "IELTS_2",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164657744_IELTS_2.zip",
    ),
    (
        "ielts_core",
        "IELTSluan_2",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164624473_IELTSluan_2.zip",
    ),
    (
        "ielts_academic",
        "IELTS_3",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164666922_IELTS_3.zip",
    ),
    (
        "ielts_academic",
        "TOEFL_3",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164667985_TOEFL_3.zip",
    ),
    (
        "ielts_advanced",
        "TOEFL_2",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164640451_TOEFL_2.zip",
    ),
    (
        "ielts_advanced",
        "Level8_2",
        "https://raw.githubusercontent.com/kajweb/dict/master/book/1521164663794_Level8_2.zip",
    ),
]

# Secondary GitHub datasets (KyleBing/english-vocabulary)
KYLEBING_SOURCES: List[Tuple[str, str, str]] = [
    (
        "ielts_core",
        "CET6",
        "https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json/4-CET6-%E9%A1%BA%E5%BA%8F.json",
    ),
    (
        "ielts_academic",
        "KaoYan",
        "https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json/5-%E8%80%83%E7%A0%94-%E9%A1%BA%E5%BA%8F.json",
    ),
    (
        "ielts_academic",
        "TOEFL",
        "https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json/6-%E6%89%98%E7%A6%8F-%E9%A1%BA%E5%BA%8F.json",
    ),
    (
        "ielts_advanced",
        "SAT",
        "https://raw.githubusercontent.com/KyleBing/english-vocabulary/master/json/7-SAT-%E9%A1%BA%E5%BA%8F.json",
    ),
]

POS_MAP = {
    "n": "n.",
    "v": "v.",
    "vt": "v.",
    "vi": "v.",
    "adj": "adj.",
    "adv": "adv.",
    "prep": "prep.",
    "conj": "conj.",
    "pron": "pron.",
    "num": "num.",
    "art": "art.",
    "int": "int.",
    "interj": "int.",
    "aux": "aux.",
}

WORD_PATTERN = re.compile(r"^[a-zA-Z][a-zA-Z\-]{1,28}$")


def fetch_bytes(url: str, timeout: int = REQUEST_TIMEOUT) -> bytes:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "LexiFlow-Vocab-Builder/1.0 (+https://github.com)",
            "Accept": "*/*",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def clean_text(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def normalize_phonetic(raw: str) -> str:
    text = clean_text(raw)
    if not text:
        return "/.../"
    text = text.strip("/[]() ")
    text = text.replace(",", "ˌ").replace("'", "ˈ")
    text = re.sub(r"\s+", " ", text).strip()
    return f"/{text}/" if text else "/.../"


def normalize_pos(raw_poses: List[str]) -> str:
    normalized: List[str] = []
    for raw in raw_poses:
        token = clean_text(raw).lower().rstrip(".")
        mapped = POS_MAP.get(token)
        if not mapped and token:
            mapped = f"{token}."
        if mapped and mapped not in normalized:
            normalized.append(mapped)
        if len(normalized) >= 2:
            break
    return "/".join(normalized) if normalized else "vocab"


def clean_meaning(raw_meanings: List[str]) -> str:
    parts: List[str] = []
    for item in raw_meanings:
        for seg in re.split(r"[；;]+", clean_text(item)):
            seg = seg.strip(" ；;，,")
            if seg and seg not in parts:
                parts.append(seg)
    return "；".join(parts[:4])


def is_clean_cn_sentence(text: str) -> bool:
    if not text or len(text) < 4:
        return False
    if text.startswith("的") or "??" in text:
        return False
    return bool(re.search(r"[\u4e00-\u9fff]", text))


def pick_best_example(
    sentences: List[Dict[str, Any]], word: str, meaning: str
) -> Tuple[str, str, bool]:
    for item in sentences:
        en = clean_text(str(item.get("sContent", "")))
        cn = clean_text(str(item.get("sCn", "")))
        if 18 <= len(en) <= 180 and re.search(r"[a-zA-Z]{3,}", en):
            return en, cn if is_clean_cn_sentence(cn) else "", True

    fallback_en = (
        f'Understanding how "{word}" works in context strengthens academic writing.'
    )
    fallback_cn = f"在语境中理解「{word}（{meaning.split('；')[0]}）」有助于提升学术表达。"
    return fallback_en, fallback_cn, False


def parse_kajweb_entry(
    obj: Dict[str, Any], category: str, require_real_sentence: bool
) -> Optional[Dict[str, Any]]:
    head = clean_text(str(obj.get("headWord", "")))
    if not WORD_PATTERN.match(head):
        return None
    word = head.lower()

    content = obj.get("content", {}).get("word", {}).get("content", {})
    if not isinstance(content, dict):
        return None

    trans_list = content.get("trans") or []
    if not isinstance(trans_list, list) or not trans_list:
        return None

    poses: List[str] = []
    meanings: List[str] = []
    en_defs: List[str] = []
    for t in trans_list:
        if not isinstance(t, dict):
            continue
        if t.get("pos"):
            poses.append(str(t["pos"]))
        if t.get("tranCn"):
            meanings.append(str(t["tranCn"]))
        if t.get("tranOther"):
            en_defs.append(clean_text(str(t["tranOther"])))

    meaning = clean_meaning(meanings)
    if not meaning:
        return None

    raw_phone = (
        content.get("usphone")
        or content.get("ukphone")
        or content.get("phone")
        or ""
    )
    phonetic = normalize_phonetic(str(raw_phone))
    if require_real_sentence and phonetic == "/.../":
        return None

    sentences = content.get("sentence", {}).get("sentences") or []
    example, example_cn, has_real_sentence = pick_best_example(
        sentences if isinstance(sentences, list) else [], word, meaning
    )
    if require_real_sentence and not has_real_sentence:
        return None

    rem_val = clean_text(str((content.get("remMethod") or {}).get("val", "")))
    if rem_val:
        mnemonic = rem_val
    else:
        phrases = (content.get("phrase") or {}).get("phrases") or []
        if isinstance(phrases, list) and phrases and isinstance(phrases[0], dict):
            p_en = clean_text(str(phrases[0].get("pContent", "")))
            p_cn = clean_text(str(phrases[0].get("pCn", "")))
            mnemonic = f"常用搭配：{p_en}（{p_cn}）" if p_en and p_cn else ""
        elif en_defs:
            mnemonic = f"英文释义：{en_defs[0]}"
        else:
            mnemonic = "建议结合例句语境与朗读节奏记忆。"

    return {
        "word": word,
        "phonetic": phonetic,
        "partOfSpeech": normalize_pos(poses),
        "meaning": meaning,
        "example": example,
        "exampleCn": example_cn,
        "mnemonic": mnemonic,
        "category": category,
        "letter": word[0].upper(),
    }


def fetch_from_kajweb(target_count: int) -> List[Dict[str, Any]]:
    records_by_word: Dict[str, Dict[str, Any]] = {}

    for category, label, url in KAJWEB_SOURCES:
        if len(records_by_word) >= target_count:
            break
        try:
            print(f"[GitHub] Downloading kajweb/dict {label} ({category})...")
            raw_zip = fetch_bytes(url)
            require_real = category != "ielts_core"
            added_this_book = 0

            with zipfile.ZipFile(io.BytesIO(raw_zip)) as zf:
                for member in zf.namelist():
                    text = zf.read(member).decode("utf-8", errors="ignore")
                    for line in text.splitlines():
                        if not line.strip():
                            continue
                        try:
                            obj = json.loads(line)
                        except json.JSONDecodeError:
                            continue
                        parsed = parse_kajweb_entry(obj, category, require_real)
                        if not parsed:
                            continue
                        key = parsed["word"]
                        if key not in records_by_word:
                            records_by_word[key] = parsed
                            added_this_book += 1
                            if len(records_by_word) >= target_count:
                                break
                    if len(records_by_word) >= target_count:
                        break
            print(
                f"  -> Added {added_this_book} entries from {label} "
                f"(total: {len(records_by_word)})"
            )
        except (urllib.error.URLError, TimeoutError, zipfile.BadZipFile, OSError) as exc:
            print(f"  [Warn] Failed to fetch {label}: {exc}", file=sys.stderr)

    return list(records_by_word.values())


def fetch_from_kylebing(
    existing: Dict[str, Dict[str, Any]], target_count: int
) -> List[Dict[str, Any]]:
    for category, label, url in KYLEBING_SOURCES:
        if len(existing) >= target_count:
            break
        try:
            print(f"[GitHub] Supplementing from KyleBing/{label} ({category})...")
            raw = fetch_bytes(url).decode("utf-8", errors="ignore")
            items = json.loads(raw)
            if not isinstance(items, list):
                continue
            added = 0
            for item in items:
                if not isinstance(item, dict):
                    continue
                word = clean_text(str(item.get("word", ""))).lower()
                if not WORD_PATTERN.match(word) or word in existing:
                    continue
                trans = item.get("translations") or []
                poses = [str(t.get("type", "")) for t in trans if isinstance(t, dict)]
                meanings = [
                    str(t.get("translation", "")) for t in trans if isinstance(t, dict)
                ]
                meaning = clean_meaning(meanings)
                if not meaning:
                    continue
                phrases = item.get("phrases") or []
                mnemonic = "结合高频词组与学术语境记忆。"
                if phrases and isinstance(phrases[0], dict):
                    p_en = clean_text(str(phrases[0].get("phrase", "")))
                    p_cn = clean_text(str(phrases[0].get("translation", "")))
                    if p_en and p_cn:
                        mnemonic = f"常用搭配：{p_en}（{p_cn}）"

                existing[word] = {
                    "word": word,
                    "phonetic": "/.../",
                    "partOfSpeech": normalize_pos(poses),
                    "meaning": meaning,
                    "example": f'Using "{word}" accurately improves IELTS lexical resource.',
                    "exampleCn": f"准确运用「{word}」有助于提升雅思词汇表现。",
                    "mnemonic": mnemonic,
                    "category": category,
                    "letter": word[0].upper(),
                }
                added += 1
                if len(existing) >= target_count:
                    break
            print(f"  -> Added {added} entries from KyleBing/{label}")
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            print(f"  [Warn] Failed KyleBing/{label}: {exc}", file=sys.stderr)

    return list(existing.values())


def load_local_project_seed() -> Dict[str, Dict[str, Any]]:
    """Parses local `src/data/initialWords.ts` and `src/data/articles.ts` as seed lexicon."""
    seed: Dict[str, Dict[str, Any]] = {}

    if INITIAL_WORDS_TS.exists():
        text = INITIAL_WORDS_TS.read_text(encoding="utf-8", errors="ignore")
        blocks = re.findall(
            r"word:\s*'([^']+)'[\s\S]*?phonetic:\s*'([^']+)'[\s\S]*?"
            r"partOfSpeech:\s*'([^']+)'[\s\S]*?meaning:\s*'([^']+)'[\s\S]*?"
            r"example:\s*'([^']+)'[\s\S]*?exampleCn:\s*'([^']*)'[\s\S]*?"
            r"mnemonic:\s*'([^']*)'",
            text,
        )
        for w, ph, pos, m, ex, ex_cn, mn in blocks:
            wl = w.strip().lower()
            seed[wl] = {
                "word": wl,
                "phonetic": ph,
                "partOfSpeech": pos,
                "meaning": m,
                "example": ex,
                "exampleCn": ex_cn,
                "mnemonic": mn,
                "category": "ielts_core",
                "letter": wl[0].upper(),
            }

    if ARTICLES_TS.exists():
        text = ARTICLES_TS.read_text(encoding="utf-8", errors="ignore")
        entries = re.findall(
            r"\{\s*word:\s*'([^']+)',\s*phonetic:\s*'([^']+)',\s*"
            r"partOfSpeech:\s*'([^']+)',\s*meaning:\s*'([^']+)'\s*\}",
            text,
        )
        for w, ph, pos, m in entries:
            wl = w.strip().lower()
            if wl not in seed:
                seed[wl] = {
                    "word": wl,
                    "phonetic": ph,
                    "partOfSpeech": pos,
                    "meaning": m,
                    "example": f'Seeing "{wl}" inside real reading passages strengthens retention.',
                    "exampleCn": f"在阅读语境中反复遇到「{wl}」能够有效巩固记忆。",
                    "mnemonic": "来自 LexiFlow 本地阅读词典。",
                    "category": "ielts_core",
                    "letter": wl[0].upper(),
                }

    return seed


def generate_local_fallback_vocab(target_count: int) -> List[Dict[str, Any]]:
    """
    Offline fallback when GitHub cannot be reached:
    Uses `wordfreq` + `nltk.corpus.wordnet` (if available) together with local `src/data/`
    seed entries to produce a graded IELTS vocabulary list.
    """
    print("[Fallback] Generating local IELTS vocabulary via nltk / wordfreq + local seed...")
    records: Dict[str, Dict[str, Any]] = load_local_project_seed()

    wn = None
    try:
        import nltk
        from nltk.corpus import wordnet as _wn

        try:
            _wn.synsets("resilient")
            wn = _wn
        except LookupError:
            nltk.download("wordnet", quiet=True)
            nltk.download("omw-1.4", quiet=True)
            wn = _wn
    except Exception as exc:
        print(f"  [Info] nltk/wordnet unavailable ({exc}); skipping WordNet enrichment.")

    top_words: List[str] = []
    zipf_fn = None
    try:
        from wordfreq import top_n_list, zipf_frequency

        top_words = top_n_list("en", 25000)
        zipf_fn = zipf_frequency
    except Exception as exc:
        print(f"  [Info] wordfreq unavailable ({exc}).")
        if wn is not None:
            top_words = list(wn.all_lemma_names(pos=None))

    pos_wn_map = {"n": "n.", "v": "v.", "a": "adj.", "s": "adj.", "r": "adv."}

    for raw_w in top_words:
        if len(records) >= target_count:
            break
        w = raw_w.lower().strip()
        if w in records or not WORD_PATTERN.match(w) or len(w) < 4:
            continue

        freq = zipf_fn(w, "en") if zipf_fn else 3.8
        # Filter out ultra-common function words (> 5.6) and ultra-obscure noise (< 2.5)
        if zipf_fn and (freq > 5.6 or freq < 2.5):
            continue

        if freq >= 4.2:
            category = "ielts_core"
        elif freq >= 3.4:
            category = "ielts_academic"
        else:
            category = "ielts_advanced"

        pos = "vocab"
        meaning = f"雅思分级词汇（词频 Zipf {freq:.1f}）"
        example = f'Mastering "{w}" helps elevate academic IELTS writing and reading.'
        mnemonic = "离线 wordfreq + WordNet 分级生成词条。"

        if wn is not None:
            synsets = wn.synsets(w)
            if not synsets:
                continue
            syn = synsets[0]
            pos = pos_wn_map.get(syn.pos(), "vocab")
            zh_lemmas = [
                l.name().replace("_", " ")
                for l in syn.lemmas("cmn")
            ]
            if zh_lemmas:
                meaning = "；".join(dict.fromkeys(zh_lemmas[:3]))
            else:
                meaning = syn.definition()
            examples = syn.examples()
            if examples:
                example = examples[0].capitalize()
                if not example.endswith("."):
                    example += "."
            mnemonic = f"英文释义：{syn.definition()}"

        records[w] = {
            "word": w,
            "phonetic": "/.../",
            "partOfSpeech": pos,
            "meaning": meaning,
            "example": example,
            "exampleCn": "",
            "mnemonic": mnemonic,
            "category": category,
            "letter": w[0].upper(),
        }

    return list(records.values())


def finalize_and_export(
    entries: List[Dict[str, Any]], output_path: Path
) -> Dict[str, int]:
    category_order = {"ielts_core": 0, "ielts_academic": 1, "ielts_advanced": 2}
    sorted_entries = sorted(
        entries,
        key=lambda item: (category_order.get(item["category"], 9), item["word"]),
    )

    final_list: List[Dict[str, Any]] = []
    counts: Dict[str, int] = {
        "ielts_core": 0,
        "ielts_academic": 0,
        "ielts_advanced": 0,
    }

    for idx, item in enumerate(sorted_entries, start=1):
        cat = item["category"]
        counts[cat] = counts.get(cat, 0) + 1
        final_list.append(
            {
                "id": f"ielts-{idx:04d}",
                "word": item["word"],
                "phonetic": item["phonetic"],
                "partOfSpeech": item["partOfSpeech"],
                "meaning": item["meaning"],
                "example": item["example"],
                "exampleCn": item.get("exampleCn", ""),
                "mnemonic": item.get("mnemonic", ""),
                "category": cat,
                "letter": item["letter"],
            }
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(final_list, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return counts


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Build LexiFlow 8,000+ IELTS static vocabulary JSON."
    )
    parser.add_argument(
        "--target",
        type=int,
        default=TARGET_COUNT,
        help="Target vocabulary count (default: 8500)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=OUTPUT_PATH,
        help="Output JSON file path (default: public/data/ielts-vocab.json)",
    )
    parser.add_argument(
        "--offline",
        action="store_true",
        help="Skip GitHub downloads and run local nltk/wordfreq fallback directly",
    )
    args = parser.parse_args()

    entries: List[Dict[str, Any]] = []
    if not args.offline:
        entries = fetch_from_kajweb(args.target)
        if len(entries) < args.target:
            by_word = {item["word"]: item for item in entries}
            entries = fetch_from_kylebing(by_word, args.target)

    if len(entries) < 1000:
        entries = generate_local_fallback_vocab(args.target)

    counts = finalize_and_export(entries, args.output)
    size_kb = args.output.stat().st_size / 1024
    print(
        f"\n[Done] Exported {sum(counts.values())} IELTS words to {args.output} "
        f"({size_kb:.1f} KB)"
    )
    print(f"       Breakdown: {counts}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
