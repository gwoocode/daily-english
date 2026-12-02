import { BOOKS_META, getAllBooksData } from '@/lib/cards';
import LibraryHome from '@/components/LibraryHome';

export default function Page() {
  const booksData = getAllBooksData();

  return <LibraryHome booksMeta={BOOKS_META} booksData={booksData} />;
}