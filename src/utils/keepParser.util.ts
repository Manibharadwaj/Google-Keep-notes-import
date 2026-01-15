import * as fs from 'fs';
import * as path from 'path';

// Define the structure of a Google Keep note
interface GoogleKeepNote {
  title?: string;
  textContent?: string;
  isArchived?: boolean;
  isPinned?: boolean;
  createdTimestampUsec?: number;
  updatedTimestampUsec?: number;
  // Additional fields that might be present
  labels?: string[];
  collaborators?: string[];
  isTrashed?: boolean;
}

/**
 * Parses Google Keep notes from extracted Takeout directory
 * @param extractedPath Path to the extracted directory
 * @returns Array of parsed Google Keep notes
 */
export const parseKeepNotes = async (extractedPath: string): Promise<GoogleKeepNote[]> => {
  // Look for Keep directory in multiple possible locations
  const possiblePaths = [
    path.join(extractedPath, 'Takeout', 'Keep'),  // Standard Google Takeout format
    path.join(extractedPath, 'Keep'),             // Direct Keep directory
    path.join(extractedPath, 'Google Takeout', 'Keep'), // Alternative format
    extractedPath                                  // If files are directly in the root
  ];
  
  for (const keepPath of possiblePaths) {
    if (fs.existsSync(keepPath)) {
      return parseNotesFromDirectory(keepPath);
    }
  }
  
  throw new Error('Keep directory not found in extracted files. Looked in: ' + possiblePaths.join(', '));
};

/**
 * Helper function to parse notes from a given directory
 * @param directory Path to directory containing JSON note files
 * @returns Array of parsed Google Keep notes
 */
const parseNotesFromDirectory = async (directory: string): Promise<GoogleKeepNote[]> => {
  const notes: GoogleKeepNote[] = [];
  
  // Read all files in the directory
  const files = fs.readdirSync(directory);
  
  for (const file of files) {
    // Only process JSON files
    if (file.toLowerCase().endsWith('.json')) {
      const filePath = path.join(directory, file);
      
      try {
        const content = fs.readFileSync(filePath, 'utf8');
        const noteData = JSON.parse(content) as GoogleKeepNote;
        
        // Validate that it's a proper note
        if (isValidKeepNote(noteData)) {
          notes.push(noteData);
        }
      } catch (error: any) {
        console.warn(`Failed to parse note file ${filePath}:`, error.message);
        // Continue processing other files
      }
    }
  }
  
  return notes;
};

/**
 * Validates if the parsed object is a valid Google Keep note
 * @param note The parsed note object
 * @returns Boolean indicating if the note is valid
 */
const isValidKeepNote = (note: any): note is GoogleKeepNote => {
  // A valid note should have at least content or a title
  return (
    typeof note === 'object' &&
    (typeof note.title === 'string' || typeof note.textContent === 'string')
  );
};