from __future__ import annotations

import os
from slowapi import Limiter
from slowapi.util import get_remote_address

_testing = os.getenv("TESTING", "").strip().lower() == "true"

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["120/minute"],
    enabled=not _testing,
)
