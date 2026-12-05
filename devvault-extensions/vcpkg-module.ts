import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

export interface VcpkgInfo {
  installed: boolean
  root: string
  executable: string
  version: string | null
  envConfigured: boolean
}

/**
 * Detects a local vcpkg installation inside the DevVault root (default: D:\Z-Fold\Dev\vcpkg)
 * or via the VCPKG_ROOT environment variable.
 */
export function detectVcpkg(vaultRoot = process.env.DEV_VAULT || 'D:\\Z-Fold\\Dev'): VcpkgInfo {
  const root = process.env.VCPKG_ROOT || join(vaultRoot, 'vcpkg')
  const executable = join(root, process.platform === 'win32' ? 'vcpkg.exe' : 'vcpkg')
  const installed = existsSync(executable)

  let version: string | null = null
  if (installed) {
    try {
      const out = execFileSync(executable, ['version'], { encoding: 'utf8', timeout: 5000 })
      const firstLine = out.split(/\r?\n/).find((l) => l.trim().length > 0)
      version = firstLine ? firstLine.trim() : null
    } catch {
      version = null
    }
  }

  return {
    installed,
    root,
    executable,
    version,
    envConfigured: Boolean(process.env.VCPKG_ROOT)
  }
}
