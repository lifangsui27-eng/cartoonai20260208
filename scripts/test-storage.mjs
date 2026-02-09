#!/usr/bin/env node

/**
 * Storage Test Script
 * Tests local file storage operations
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STORAGE_DIR = path.join(__dirname, '..', 'storage');

async function ensureStorageDir() {
  try {
    await fs.access(STORAGE_DIR);
  } catch {
    await fs.mkdir(STORAGE_DIR, { recursive: true });
    console.log(`✓ Created storage directory: ${STORAGE_DIR}`);
  }
}

async function testWrite() {
  const testFile = path.join(STORAGE_DIR, 'test.txt');
  const testContent = `Storage test - ${new Date().toISOString()}`;

  await fs.writeFile(testFile, testContent, 'utf8');
  console.log(`✓ Write test passed: ${testFile}`);
  return { file: testFile, content: testContent };
}

async function testRead(filePath, expectedContent) {
  const content = await fs.readFile(filePath, 'utf8');

  if (content === expectedContent) {
    console.log(`✓ Read test passed: content matches`);
  } else {
    throw new Error('Read test failed: content mismatch');
  }
}

async function testList() {
  const files = await fs.readdir(STORAGE_DIR);
  console.log(`✓ List test passed: ${files.length} file(s) in storage`);
  return files;
}

async function testDelete(filePath) {
  await fs.unlink(filePath);
  console.log(`✓ Delete test passed: ${path.basename(filePath)} removed`);
}

async function cleanup(testFile) {
  try {
    await fs.unlink(testFile);
  } catch {
    // File already deleted or doesn't exist
  }
}

async function runTests() {
  console.log('Running storage tests...\n');

  try {
    await ensureStorageDir();

    const { file: testFile, content: testContent } = await testWrite();
    await testRead(testFile, testContent);
    await testList();
    await testDelete(testFile);

    console.log('\n✓ All storage tests passed!');
  } catch (error) {
    console.error(`\n✗ Test failed: ${error.message}`);
    process.exit(1);
  }
}

runTests();
