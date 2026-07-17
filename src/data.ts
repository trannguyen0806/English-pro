import { VocabularyDatabase, CategoryInfo } from './types';
import { dailyCommWords } from './data/dailyComm';
import { techDevWords } from './data/techDev';
import { ieltsVocabWords } from './data/ieltsVocab';

export const defaultDatabase: VocabularyDatabase = {
  "giao_tiep_hang_ngay": dailyCommWords,
  "tieng_anh_cong_nghe": techDevWords,
  "tu_vung_ielts_cao_cap": ieltsVocabWords
};

export const categoriesList: CategoryInfo[] = [
  { key: "giao_tiep_hang_ngay", label: "Giao tiếp hàng ngày", icon: "MessageCircle" },
  { key: "tieng_anh_cong_nghe", label: "Từ vựng tiếng Anh", icon: "Code" },
  { key: "tu_vung_ielts_cao_cap", label: "Từ vựng IELTS cao cấp", icon: "Award" }
];

