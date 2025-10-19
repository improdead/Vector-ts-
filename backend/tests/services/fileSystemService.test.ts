import { FileSystemService } from '../../src/services/fileSystemService';
import { GodotFileError } from '../../src/types/godot.types';

describe('FileSystemService', () => {
  let service: FileSystemService;

  beforeEach(() => {
    // Use a test project path
    service = new FileSystemService('./test-project');
  });

  describe('path validation', () => {
    it('should reject paths with directory traversal', async () => {
      await expect(service.readFile('../../../etc/passwd')).rejects.toThrow(
        GodotFileError
      );
    });

    it('should reject absolute paths', async () => {
      await expect(service.readFile('/etc/passwd')).rejects.toThrow(
        GodotFileError
      );
    });
  });

  describe('fileExists', () => {
    it('should return false for non-existent files', async () => {
      const exists = await service.fileExists('nonexistent.gd');
      expect(exists).toBe(false);
    });
  });

  describe('error handling', () => {
    it('should throw FILE_NOT_FOUND for missing files', async () => {
      await expect(service.readFile('missing.gd')).rejects.toMatchObject({
        code: 'FILE_NOT_FOUND',
        statusCode: 404,
      });
    });

    it('should throw DIRECTORY_NOT_FOUND for missing directories', async () => {
      await expect(service.listFiles('nonexistent-dir')).rejects.toMatchObject({
        code: 'DIRECTORY_NOT_FOUND',
        statusCode: 404,
      });
    });
  });
});

