/**
 * Converts any string content into a Blob formatted as a .txt file.
 * @param content - The actual text content you want in the file.
 * @returns A Blob object containing the text.
 */

function createTextBlob(content: string) : Blob{
    return new Blob([content], { type: 'text/plain;charset=utf-8' });
}