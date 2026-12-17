import { Directory, File, Paths } from 'expo-file-system';
import { parseData, type Data } from './logic';

/** Everything is kept in one file on the phone; nothing is sent anywhere */
const file = () => new File(Paths.document, 'go-bag.json');

export async function loadData(): Promise<Data> {
  try {
    const f = file();
    return parseData(f.exists ? await f.text() : null);
  } catch {
    return parseData(null);
  }
}

export async function saveData(d: Data): Promise<void> {
  try {
    await file().write(JSON.stringify(d));
  } catch {
    // Not saved: the next launch shows the last saved state
  }
}

/** Copy a picked photo into the app's own folder so it survives the picker's cache being cleared */
export function keepPhoto(uri: string, itemId: string): string {
  try {
    const dir = new Directory(Paths.document, 'photos');
    if (!dir.exists) dir.create();
    const dest = new File(dir, `${itemId}-${Date.now()}.jpg`);
    new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}

export function dropPhoto(uri: string | null): void {
  if (!uri || !uri.includes('/photos/')) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // Left behind: harmless
  }
}

/** Development builds only: delete the saved file and every photo, as if the app was just installed */
export function wipeAll(): void {
  try {
    const f = file();
    if (f.exists) f.delete();
    const dir = new Directory(Paths.document, 'photos');
    if (dir.exists) dir.delete();
  } catch {
    // Whatever is left is overwritten by the next save
  }
}
