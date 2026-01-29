export async function getDocumentation(): Promise<string> {
  try {
    const response = await fetch('/documentation.md');
    return response.text();
  } catch {
    return '# Documentation\n\nUnable to load documentation file.';
  }
}
