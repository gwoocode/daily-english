import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const baseDataDirectory = path.join(process.cwd(), 'src/data');

// 책 목록 메타데이터 정의 (여기에 책을 추가하면 홈 화면에 자동 반영됩니다)
export const BOOKS_META = [
  { id: 'toeic', title: '토익 영단어', category: '단어장', type: 'vocabulary' },
  { id: 'harry-potter-1', title: '해리포터와 마법사의 돌', category: '원서 리딩', type: 'novel' },
];

export function getBookData(bookId) {
  const bookDirectory = path.join(baseDataDirectory, bookId);
  if (!fs.existsSync(bookDirectory)) return [];

  const fileNames = fs.readdirSync(bookDirectory);
  const mdFiles = fileNames
    .filter((fileName) => fileName.endsWith('.md'))
    .sort();

  let allItems = [];

  for (const fileName of mdFiles) {
    // 파일명에서 숫자 추출 (day001.md -> 1, chapter01.md -> 1)
    const numMatch = fileName.match(/\d+/);
    const unitNumber = numMatch ? parseInt(numMatch[0], 10) : 1;

    const fullPath = path.join(bookDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data } = matter(fileContents);

    if (data && Array.isArray(data.items)) {
      data.items.forEach((item, idx) => {
        allItems.push({
          ...item,
          // 책과 챕터가 달라도 북마크가 겹치지 않도록 고유 ID 부여
          id: `${bookId}_${unitNumber}_${item.id || idx + 1}`,
          day: unitNumber,
        });
      });
    }
  }

  return allItems;
}

// 모든 책의 데이터를 한 번에 가져오는 함수
export function getAllBooksData() {
  const result = {};
  for (const book of BOOKS_META) {
    result[book.id] = getBookData(book.id);
  }
  return result;
}