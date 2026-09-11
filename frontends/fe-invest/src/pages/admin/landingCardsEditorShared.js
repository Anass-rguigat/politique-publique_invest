import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../admin/api";
import { adminToastError } from "../../admin/notify";

export function useLandingCardsEditor({
  pageType,
  emptyRow,
  recordToRow,
  rowSnapshot,
  rowToPayload,
  isRowFilled,
  maxItems = null,
}) {
  const [rows, setRows] = useState([emptyRow()]);
  const [savedRows, setSavedRows] = useState(null);
  const [rowCount, setRowCount] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const recordsToRows = useCallback(
    (list) => {
      const items = (list || [])
        .filter((x) => x.pageType === pageType)
        .sort((a, b) => String(a.id).localeCompare(String(b.id)));
      if (!items.length) return [emptyRow()];
      return items.map(recordToRow);
    },
    [emptyRow, pageType, recordToRow],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/admin/donnees/sections-page");
      const list = Array.isArray(data) ? data : [];
      const next = recordsToRows(list);
      setRows(next);
      setSavedRows(rowSnapshot(next));
      setRowCount(Math.max(1, next.length));
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setLoading(false);
    }
  }, [recordsToRows, rowSnapshot]);

  useEffect(() => {
    void load();
  }, [load]);

  const onRowChange = (index, key, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const patchRow = (index, patch) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
  };

  const addRow = () => {
    if (maxItems != null && rowCount >= maxItems) return;
    setRows((prev) => [...prev, emptyRow()]);
    setRowCount((n) => n + 1);
  };

  const removeRow = (index) => {
    if (rowCount <= 1) return;
    setRows((prev) => prev.filter((_, i) => i !== index));
    setRowCount((n) => n - 1);
  };

  const visibleRows = useMemo(() => rows.slice(0, rowCount), [rows, rowCount]);

  const isDirty = useMemo(() => {
    if (!savedRows) {
      return visibleRows.some(isRowFilled);
    }
    return JSON.stringify(rowSnapshot(visibleRows)) !== JSON.stringify(savedRows);
  }, [visibleRows, savedRows, isRowFilled, rowSnapshot]);

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      const toSave = visibleRows.filter(isRowFilled);
      const savedIds = [];

      for (const row of toSave) {
        const payload = rowToPayload(row);
        const saved = row.id
          ? await apiFetch(`/admin/donnees/sections-page/${row.id}`, {
              method: "PUT",
              body: JSON.stringify(payload),
            })
          : await apiFetch("/admin/donnees/sections-page", {
              method: "POST",
              body: JSON.stringify(payload),
            });
        savedIds.push(saved.id);
      }

      const previousIds = (savedRows || []).map((r) => r.id).filter(Boolean);
      for (const id of previousIds) {
        if (!savedIds.includes(id)) {
          await apiFetch(`/admin/donnees/sections-page/${id}`, { method: "DELETE" });
        }
      }

      const data = await apiFetch("/admin/donnees/sections-page");
      const list = Array.isArray(data) ? data : [];
      const next = recordsToRows(list);
      setRows(next);
      setSavedRows(rowSnapshot(next));
      setRowCount(Math.max(1, next.length));
    } catch (err) {
      setError(adminToastError(err));
    } finally {
      setSaving(false);
    }
  };

  const hasContent = savedRows?.some(isRowFilled);

  return {
    rows,
    visibleRows,
    rowCount,
    loading,
    saving,
    error,
    isDirty,
    hasContent,
    onRowChange,
    patchRow,
    addRow,
    removeRow,
    save,
    maxItems,
  };
}
