import { prisma } from '../prisma/client';
import { unzipFile } from '../utils/unzip.util';
import { parseKeepNotes } from '../utils/keepParser.util';

interface ImportResult {
  success: boolean;
  message: string;
  importedCount: number;
  errors: string[];
}

export const googleKeepImportService = {
  async importFromZip(zipFilePath: string, userId: number): Promise<ImportResult> {
    try {
      // Unzip the file
      const extractedPath = await unzipFile(zipFilePath);
      
      // Parse Google Keep notes from the extracted files
      const keepNotes = await parseKeepNotes(extractedPath);
      
      if (keepNotes.length === 0) {
        return {
          success: false,
          message: 'No Google Keep notes found in the export',
          importedCount: 0,
          errors: ['No notes found']
        };
      }
      
      // Insert notes into the database
      let importedCount = 0;
      const errors: string[] = [];
      
      for (const note of keepNotes) {
        try {
          await prisma.note.create({
            data: {
              title: note.title || 'Untitled',
              content: note.textContent || '',
              userId: userId,
              archived: note.isArchived || false,
              pinned: note.isPinned || false,
              createdAt: new Date(note.createdTimestampUsec ? note.createdTimestampUsec / 1000 : Date.now()),
              updatedAt: new Date(),
            }
          });
          importedCount++;
        } catch (error: any) {
          errors.push(`Failed to import note "${note.title}": ${error.message}`);
        }
      }
      
      return {
        success: true,
        message: `Successfully imported ${importedCount} notes`,
        importedCount,
        errors
      };
    } catch (error: any) {
      console.error('Import service error:', error);
      return {
        success: false,
        message: 'Failed to process the Google Keep export',
        importedCount: 0,
        errors: [error.message]
      };
    }
  }
};