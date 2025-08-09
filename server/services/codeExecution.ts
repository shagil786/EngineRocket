import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

interface ExecutionResult {
  output: string;
  error?: string;
  exitCode: number;
  executionTime: number;
}

const TEMP_DIR = '/tmp/rocket-code-execution';
const EXECUTION_TIMEOUT = 30000; // 30 seconds

export async function executeCode(code: string, language: string): Promise<ExecutionResult> {
  const startTime = Date.now();
  const sessionId = randomUUID();
  const sessionDir = path.join(TEMP_DIR, sessionId);

  try {
    // Ensure temp directory exists
    await fs.mkdir(sessionDir, { recursive: true });

    let result: ExecutionResult;

    switch (language.toLowerCase()) {
      case 'javascript':
      case 'js':
        result = await executeJavaScript(code, sessionDir);
        break;
      
      case 'typescript':
      case 'ts':
        result = await executeTypeScript(code, sessionDir);
        break;
      
      case 'python':
      case 'py':
        result = await executePython(code, sessionDir);
        break;
      
      case 'bash':
      case 'shell':
        result = await executeBash(code, sessionDir);
        break;
      
      default:
        throw new Error(`Unsupported language: ${language}`);
    }

    result.executionTime = Date.now() - startTime;
    return result;

  } catch (error: any) {
    return {
      output: '',
      error: error.message,
      exitCode: 1,
      executionTime: Date.now() - startTime,
    };
  } finally {
    // Cleanup temp files
    try {
      await fs.rm(sessionDir, { recursive: true, force: true });
    } catch (error) {
      console.error('Failed to cleanup temp directory:', error);
    }
  }
}

async function executeJavaScript(code: string, sessionDir: string): Promise<ExecutionResult> {
  const filename = path.join(sessionDir, 'script.js');
  await fs.writeFile(filename, code);

  return new Promise((resolve) => {
    const child = spawn('node', [filename], {
      cwd: sessionDir,
      timeout: EXECUTION_TIMEOUT,
    });

    let output = '';
    let error = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      error += data.toString();
    });

    child.on('close', (code) => {
      resolve({
        output: output.trim(),
        error: error.trim() || undefined,
        exitCode: code || 0,
        executionTime: 0, // Will be set by caller
      });
    });

    child.on('error', (err) => {
      resolve({
        output: '',
        error: err.message,
        exitCode: 1,
        executionTime: 0,
      });
    });
  });
}

async function executeTypeScript(code: string, sessionDir: string): Promise<ExecutionResult> {
  const filename = path.join(sessionDir, 'script.ts');
  await fs.writeFile(filename, code);

  // First compile TypeScript
  return new Promise((resolve) => {
    const tscChild = spawn('npx', ['tsc', '--target', 'es2020', '--module', 'commonjs', filename], {
      cwd: sessionDir,
      timeout: EXECUTION_TIMEOUT / 2,
    });

    let compileError = '';

    tscChild.stderr.on('data', (data) => {
      compileError += data.toString();
    });

    tscChild.on('close', (code) => {
      if (code !== 0) {
        resolve({
          output: '',
          error: `TypeScript compilation failed: ${compileError}`,
          exitCode: code || 1,
          executionTime: 0,
        });
        return;
      }

      // Execute compiled JavaScript
      const jsFilename = filename.replace('.ts', '.js');
      const nodeChild = spawn('node', [jsFilename], {
        cwd: sessionDir,
        timeout: EXECUTION_TIMEOUT / 2,
      });

      let output = '';
      let runtimeError = '';

      nodeChild.stdout.on('data', (data) => {
        output += data.toString();
      });

      nodeChild.stderr.on('data', (data) => {
        runtimeError += data.toString();
      });

      nodeChild.on('close', (nodeCode) => {
        resolve({
          output: output.trim(),
          error: runtimeError.trim() || undefined,
          exitCode: nodeCode || 0,
          executionTime: 0,
        });
      });

      nodeChild.on('error', (err) => {
        resolve({
          output: '',
          error: err.message,
          exitCode: 1,
          executionTime: 0,
        });
      });
    });

    tscChild.on('error', (err) => {
      resolve({
        output: '',
        error: `TypeScript execution failed: ${err.message}`,
        exitCode: 1,
        executionTime: 0,
      });
    });
  });
}

async function executePython(code: string, sessionDir: string): Promise<ExecutionResult> {
  const filename = path.join(sessionDir, 'script.py');
  await fs.writeFile(filename, code);

  return new Promise((resolve) => {
    const child = spawn('python3', [filename], {
      cwd: sessionDir,
      timeout: EXECUTION_TIMEOUT,
    });

    let output = '';
    let error = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      error += data.toString();
    });

    child.on('close', (code) => {
      resolve({
        output: output.trim(),
        error: error.trim() || undefined,
        exitCode: code || 0,
        executionTime: 0,
      });
    });

    child.on('error', (err) => {
      resolve({
        output: '',
        error: err.message,
        exitCode: 1,
        executionTime: 0,
      });
    });
  });
}

async function executeBash(code: string, sessionDir: string): Promise<ExecutionResult> {
  const filename = path.join(sessionDir, 'script.sh');
  await fs.writeFile(filename, code);
  await fs.chmod(filename, '755');

  return new Promise((resolve) => {
    const child = spawn('bash', [filename], {
      cwd: sessionDir,
      timeout: EXECUTION_TIMEOUT,
    });

    let output = '';
    let error = '';

    child.stdout.on('data', (data) => {
      output += data.toString();
    });

    child.stderr.on('data', (data) => {
      error += data.toString();
    });

    child.on('close', (code) => {
      resolve({
        output: output.trim(),
        error: error.trim() || undefined,
        exitCode: code || 0,
        executionTime: 0,
      });
    });

    child.on('error', (err) => {
      resolve({
        output: '',
        error: err.message,
        exitCode: 1,
        executionTime: 0,
      });
    });
  });
}
