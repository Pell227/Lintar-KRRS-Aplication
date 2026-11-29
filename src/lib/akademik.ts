"use client";

import { useEffect, useState } from "react";
import { useCurrentNim } from "./useCurrentNim";

export type Akademik = {
  ipk: number;
  ips: number;
  sks: number;
  kehadiran: number;
};

export type DashboardData = {
  akademik: Akademik;
  jadwal: any[]; // ganti dengan tipe jadwal kamu kalau sudah ada
};

export function useDashboard() {
  const nim = useCurrentNim();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!nim) return;
    let cancelled = false;

    // ganti path sesuai lokasi route.ts kamu, misalnya /api/dashboard
    fetch(`/api/dashboard?nim=${encodeURIComponent(nim)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [nim]);

  return { data, loading };
}
