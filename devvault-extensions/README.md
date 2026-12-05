# DevVault Extensions for FlyEnv

Ekstensi pendamping untuk fork **`frnzwill21/FlyEnv`** (berbasis [`xpf0000/FlyEnv`](https://github.com/xpf0000/FlyEnv)) guna menyatukan deteksi toolchain lokal di **`D:\Z-Fold\Dev`** (Windows) serta menambahkan dukungan modul **`vcpkg`**.

## Komponen
- `devvault_registry.json` — Daftar modul & path default di bawah `D:\Z-Fold\Dev`.
- `devvault_sync.ps1` — Skrip PowerShell untuk `status` (health-check), `sync` (sinkronisasi System Variables & `PATH`), dan `backup` (ekspor Registry env ke JSON).
- `vcpkg-module.ts` — Detektor & pembaca versi `vcpkg` (`VCPKG_ROOT`).
- `autodiscovery.ts` — Pemindai otomatis toolchain eksisting di `DEV_VAULT` (`D:\Z-Fold\Dev`) agar langsung dikenali tanpa perlu unduh ulang.

## Penggunaan Cepat (Windows PowerShell)
```powershell
# Cek status seluruh tools coding di PATH global
.\devvault-extensions\devvault_sync.ps1 -Action status

# Backup System & User Environment Variables ke JSON
.\devvault-extensions\devvault_sync.ps1 -Action backup

# Sinkronkan Environment Variables & PATH dari devvault_registry.json
.\devvault-extensions\devvault_sync.ps1 -Action sync
```
