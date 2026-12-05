import { execFileSync } from 'node:child_process'

export interface CppToolStatus {
  id: 'gcc' | 'g++' | 'clang' | 'cmake' | 'ninja'
  installed: boolean
  version: string | null
  wingetId: string
}

const CPP_TOOLS: Array<{ id: CppToolStatus['id']; args: string[]; wingetId: string }> = [
  { id: 'gcc', args: ['--version'], wingetId: 'BrechtSanders.WinLibs.POSIX.UCRT' },
  { id: 'g++', args: ['--version'], wingetId: 'BrechtSanders.WinLibs.POSIX.UCRT' },
  { id: 'clang', args: ['--version'], wingetId: 'LLVM.LLVM' },
  { id: 'cmake', args: ['--version'], wingetId: 'Kitware.CMake' },
  { id: 'ninja', args: ['--version'], wingetId: 'Ninja-build.Ninja' }
]

/**
 * Checks whether C/C++ compilers and build tools (GCC/MinGW-w64, Clang, CMake, Ninja)
 * are available on PATH and returns their version + winget package ID for 1-click install.
 */
export function detectCppToolchain(): CppToolStatus[] {
  return CPP_TOOLS.map(({ id, args, wingetId }) => {
    try {
      const out = execFileSync(id, args, { encoding: 'utf8', timeout: 5000 })
      const firstLine = out.split(/\r?\n/).find((l) => l.trim().length > 0)
      return { id, installed: true, version: firstLine ? firstLine.trim() : 'installed', wingetId }
    } catch {
      return { id, installed: false, version: null, wingetId }
    }
  })
}
