import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { detectVcpkg } from './vcpkg-module'

export interface DiscoveredTool {
  id: string
  name: string
  path: string
  binPath: string
  envVar: string
  exists: boolean
}

/**
 * Scans the centralized DevVault directory (default: D:\Z-Fold\Dev) and returns
 * FlyEnv-compatible path descriptors for existing local Windows toolchains.
 */
export function discoverDevVaultTools(vaultRoot = process.env.DEV_VAULT || 'D:\\Z-Fold\\Dev'): DiscoveredTool[] {
  const specs: Array<Omit<DiscoveredTool, 'exists'>> = [
    {
      id: 'flutter',
      name: 'Flutter & Dart SDK',
      path: join(vaultRoot, 'Flutter'),
      binPath: join(vaultRoot, 'Flutter', 'bin'),
      envVar: 'FLUTTER_HOME'
    },
    {
      id: 'android-sdk',
      name: 'Android SDK & Platform Tools',
      path: join(vaultRoot, 'Android'),
      binPath: join(vaultRoot, 'Android', 'platform-tools'),
      envVar: 'ANDROID_HOME'
    },
    {
      id: 'go',
      name: 'Go Toolchain',
      path: join(vaultRoot, 'Go', 'go'),
      binPath: join(vaultRoot, 'Go', 'go', 'bin'),
      envVar: 'GOROOT'
    },
    {
      id: 'java',
      name: 'Java JDK',
      path: join(vaultRoot, 'Java', 'jdk-23'),
      binPath: join(vaultRoot, 'Java', 'jdk-23', 'bin'),
      envVar: 'JAVA_HOME'
    },
    {
      id: 'php-xampp',
      name: 'PHP (XAMPP)',
      path: join(vaultRoot, 'Xampp', 'php'),
      binPath: join(vaultRoot, 'Xampp', 'php'),
      envVar: 'PHP_HOME'
    }
  ]

  const discovered: DiscoveredTool[] = specs.map((s) => ({
    ...s,
    exists: existsSync(s.binPath)
  }))

  const vcpkg = detectVcpkg(vaultRoot)
  discovered.push({
    id: 'vcpkg',
    name: 'vcpkg C/C++ Package Manager',
    path: vcpkg.root,
    binPath: vcpkg.root,
    envVar: 'VCPKG_ROOT',
    exists: vcpkg.installed
  })

  return discovered
}
