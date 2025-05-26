# utils/cache.py
import os
import time
import json
import hashlib
from typing import Any, Dict, Optional
from diskcache import Cache
from utils.config import Config

# Create a cache directory
cache_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "cache")
os.makedirs(cache_dir, exist_ok=True)

# Initialize the cache
cache = Cache(cache_dir)

def cache_key(func_name: str, *args: Any, **kwargs: Any) -> str:
    """Generate a cache key from function name and arguments."""
    # Convert args and kwargs to a string representation
    args_str = str(args)
    kwargs_str = str(sorted(kwargs.items()))
    
    # Generate a hash
    key_str = f"{func_name}:{args_str}:{kwargs_str}"
    return hashlib.md5(key_str.encode()).hexdigest()

def cached(func):
    """Decorator to cache function results."""
    def wrapper(*args, **kwargs):
        # Get cache duration from config (default 24 hours)
        cache_duration = Config.get("CACHE_DURATION", 86400)
        
        # Skip cache if duration is 0
        if cache_duration <= 0:
            return func(*args, **kwargs)
        
        # Generate cache key
        key = cache_key(func.__name__, *args, **kwargs)
        
        # Check if result is in cache
        if key in cache:
            cached_result = cache[key]
            # Check if cache is still valid
            if cached_result["timestamp"] + cache_duration > time.time():
                return cached_result["result"]
        
        # Call the function
        result = func(*args, **kwargs)
        
        # Cache the result
        cache[key] = {
            "result": result,
            "timestamp": time.time()
        }
        
        return result
    return wrapper

def clear_cache() -> None:
    """Clear the cache."""
    cache.clear()

def get_cache_stats() -> Dict[str, Any]:
    """Get cache statistics."""
    # cache.stats() returns a tuple of (hits, misses)
    hits, misses = cache.stats(enable=True)
    
    return {
        "size": len(cache),
        "hits": hits,
        "misses": misses,
        "directory": cache_dir
    }