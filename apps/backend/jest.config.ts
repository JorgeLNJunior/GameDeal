import { readFileSync } from 'fs'
import { join } from 'path'
import { type JestConfigWithTsJest, pathsToModuleNameMapper } from 'ts-jest'

interface TsConfig {
  compilerOptions: {
    paths: Record<string, string[]>
  }
}

// Jest loads this file as ESM natively but through ts-node (CommonJS) otherwise.
const configDirectory =
  typeof __dirname === 'string' ? __dirname : process.cwd()

const { compilerOptions } = JSON.parse(
  readFileSync(join(configDirectory, 'tsconfig.json'), 'utf8')
) as TsConfig

const config: JestConfigWithTsJest = {
  preset: 'ts-jest',
  setupFiles: ['<rootDir>/testing/setup.ts'],
  testPathIgnorePatterns: ['/node_modules/', 'dist'],
  collectCoverageFrom: [
    'src/**/*.(t|j)s',
    '!src/modules/database/migrations/**/*',
    '!src/modules/database/scripts/**/*',
    '!src/dependencies/**/*',
    '!src/types/**/*',
    '!**/*.interface.ts',
    '!**/*.dto.ts',
    '!**/*.query.ts',
    '!**/*.type.ts',
    '!src/modules/infra/newrelic.ts',
    '!src/main.ts'
  ],
  coverageDirectory: 'coverage',
  coverageProvider: 'v8',
  moduleNameMapper: pathsToModuleNameMapper(compilerOptions.paths, {
    prefix: '<rootDir>/'
  }),
  verbose: true,
  testTimeout: 15000
}

export default config
