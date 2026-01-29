export const syncAttendance = async (payload: any) => {
  // Prefer a configured admin sync URL (Vite env var), otherwise persist locally
  const url = (import.meta as any).env?.VITE_ADMIN_SYNC_URL as string | undefined;
  if (url) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`Sync failed: ${res.status}`);
    return res.json();
  }

  // Fallback: save to localStorage for admin retrieval
  try {
    const key = 'mz_admin_sync_v1';
    const record = { ts: new Date().toISOString(), payload };
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    existing.unshift(record);
    localStorage.setItem(key, JSON.stringify(existing));
    return { status: 'saved_local', key };
  } catch (e) {
    throw new Error('Local persistence failed');
  }
};

export const exportAttendance = (payload: any, fileName = 'attendance-sync.json') => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
