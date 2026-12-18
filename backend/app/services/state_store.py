from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from app.config import settings
from app.services.supabase_client import get_supabase_client


def _local_state_path(collection: str) -> Path:
    state_dir = settings.DATA_DIR / "state"
    state_dir.mkdir(parents=True, exist_ok=True)
    return state_dir / f"{collection}.json"


def _read_local_list(collection: str) -> list[dict[str, Any]]:
    path = _local_state_path(collection)
    if not path.exists():
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def _write_local_list(collection: str, items: list[dict[str, Any]]) -> None:
    _local_state_path(collection).write_text(
        json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def list_records(
    table: str,
    filters: dict[str, Any] | None = None,
    order_by: str | None = None,
    desc: bool = False,
    limit: int | None = None,
) -> list[dict[str, Any]]:
    """List records from Supabase table with transparent local JSON fallback."""
    client = get_supabase_client()
    if client is not None:
        try:
            q = client.table(table).select("*")
            if filters:
                for k, v in filters.items():
                    q = q.eq(k, v)
            if order_by:
                q = q.order(order_by, desc=desc)
            if limit:
                q = q.limit(limit)
            res = q.execute()
            if res.data is not None:
                return list(res.data)
        except Exception:
            pass

    items = _read_local_list(table)
    if filters:
        items = [
            item
            for item in items
            if all(item.get(k) == v for k, v in filters.items())
        ]
    if order_by:
        items.sort(key=lambda x: str(x.get(order_by, "")), reverse=desc)
    if limit:
        items = items[:limit]
    return items


def upsert_record(
    table: str,
    record: dict[str, Any],
    conflict_key: str = "id",
) -> dict[str, Any]:
    """Upsert a record to Supabase and mirror locally for resilience."""
    items = _read_local_list(table)
    key_val = record.get(conflict_key)
    replaced = False
    for idx, existing in enumerate(items):
        if existing.get(conflict_key) == key_val:
            items[idx] = {**existing, **record}
            replaced = True
            break
    if not replaced:
        items.append(record)
    _write_local_list(table, items)

    client = get_supabase_client()
    if client is not None:
        try:
            client.table(table).upsert(record, on_conflict=conflict_key).execute()
        except Exception:
            pass
    return record


def delete_record(
    table: str,
    key_field: str,
    key_value: Any,
) -> bool:
    """Delete matching record(s) from Supabase and local JSON."""
    items = _read_local_list(table)
    new_items = [item for item in items if item.get(key_field) != key_value]
    deleted = len(new_items) != len(items)
    if deleted:
        _write_local_list(table, new_items)

    client = get_supabase_client()
    if client is not None:
        try:
            client.table(table).delete().eq(key_field, key_value).execute()
            deleted = True
        except Exception:
            pass
    return deleted
